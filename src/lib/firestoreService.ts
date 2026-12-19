import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User as FirebaseUser } from 'firebase/auth';
import { ENV_WHOP_URLS } from './data';
import { ADMIN_EMAIL, db, handleFirestoreError, OperationType } from './firebase';
import type {
  AnimalProfile,
  AnimalSpecies,
  BillingCycle,
  ConsultChannel,
  Consultation,
  ConsultationAttachment,
  ConsultStatus,
  ConsultUrgency,
  ContactInquiry,
  DeletedAccountRecord,
  HealthLog,
  InquiryRole,
  InquiryStatus,
  Language,
  LogType,
  PaidPlanId,
  PaymentSettings,
  SubscriptionEvent,
  UserProfile,
  UserType,
  VetProfile,
} from './types';

function clamp(val: string, max: number): string {
  return val.trim().slice(0, max);
}

export async function checkIsAdmin(user: FirebaseUser | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  if (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) return true;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function fetchVetProfile(user: FirebaseUser | null): Promise<VetProfile | null> {
  if (!user || !user.emailVerified) return null;
  try {
    const snap = await getDoc(doc(db, 'vets', user.uid));
    if (!snap.exists()) return null;
    return snap.data() as VetProfile;
  } catch {
    return null;
  }
}

export async function syncUserOnLogin(user: FirebaseUser): Promise<UserProfile> {
  const userPath = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const payload = {
        uid: user.uid,
        displayName: clamp(user.displayName || user.email?.split('@')[0] || 'Zenvora Member', 120),
        email: clamp(user.email || '', 160),
        photoURL: clamp(user.photoURL || '', 600),
        phone: '',
        userType: 'pet_owner' as UserType,
        status: 'active' as const,
        planId: 'free' as const,
        billingCycle: 'monthly' as BillingCycle,
        currency: 'PKR',
        subscriptionStatus: 'none' as const,
        trialEndsAt: '',
        deletedAt: '',
        loginCount: 1,
        createdAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, payload);
      const created = await getDoc(ref);
      return created.data() as UserProfile;
    }

    const existing = snap.data() as UserProfile;
    if (existing.status === 'deleted') {
      return existing;
    }

    await updateDoc(ref, {
      loginCount: increment(1),
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
      displayName: clamp(user.displayName || existing.displayName, 120),
      photoURL: clamp(user.photoURL || existing.photoURL || '', 600),
    });

    const refreshed = await getDoc(ref);
    return refreshed.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function reactivateMemberAccount(user: FirebaseUser): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    await updateDoc(ref, {
      status: 'active',
      deletedAt: '',
      loginCount: increment(1),
      lastLoginAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const refreshed = await getDoc(ref);
    return refreshed.data() as UserProfile;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateMemberProfileInfo(
  uid: string,
  data: { displayName: string; phone: string; userType: UserType; currency: string }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      displayName: clamp(data.displayName, 120) || 'Zenvora Member',
      phone: clamp(data.phone, 32),
      userType: data.userType,
      currency: clamp(data.currency, 10) || 'PKR',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function activateSubscriptionTrial(
  profile: UserProfile,
  planId: PaidPlanId,
  billingCycle: BillingCycle,
  currency: string,
  amount: number,
  paymentMethodLabel: string
): Promise<{ trialEndsAt: string }> {
  const userPath = `users/${profile.uid}`;
  const trialEndsAt = '';

  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      planId,
      billingCycle,
      currency: clamp(currency, 10),
      subscriptionStatus: 'active',
      trialEndsAt,
      updatedAt: serverTimestamp(),
    });

    const eventRef = doc(collection(db, 'subscriptionEvents'));
    batch.set(eventRef, {
      uid: profile.uid,
      memberName: clamp(profile.displayName, 120),
      planId,
      billingCycle,
      amount: Math.max(0, Math.min(500000, Number(amount) || 0)),
      currency: clamp(currency, 10),
      eventType: 'plan_changed',
      paymentMethodLabel: clamp(paymentMethodLabel, 80) || 'Card / Local Wallet',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
    return { trialEndsAt };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function cancelMemberSubscription(profile: UserProfile): Promise<void> {
  if (profile.planId === 'free') return;
  const userPath = `users/${profile.uid}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      planId: 'free',
      billingCycle: 'monthly',
      currency: profile.currency || 'PKR',
      subscriptionStatus: 'cancelled',
      trialEndsAt: '',
      updatedAt: serverTimestamp(),
    });

    const eventRef = doc(collection(db, 'subscriptionEvents'));
    batch.set(eventRef, {
      uid: profile.uid,
      memberName: clamp(profile.displayName, 120),
      planId: profile.planId,
      billingCycle: profile.billingCycle,
      amount: 0,
      currency: clamp(profile.currency || 'PKR', 10),
      eventType: 'cancelled',
      paymentMethodLabel: 'Self-service cancellation',
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function softDeleteMemberAccount(
  profile: UserProfile,
  reason: string
): Promise<void> {
  const userPath = `users/${profile.uid}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', profile.uid), {
      status: 'deleted',
      subscriptionStatus: 'cancelled',
      deletedAt: new Date().toISOString(),
      updatedAt: serverTimestamp(),
    });

    const auditRef = doc(collection(db, 'deletedAccounts'));
    batch.set(auditRef, {
      uid: profile.uid,
      displayName: clamp(profile.displayName, 120),
      email: clamp(profile.email, 160),
      previousPlan: profile.planId,
      reason: clamp(reason, 300),
      deletedAt: serverTimestamp(),
    });

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

// ---------------------------------------------------------------------------
// Animal Profiles
// ---------------------------------------------------------------------------
export async function fetchUserAnimals(uid: string): Promise<AnimalProfile[]> {
  const path = `users/${uid}/animals`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AnimalProfile, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAnimalProfile(
  uid: string,
  input: {
    name: string;
    species: AnimalSpecies;
    breed: string;
    ageLabel: string;
    weightKg: number;
    milkYieldLiters: number;
    notes: string;
  }
): Promise<string> {
  const path = `users/${uid}/animals`;
  try {
    const ref = await addDoc(collection(db, path), {
      ownerId: uid,
      name: clamp(input.name, 80),
      species: input.species,
      breed: clamp(input.breed, 80),
      ageLabel: clamp(input.ageLabel, 40),
      weightKg: Math.max(0, Math.min(2000, Number(input.weightKg) || 0)),
      milkYieldLiters: Math.max(0, Math.min(100, Number(input.milkYieldLiters) || 0)),
      notes: clamp(input.notes, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAnimalProfile(uid: string, animalId: string): Promise<void> {
  const path = `users/${uid}/animals/${animalId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'animals', animalId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Health Logs, Breeding & Milk Yield Records
// ---------------------------------------------------------------------------
export async function fetchUserHealthLogs(uid: string): Promise<HealthLog[]> {
  const path = `users/${uid}/healthLogs`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<HealthLog, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createHealthLog(
  uid: string,
  input: {
    animalId: string;
    animalName: string;
    logType: LogType;
    title: string;
    dueDate: string;
    givenBy: string;
    notes: string;
  }
): Promise<string> {
  const path = `users/${uid}/healthLogs`;
  try {
    const ref = await addDoc(collection(db, path), {
      ownerId: uid,
      animalId: clamp(input.animalId, 128),
      animalName: clamp(input.animalName, 80),
      logType: input.logType,
      title: clamp(input.title, 120),
      dueDate: clamp(input.dueDate, 40),
      status: 'pending',
      givenBy: clamp(input.givenBy, 80),
      notes: clamp(input.notes, 500),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function toggleHealthLogStatus(
  uid: string,
  logId: string,
  nextStatus: 'pending' | 'completed'
): Promise<void> {
  const path = `users/${uid}/healthLogs/${logId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'healthLogs', logId), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHealthLog(uid: string, logId: string): Promise<void> {
  const path = `users/${uid}/healthLogs/${logId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'healthLogs', logId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ---------------------------------------------------------------------------
// Consultations, Photos, Prescriptions & Ratings
// ---------------------------------------------------------------------------
function normalizeConsultation(id: string, raw: Record<string, unknown>): Consultation {
  return {
    id,
    ownerId: String(raw.ownerId || ''),
    ownerName: String(raw.ownerName || ''),
    animalName: String(raw.animalName || ''),
    species: String(raw.species || ''),
    channel: (raw.channel as ConsultChannel) || 'chat',
    planId: (raw.planId as Consultation['planId']) || 'standard',
    urgency: (raw.urgency as ConsultUrgency) || 'routine',
    language: (raw.language as Language) || 'en',
    symptoms: String(raw.symptoms || ''),
    vetReply: String(raw.vetReply || ''),
    status: (raw.status as ConsultStatus) || 'open',
    preferredDate: String(raw.preferredDate || ''),
    hasPhoto: Boolean(raw.hasPhoto),
    vetName: String(raw.vetName || ''),
    vetLicense: String(raw.vetLicense || ''),
    rxMedicine: String(raw.rxMedicine || ''),
    rxDosage: String(raw.rxDosage || ''),
    rxFrequency: String(raw.rxFrequency || ''),
    rxDurationDays: String(raw.rxDurationDays || ''),
    rxInstructions: String(raw.rxInstructions || ''),
    rating: Number(raw.rating || 0),
    ratingComment: String(raw.ratingComment || ''),
    createdAt: (raw.createdAt as Consultation['createdAt']) || null,
    updatedAt: (raw.updatedAt as Consultation['updatedAt']) || null,
  };
}

export async function fetchMemberConsultations(uid: string): Promise<Consultation[]> {
  const path = 'consultations';
  try {
    const q = query(collection(db, path), where('ownerId', '==', uid), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => normalizeConsultation(d.id, d.data() as Record<string, unknown>));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchVetQueueConsultations(): Promise<Consultation[]> {
  const path = 'consultations';
  try {
    const q = query(collection(db, path), limit(200));
    const snap = await getDocs(q);
    const items = snap.docs.map((d) =>
      normalizeConsultation(d.id, d.data() as Record<string, unknown>)
    );
    const rank: Record<ConsultUrgency, number> = { emergency: 0, urgent: 1, routine: 2 };
    return items.sort((a, b) => rank[a.urgency] - rank[b.urgency]);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createConsultationRequest(
  profile: UserProfile,
  input: {
    animalName: string;
    species: string;
    channel: ConsultChannel;
    urgency: ConsultUrgency;
    language: Language;
    symptoms: string;
    preferredDate: string;
    photo?: { dataUrl: string; mimeType: 'image/jpeg' | 'image/webp' | 'image/png' } | null;
  }
): Promise<string> {
  const path = 'consultations';
  try {
    const consultRef = doc(collection(db, path));
    const hasPhoto = Boolean(input.photo?.dataUrl);

    await setDoc(consultRef, {
      ownerId: profile.uid,
      ownerName: clamp(profile.displayName, 120),
      animalName: clamp(input.animalName, 80),
      species: clamp(input.species, 40),
      channel: input.channel,
      planId: profile.planId,
      urgency: input.urgency,
      language: input.language,
      symptoms: clamp(input.symptoms, 1500),
      vetReply: '',
      status: 'open',
      preferredDate: clamp(input.preferredDate, 40),
      hasPhoto,
      vetName: '',
      vetLicense: '',
      rxMedicine: '',
      rxDosage: '',
      rxFrequency: '',
      rxDurationDays: '',
      rxInstructions: '',
      rating: 0,
      ratingComment: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.photo?.dataUrl) {
      await setDoc(doc(db, 'consultations', consultRef.id, 'attachments', 'primary'), {
        consultId: consultRef.id,
        ownerId: profile.uid,
        mimeType: input.photo.mimeType,
        imageDataUrl: input.photo.dataUrl,
        createdAt: serverTimestamp(),
      });
    }

    return consultRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchConsultationPhoto(consultId: string): Promise<string | null> {
  const path = `consultations/${consultId}/attachments/primary`;
  try {
    const snap = await getDoc(doc(db, 'consultations', consultId, 'attachments', 'primary'));
    if (!snap.exists()) return null;
    const data = snap.data() as ConsultationAttachment;
    return data.imageDataUrl || null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function vetRespondConsultation(
  consultId: string,
  payload: {
    vetReply: string;
    status: ConsultStatus;
    vetName: string;
    vetLicense: string;
    rxMedicine: string;
    rxDosage: string;
    rxFrequency: string;
    rxDurationDays: string;
    rxInstructions: string;
  }
): Promise<void> {
  const path = `consultations/${consultId}`;
  try {
    await updateDoc(doc(db, 'consultations', consultId), {
      vetReply: clamp(payload.vetReply, 2000),
      status: payload.status,
      vetName: clamp(payload.vetName, 120),
      vetLicense: clamp(payload.vetLicense, 60),
      rxMedicine: clamp(payload.rxMedicine, 200),
      rxDosage: clamp(payload.rxDosage, 120),
      rxFrequency: clamp(payload.rxFrequency, 120),
      rxDurationDays: clamp(payload.rxDurationDays, 40),
      rxInstructions: clamp(payload.rxInstructions, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function submitConsultationRating(
  consultId: string,
  rating: number,
  ratingComment: string
): Promise<void> {
  const path = `consultations/${consultId}`;
  try {
    await updateDoc(doc(db, 'consultations', consultId), {
      rating: Math.max(1, Math.min(5, Math.round(rating))),
      ratingComment: clamp(ratingComment, 400),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchMemberSubscriptions(uid: string): Promise<SubscriptionEvent[]> {
  const path = 'subscriptionEvents';
  try {
    const q = query(collection(db, path), where('uid', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SubscriptionEvent, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ---------------------------------------------------------------------------
// Public Contact Inquiry
// ---------------------------------------------------------------------------
export async function submitContactInquiry(input: {
  name: string;
  email: string;
  phone: string;
  role: InquiryRole;
  message: string;
}): Promise<string> {
  const path = 'inquiries';
  try {
    const ref = await addDoc(collection(db, path), {
      name: clamp(input.name, 120),
      email: clamp(input.email, 160),
      phone: clamp(input.phone, 32),
      role: input.role,
      message: clamp(input.message, 2000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ---------------------------------------------------------------------------
// Admin Console Queries & Actions
// ---------------------------------------------------------------------------
export async function fetchAdminDashboardData(): Promise<{
  users: UserProfile[];
  vets: VetProfile[];
  deletedAccounts: DeletedAccountRecord[];
  subscriptions: SubscriptionEvent[];
  consultations: Consultation[];
  inquiries: ContactInquiry[];
}> {
  try {
    const [usersSnap, vetsSnap, deletedSnap, subsSnap, consultSnap, inqSnap] = await Promise.all([
      getDocs(query(collection(db, 'users'), limit(250))),
      getDocs(query(collection(db, 'vets'), limit(100))),
      getDocs(query(collection(db, 'deletedAccounts'), limit(200))),
      getDocs(query(collection(db, 'subscriptionEvents'), limit(250))),
      getDocs(query(collection(db, 'consultations'), limit(200))),
      getDocs(query(collection(db, 'inquiries'), limit(200))),
    ]);

    return {
      users: usersSnap.docs.map((d) => d.data() as UserProfile),
      vets: vetsSnap.docs.map((d) => d.data() as VetProfile),
      deletedAccounts: deletedSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<DeletedAccountRecord, 'id'>),
      })),
      subscriptions: subsSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<SubscriptionEvent, 'id'>),
      })),
      consultations: consultSnap.docs.map((d) =>
        normalizeConsultation(d.id, d.data() as Record<string, unknown>)
      ),
      inquiries: inqSnap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ContactInquiry, 'id'>),
      })),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_dashboard');
  }
}

export async function adminUpsertVet(input: {
  uid: string;
  displayName: string;
  email: string;
  licenseNumber: string;
  specialty: string;
  languages: string;
  status: 'active' | 'paused';
}): Promise<void> {
  const path = `vets/${input.uid}`;
  try {
    const ref = doc(db, 'vets', input.uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        displayName: clamp(input.displayName, 120),
        email: clamp(input.email, 160),
        licenseNumber: clamp(input.licenseNumber, 60),
        specialty: clamp(input.specialty, 120),
        languages: clamp(input.languages, 60),
        status: input.status,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid: input.uid,
        displayName: clamp(input.displayName, 120),
        email: clamp(input.email, 160),
        licenseNumber: clamp(input.licenseNumber, 60),
        specialty: clamp(input.specialty, 120),
        languages: clamp(input.languages, 60),
        status: input.status,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminToggleVetStatus(
  vet: VetProfile,
  nextStatus: 'active' | 'paused'
): Promise<void> {
  const path = `vets/${vet.uid}`;
  try {
    await updateDoc(doc(db, 'vets', vet.uid), {
      displayName: vet.displayName,
      email: vet.email,
      licenseNumber: vet.licenseNumber,
      specialty: vet.specialty,
      languages: vet.languages,
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminReplyConsultation(
  consultId: string,
  vetReply: string,
  status: ConsultStatus,
  vetMeta?: {
    vetName?: string;
    vetLicense?: string;
    rxMedicine?: string;
    rxDosage?: string;
    rxFrequency?: string;
    rxDurationDays?: string;
    rxInstructions?: string;
  }
): Promise<void> {
  return vetRespondConsultation(consultId, {
    vetReply,
    status,
    vetName: vetMeta?.vetName || 'Zenvora Admin Vet',
    vetLicense: vetMeta?.vetLicense || 'PVMC-ADMIN',
    rxMedicine: vetMeta?.rxMedicine || '',
    rxDosage: vetMeta?.rxDosage || '',
    rxFrequency: vetMeta?.rxFrequency || '',
    rxDurationDays: vetMeta?.rxDurationDays || '',
    rxInstructions: vetMeta?.rxInstructions || '',
  });
}

export async function adminUpdateInquiryStatus(
  inquiryId: string,
  status: InquiryStatus
): Promise<void> {
  const path = `inquiries/${inquiryId}`;
  try {
    await updateDoc(doc(db, 'inquiries', inquiryId), {
      status,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminToggleUserStatus(
  uid: string,
  nextStatus: 'active' | 'deleted'
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      status: nextStatus,
      deletedAt: nextStatus === 'deleted' ? new Date().toISOString() : '',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ---------------------------------------------------------------------------
// Public Payment Settings (Whop Checkout URLs)
// ---------------------------------------------------------------------------
export async function fetchPaymentSettings(): Promise<PaymentSettings> {
  const defaults: PaymentSettings = {
    whopBasicUrl: ENV_WHOP_URLS.basic,
    whopStandardUrl: ENV_WHOP_URLS.standard,
    whopFamilyUrl: ENV_WHOP_URLS.family,
    whopFarmUrl: ENV_WHOP_URLS.farm,
    whopStoreUrl: '',
  };
  try {
    const snap = await getDoc(doc(db, 'settings', 'payments'));
    if (!snap.exists()) return defaults;
    const data = snap.data() as Partial<PaymentSettings>;
    return {
      whopBasicUrl: data.whopBasicUrl || defaults.whopBasicUrl,
      whopStandardUrl: data.whopStandardUrl || defaults.whopStandardUrl,
      whopFamilyUrl: data.whopFamilyUrl || defaults.whopFamilyUrl,
      whopFarmUrl: data.whopFarmUrl || defaults.whopFarmUrl,
      whopStoreUrl: data.whopStoreUrl || '',
      updatedAt: data.updatedAt,
    };
  } catch {
    return defaults;
  }
}

export async function savePaymentSettings(input: {
  whopBasicUrl: string;
  whopStandardUrl: string;
  whopFamilyUrl: string;
  whopFarmUrl: string;
  whopStoreUrl: string;
}): Promise<void> {
  const path = 'settings/payments';
  try {
    await setDoc(doc(db, 'settings', 'payments'), {
      whopBasicUrl: clamp(input.whopBasicUrl, 500),
      whopStandardUrl: clamp(input.whopStandardUrl, 500),
      whopFamilyUrl: clamp(input.whopFamilyUrl, 500),
      whopFarmUrl: clamp(input.whopFarmUrl, 500),
      whopStoreUrl: clamp(input.whopStoreUrl, 500),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

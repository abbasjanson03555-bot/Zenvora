import type { Timestamp } from 'firebase/firestore';

export type Language = 'en' | 'ur' | 'ar' | 'es' | 'fr' | 'hi';
export type PlanId = 'free' | 'basic' | 'standard' | 'family' | 'farm';
export type PaidPlanId = Exclude<PlanId, 'free'>;
export type BillingCycle = 'monthly' | 'yearly';
export type UserType = 'pet_owner' | 'farmer' | 'both';
export type AccountStatus = 'active' | 'deleted';
export type SubscriptionStatus = 'none' | 'trialing' | 'active' | 'cancelled';
export type AnimalSpecies =
  | 'dog'
  | 'cat'
  | 'cow'
  | 'buffalo'
  | 'goat'
  | 'sheep'
  | 'bird'
  | 'other';
export type LogType =
  | 'vaccine'
  | 'deworming'
  | 'medication'
  | 'checkup'
  | 'health_log'
  | 'breeding'
  | 'milk_log';
export type ConsultChannel = 'chat' | 'call' | 'video' | 'farm_visit';
export type ConsultUrgency = 'routine' | 'urgent' | 'emergency';
export type ConsultStatus = 'open' | 'replied' | 'closed';
export type InquiryRole = 'pet_owner' | 'farmer' | 'vet' | 'other';
export type InquiryStatus = 'new' | 'replied' | 'resolved';
export type AppView = 'home' | 'portal' | 'vet' | 'admin';

export interface VetProfile {
  uid: string;
  displayName: string;
  email: string;
  licenseNumber: string;
  specialty: string;
  languages: string;
  status: 'active' | 'paused';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  phone?: string;
  userType: UserType;
  status: AccountStatus;
  planId: PlanId;
  billingCycle: BillingCycle;
  currency: string;
  subscriptionStatus: SubscriptionStatus;
  trialEndsAt?: string;
  loginCount: number;
  deletedAt?: string;
  createdAt: Timestamp | null;
  lastLoginAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface AnimalProfile {
  id: string;
  ownerId: string;
  name: string;
  species: AnimalSpecies;
  breed: string;
  ageLabel: string;
  weightKg: number;
  milkYieldLiters: number;
  notes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface HealthLog {
  id: string;
  ownerId: string;
  animalId: string;
  animalName: string;
  logType: LogType;
  title: string;
  dueDate: string;
  status: 'pending' | 'completed';
  givenBy: string;
  notes: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface Consultation {
  id: string;
  ownerId: string;
  ownerName: string;
  animalName: string;
  species: string;
  channel: ConsultChannel;
  planId: PlanId;
  urgency: ConsultUrgency;
  language: Language;
  symptoms: string;
  vetReply: string;
  status: ConsultStatus;
  preferredDate: string;
  hasPhoto: boolean;
  vetName: string;
  vetLicense: string;
  rxMedicine: string;
  rxDosage: string;
  rxFrequency: string;
  rxDurationDays: string;
  rxInstructions: string;
  rating: number;
  ratingComment: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ConsultationAttachment {
  consultId: string;
  ownerId: string;
  mimeType: 'image/jpeg' | 'image/webp' | 'image/png';
  imageDataUrl: string;
  createdAt: Timestamp | null;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: InquiryRole;
  message: string;
  status: InquiryStatus;
  createdAt: Timestamp | null;
}

export interface DeletedAccountRecord {
  id: string;
  uid: string;
  displayName: string;
  email: string;
  previousPlan: PlanId;
  reason: string;
  deletedAt: Timestamp | null;
}

export interface SubscriptionEvent {
  id: string;
  uid: string;
  memberName: string;
  planId: PaidPlanId;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  eventType: 'trial_started' | 'plan_changed' | 'cancelled';
  paymentMethodLabel: string;
  createdAt: Timestamp | null;
}

export interface CountryCurrency {
  code: string;
  label: string;
  flag: string;
  symbol: string;
  multiplierFromPkr: number;
}

export interface ClinicDirectoryEntry {
  name: string;
  city: string;
  area: string;
  hours: string;
  phone: string;
  services: string;
  emergency: boolean;
}

export interface PaymentSettings {
  whopBasicUrl: string;
  whopStandardUrl: string;
  whopFamilyUrl: string;
  whopFarmUrl: string;
  whopStoreUrl: string;
  updatedAt?: Timestamp | null;
}

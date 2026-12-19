import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Bot,
  CalendarCheck,
  Check,
  CreditCard,
  Download,
  FileText,
  Image as ImageIcon,
  LogOut,
  MapPin,
  MessageCircle,
  MessageSquareText,
  PawPrint,
  Plus,
  QrCode,
  Search,
  Settings,
  ShieldAlert,
  Sparkles,
  Star,
  Trash2,
  UserCheck,
  Video,
} from 'lucide-react';
import { CARE_GUIDES, EMERGENCY_CHECKLIST, SCHEDULE_TEMPLATES } from '../lib/careLibrary';
import { CLINIC_DIRECTORY, COUNTRIES, formatPrice, PLAN_LIMITS, WHATSAPP_URL } from '../lib/data';
import {
  cancelMemberSubscription,
  createAnimalProfile,
  createConsultationRequest,
  createHealthLog,
  deleteAnimalProfile,
  deleteHealthLog,
  fetchConsultationPhoto,
  fetchMemberConsultations,
  fetchMemberSubscriptions,
  fetchUserAnimals,
  fetchUserHealthLogs,
  submitConsultationRating,
  toggleHealthLogStatus,
  updateMemberProfileInfo,
} from '../lib/firestoreService';
import { compressImageToDataUrl, downloadCsv } from '../lib/imageUtils';
import { PORTAL_COPY } from '../lib/portalI18n';
import type {
  AnimalProfile,
  AnimalSpecies,
  ConsultChannel,
  Consultation,
  ConsultUrgency,
  HealthLog,
  Language,
  LogType,
  PaidPlanId,
  SubscriptionEvent,
  UserType,
} from '../lib/types';
import { AiVetChat, type AiHandoffPayload } from './AiVetChat';
import { useAuth } from './AuthProvider';
import { LanguageSelect } from './LanguageSelect';
import { AnimalHealthCardModal, PrescriptionModal } from './PrintableCards';

type PortalTab =
  | 'overview'
  | 'ai'
  | 'animals'
  | 'health'
  | 'consults'
  | 'advice'
  | 'emergency'
  | 'subscription'
  | 'account';

interface MemberPortalProps {
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  currency: string;
  onBackHome: () => void;
  onOpenVet: () => void;
  onOpenAdmin: () => void;
  onChoosePlan: (planId: PaidPlanId) => void;
  initialHandoff?: AiHandoffPayload | null;
  onClearInitialHandoff?: () => void;
}

function addDaysIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export const MemberPortal: React.FC<MemberPortalProps> = ({
  language,
  onToggleLanguage,
  currency,
  onBackHome,
  onOpenVet,
  onOpenAdmin,
  onChoosePlan,
  initialHandoff,
  onClearInitialHandoff,
}) => {
  const { profile, isVet, isAdmin, logout, refreshProfile, deleteAccount } = useAuth();
  const t = PORTAL_COPY[language];
  const [tab, setTab] = useState<PortalTab>(initialHandoff ? 'consults' : 'overview');
  const [loading, setLoading] = useState(true);
  const [animals, setAnimals] = useState<AnimalProfile[]>([]);
  const [healthLogs, setHealthLogs] = useState<HealthLog[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [subEvents, setSubEvents] = useState<SubscriptionEvent[]>([]);
  const [feedback, setFeedback] = useState('');

  // Print modals
  const [healthCardAnimal, setHealthCardAnimal] = useState<AnimalProfile | null>(null);
  const [rxConsult, setRxConsult] = useState<Consultation | null>(null);

  // Animal form
  const [animalName, setAnimalName] = useState('');
  const [animalSpecies, setAnimalSpecies] = useState<AnimalSpecies>('dog');
  const [animalBreed, setAnimalBreed] = useState('');
  const [animalAge, setAnimalAge] = useState('');
  const [animalWeight, setAnimalWeight] = useState('');
  const [animalMilk, setAnimalMilk] = useState('');
  const [animalNotes, setAnimalNotes] = useState('');
  const [savingAnimal, setSavingAnimal] = useState(false);

  // Health / meds / breeding / milk log form
  const [healthFilter, setHealthFilter] = useState<
    'all' | 'vaccines' | 'medication' | 'breeding' | 'milk_log'
  >('all');
  const [logAnimalId, setLogAnimalId] = useState('');
  const [logType, setLogType] = useState<LogType>('vaccine');
  const [logTitle, setLogTitle] = useState('');
  const [logDueDate, setLogDueDate] = useState('');
  const [logGivenBy, setLogGivenBy] = useState('');
  const [logNotes, setLogNotes] = useState('');
  const [savingLog, setSavingLog] = useState(false);
  const [applyingTemplate, setApplyingTemplate] = useState('');

  // Consultation form + AI handoff + photo upload
  const [consultAnimal, setConsultAnimal] = useState('');
  const [consultSpecies, setConsultSpecies] = useState('dog');
  const [consultChannel, setConsultChannel] = useState<ConsultChannel>('chat');
  const [consultUrgency, setConsultUrgency] = useState<ConsultUrgency>('routine');
  const [consultDate, setConsultDate] = useState('');
  const [consultSymptoms, setConsultSymptoms] = useState('');
  const [handoffBanner, setHandoffBanner] = useState(false);
  const [consultPhoto, setConsultPhoto] = useState<{
    dataUrl: string;
    mimeType: 'image/jpeg';
  } | null>(null);
  const [photoError, setPhotoError] = useState('');
  const [savingConsult, setSavingConsult] = useState(false);
  const [loadedPhotos, setLoadedPhotos] = useState<Record<string, string | null>>({});

  // Care advice filter
  const [adviceSearch, setAdviceSearch] = useState('');
  const [adviceGroup, setAdviceGroup] = useState<'all' | 'dogs_cats' | 'livestock' | 'birds'>(
    'all'
  );

  // Emergency triage & clinic directory
  const [checkedFlags, setCheckedFlags] = useState<string[]>([]);
  const [clinicCity, setClinicCity] = useState('');

  // Rating drafts
  const [ratingValues, setRatingValues] = useState<Record<string, number>>({});
  const [ratingComments, setRatingComments] = useState<Record<string, string>>({});

  // Profile form
  const [editName, setEditName] = useState(profile?.displayName || '');
  const [editPhone, setEditPhone] = useState(profile?.phone || '');
  const [editUserType, setEditUserType] = useState<UserType>(profile?.userType || 'pet_owner');
  const [editCurrency, setEditCurrency] = useState(profile?.currency || currency);
  const [savingProfile, setSavingProfile] = useState(false);

  // Delete account modal
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteReason, setDeleteReason] = useState('');
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const [a, h, c, s] = await Promise.all([
        fetchUserAnimals(profile.uid),
        fetchUserHealthLogs(profile.uid),
        fetchMemberConsultations(profile.uid),
        fetchMemberSubscriptions(profile.uid),
      ]);
      setAnimals(a);
      setHealthLogs(h);
      setConsultations(c);
      setSubEvents(s);
      if (a.length > 0) {
        setLogAnimalId((prev) => (a.some((item) => item.id === prev) ? prev : a[0].id));
        setConsultAnimal((prev) => prev || a[0].name);
        setConsultSpecies((prev) => prev || a[0].species);
      } else {
        setLogAnimalId('');
      }
    } catch (err) {
      console.error('Portal load failed:', err);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  useEffect(() => {
    if (profile) {
      setEditName(profile.displayName);
      setEditPhone(profile.phone || '');
      setEditUserType(profile.userType);
      setEditCurrency(profile.currency || currency);
    }
  }, [profile, currency]);

  useEffect(() => {
    if (initialHandoff) {
      setConsultSymptoms(initialHandoff.summary);
      setConsultUrgency(initialHandoff.urgency);
      if (initialHandoff.animalName) setConsultAnimal(initialHandoff.animalName);
      if (initialHandoff.species) setConsultSpecies(initialHandoff.species);
      setHandoffBanner(true);
      setTab('consults');
      onClearInitialHandoff?.();
    }
  }, [initialHandoff, onClearInitialHandoff]);

  const filteredLogs = useMemo(() => {
    if (healthFilter === 'all') return healthLogs;
    if (healthFilter === 'vaccines') {
      return healthLogs.filter(
        (l) => l.logType === 'vaccine' || l.logType === 'deworming' || l.logType === 'checkup'
      );
    }
    return healthLogs.filter((l) => l.logType === healthFilter);
  }, [healthLogs, healthFilter]);

  const filteredGuides = useMemo(() => {
    const q = adviceSearch.trim().toLowerCase();
    return CARE_GUIDES.filter((g) => {
      if (adviceGroup !== 'all' && g.speciesGroup !== 'all' && g.speciesGroup !== adviceGroup) {
        return false;
      }
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.summary.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    });
  }, [adviceSearch, adviceGroup]);

  const triageLevel = useMemo<ConsultUrgency | null>(() => {
    if (checkedFlags.length === 0) return null;
    const selected = EMERGENCY_CHECKLIST.filter((f) => checkedFlags.includes(f.id));
    if (selected.some((f) => f.severity === 'emergency')) return 'emergency';
    if (selected.some((f) => f.severity === 'urgent')) return 'urgent';
    return 'routine';
  }, [checkedFlags]);

  const filteredClinics = useMemo(() => {
    const q = clinicCity.trim().toLowerCase();
    if (!q) return CLINIC_DIRECTORY.slice(0, 4);
    return CLINIC_DIRECTORY.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q)
    );
  }, [clinicCity]);

  if (!profile) return null;

  const hasActiveSubscription =
    profile.planId !== 'free' &&
    (profile.subscriptionStatus === 'trialing' || profile.subscriptionStatus === 'active');
  const limits = PLAN_LIMITS[profile.planId];
  const atAnimalLimit = animals.length >= limits.maxAnimals;
  const pendingReminders = healthLogs.filter((l) => l.status === 'pending');
  const completedLogs = healthLogs.filter((l) => l.status === 'completed');

  const showToast = (msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleEscalateFromAi = (payload: AiHandoffPayload) => {
    setConsultSymptoms(payload.summary);
    setConsultUrgency(payload.urgency);
    if (payload.animalName) setConsultAnimal(payload.animalName);
    if (payload.species) setConsultSpecies(payload.species);
    setHandoffBanner(true);
    setTab('consults');
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const compressed = await compressImageToDataUrl(file);
      setConsultPhoto(compressed);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Could not process photo.');
    }
  };

  const handleAddAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!animalName.trim() || atAnimalLimit) return;
    setSavingAnimal(true);
    try {
      await createAnimalProfile(profile.uid, {
        name: animalName,
        species: animalSpecies,
        breed: animalBreed,
        ageLabel: animalAge,
        weightKg: Number(animalWeight) || 0,
        milkYieldLiters: Number(animalMilk) || 0,
        notes: animalNotes,
      });
      setAnimalName('');
      setAnimalBreed('');
      setAnimalAge('');
      setAnimalWeight('');
      setAnimalMilk('');
      setAnimalNotes('');
      await loadData();
      showToast('Animal profile saved.');
    } catch (err) {
      console.error('Save animal failed:', err);
      showToast('Could not save animal profile. Please try again.');
    } finally {
      setSavingAnimal(false);
    }
  };

  const handleApplyTemplate = async (templateId: string, targetAnimal: AnimalProfile) => {
    const tpl = SCHEDULE_TEMPLATES.find((item) => item.id === templateId);
    if (!tpl) return;
    setApplyingTemplate(`${templateId}-${targetAnimal.id}`);
    try {
      await Promise.all(
        tpl.entries.map((entry) =>
          createHealthLog(profile.uid, {
            animalId: targetAnimal.id,
            animalName: targetAnimal.name,
            logType: entry.logType,
            title: entry.title,
            dueDate: addDaysIso(entry.daysFromNow),
            givenBy: '',
            notes: entry.notes,
          })
        )
      );
      await loadData();
      showToast(`Added ${tpl.entries.length} reminders for ${targetAnimal.name}.`);
      setTab('health');
    } catch (err) {
      console.error('Apply template failed:', err);
      showToast('Could not add care pack reminders. Please try again.');
    } finally {
      setApplyingTemplate('');
    }
  };

  const handleAddLog = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosenAnimal = animals.find((a) => a.id === logAnimalId);
    if (!chosenAnimal || !logTitle.trim()) return;
    setSavingLog(true);
    try {
      await createHealthLog(profile.uid, {
        animalId: chosenAnimal.id,
        animalName: chosenAnimal.name,
        logType,
        title: logTitle,
        dueDate: logDueDate,
        givenBy: logGivenBy,
        notes: logNotes,
      });
      setLogTitle('');
      setLogDueDate('');
      setLogGivenBy('');
      setLogNotes('');
      await loadData();
      showToast('Reminder / health record added.');
    } catch (err) {
      console.error('Add log failed:', err);
      showToast('Could not add reminder. Please try again.');
    } finally {
      setSavingLog(false);
    }
  };

  const handleCreateConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasActiveSubscription) {
      onChoosePlan('standard');
      return;
    }
    if (!consultAnimal.trim() || !consultSymptoms.trim()) return;
    setSavingConsult(true);
    try {
      await createConsultationRequest(profile, {
        animalName: consultAnimal,
        species: consultSpecies,
        channel: consultChannel,
        urgency: consultUrgency,
        language,
        symptoms: consultSymptoms,
        preferredDate: consultDate,
        photo: consultPhoto,
      });
      setConsultSymptoms('');
      setConsultDate('');
      setConsultPhoto(null);
      setHandoffBanner(false);
      await loadData();
      showToast('Request sent to our licensed veterinary team.');
    } catch (err) {
      console.error('Create consultation failed:', err);
      showToast('Could not send vet request. Please try again.');
    } finally {
      setSavingConsult(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateMemberProfileInfo(profile.uid, {
        displayName: editName,
        phone: editPhone,
        userType: editUserType,
        currency: editCurrency,
      });
      await refreshProfile();
      showToast('Profile settings updated.');
    } catch (err) {
      console.error('Save profile failed:', err);
      showToast('Could not update profile settings. Please try again.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleExportHerdCsv = () => {
    downloadCsv(
      `zenvora-herd-${profile.displayName.toLowerCase().replace(/\s+/g, '-')}.csv`,
      ['Name', 'Species', 'Breed', 'Age', 'WeightKg', 'MilkYieldLiters', 'Notes'],
      animals.map((a) => [
        a.name,
        a.species,
        a.breed,
        a.ageLabel,
        String(a.weightKg),
        String(a.milkYieldLiters),
        a.notes,
      ])
    );
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteAccount(deleteReason.trim() || 'Requested by member from account settings');
      onBackHome();
    } finally {
      setDeleting(false);
    }
  };

  const navItems: { id: PortalTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.member.tabs.overview, icon: <UserCheck className="w-4 h-4" /> },
    { id: 'ai', label: t.member.tabs.ai, icon: <Bot className="w-4 h-4" /> },
    { id: 'animals', label: t.member.tabs.animals, icon: <PawPrint className="w-4 h-4" /> },
    { id: 'health', label: t.member.tabs.health, icon: <CalendarCheck className="w-4 h-4" /> },
    { id: 'consults', label: t.member.tabs.consults, icon: <MessageSquareText className="w-4 h-4" /> },
    { id: 'advice', label: t.member.tabs.advice, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'emergency', label: t.member.tabs.emergency, icon: <ShieldAlert className="w-4 h-4" /> },
    { id: 'subscription', label: t.member.tabs.subscription, icon: <CreditCard className="w-4 h-4" /> },
    { id: 'account', label: t.member.tabs.account, icon: <Settings className="w-4 h-4" /> },
  ];

  const mapsUrl = clinicCity.trim()
    ? `https://www.google.com/maps/search/${encodeURIComponent(`veterinary hospital near ${clinicCity.trim()}`)}`
    : 'https://www.google.com/maps/search/veterinary+hospital+near+me';

  return (
    <div className="min-h-screen bg-[#f4f3ec] text-[#22251d] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="no-print w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-[#22251d]/10 p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={onBackHome}
              className="font-display text-xl font-semibold text-[#22251d]"
            >
              Zenvora
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1 text-xs text-[#585d4f] hover:text-[#22251d]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.common.site}
            </button>
          </div>

          <div className="pb-4 mb-4 border-b border-[#22251d]/10">
            <p className="text-sm font-semibold text-[#22251d] truncate">{profile.displayName}</p>
            <p className="text-xs text-[#585d4f] truncate">{profile.email}</p>
            <p className="text-xs font-medium text-[#6f8c30] mt-2 capitalize">
              {profile.planId === 'free' ? 'Free browsing' : `${profile.planId} plan`} ·{' '}
              {profile.subscriptionStatus}
            </p>
          </div>

          <div className="mb-4">
            <LanguageSelect value={language} onChange={onToggleLanguage} variant="light" />
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#dfe5cf] text-[#22251d]'
                      : 'text-[#585d4f] hover:bg-[#f4f3ec] hover:text-[#22251d]'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 mt-4 border-t border-[#22251d]/10 flex flex-wrap lg:flex-col gap-2">
          {isVet && (
            <button
              type="button"
              onClick={onOpenVet}
              className="flex-1 lg:flex-none lg:w-full py-2 px-3 rounded-xl bg-[#344028] text-white text-xs font-medium hover:bg-[#465536] transition-colors whitespace-nowrap"
            >
              {t.common.openVetPanel}
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="flex-1 lg:flex-none lg:w-full py-2 px-3 rounded-xl bg-[#22251d] text-white text-xs font-medium hover:bg-[#363b2f] transition-colors whitespace-nowrap"
            >
              {t.common.openAdminPanel}
            </button>
          )}
          <button
            type="button"
            onClick={async () => {
              await logout();
              onBackHome();
            }}
            className="flex-1 lg:flex-none lg:w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-[#22251d]/15 text-xs font-medium text-[#585d4f] hover:bg-[#f4f3ec] whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.common.signOut}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 max-w-5xl w-full mx-auto pb-24">
        {feedback && (
          <div className="mb-5 rounded-xl bg-[#dfe5cf] border border-[#6f8c30]/30 px-4 py-3 text-xs font-medium text-[#2c341f]">
            {feedback}
          </div>
        )}

        {/* OVERVIEW — SHOWS EVERY FEATURE PROMISED ON LANDING PAGE */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[#6f8c30] mb-1">{t.member.kicker}</p>
                <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                  {t.member.welcome}, {profile.displayName.split(' ')[0]}
                </h1>
                <p className="text-sm text-[#585d4f] mt-1">
                  Everything you saw on Zenvora is ready below — start with AI advice, add your
                  animals, or message a licensed vet.
                </p>
              </div>
              {!hasActiveSubscription && (
                <button
                  type="button"
                  onClick={() => onChoosePlan('standard')}
                  className="px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325]"
                >
                  View plans
                </button>
              )}
            </div>

            {/* Meaningful Care Metrics (NO login count shown to customers!) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">{t.member.stats.animals}</p>
                <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1">
                  {loading ? '—' : animals.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">{t.member.stats.reminders}</p>
                <p className="font-display text-3xl font-semibold text-[#6f8c30] tabular-nums mt-1">
                  {loading ? '—' : pendingReminders.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">{t.member.stats.consults}</p>
                <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1">
                  {loading ? '—' : consultations.length}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">{t.member.stats.completed}</p>
                <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1">
                  {loading ? '—' : completedLogs.length}
                </p>
              </div>
            </div>

            {/* AI First-Step Care Banner */}
            <div className="bg-[#23271d] text-white rounded-3xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="flex items-start gap-4 max-w-xl">
                <div className="w-11 h-11 rounded-2xl bg-[#6f8c30] flex items-center justify-center shrink-0">
                  <Bot className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="text-xs font-medium text-[#b9c98f] mb-1">Always start here</p>
                  <h2 className="font-display text-xl font-semibold">
                    Ask Zenvora AI first — escalate to a human vet anytime
                  </h2>
                  <p className="text-xs text-[#c7ccb8] leading-relaxed mt-1">
                    Get instant answers on feeding, vaccines, summer heat, or mild symptoms. If
                    anything sounds serious or needs a prescription, AI passes your summary straight
                    to a licensed veterinarian.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTab('ai')}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#f4f3ec] text-[#22251d] text-xs font-semibold hover:bg-white shrink-0 whitespace-nowrap"
              >
                Open AI assistant
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* All Features Quick-Launch Grid — Mirrors Every Landing Page Promise */}
            <div>
              <h2 className="font-display text-lg font-semibold text-[#22251d] mb-4">
                Your Zenvora features
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={() => setTab('animals')}
                  className="bg-white rounded-2xl border border-[#22251d]/10 hover:border-[#6f8c30] p-5 text-left transition-colors space-y-2"
                >
                  <PawPrint className="w-5 h-5 text-[#6f8c30]" />
                  <p className="font-display text-base font-semibold text-[#22251d]">
                    Animal profiles & QR cards
                  </p>
                  <p className="text-xs text-[#585d4f] leading-relaxed">
                    Add dogs, cats, cows, buffalo, goats, or birds and print QR/PDF health cards.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('consults')}
                  className="bg-white rounded-2xl border border-[#22251d]/10 hover:border-[#6f8c30] p-5 text-left transition-colors space-y-2"
                >
                  <Video className="w-5 h-5 text-[#6f8c30]" />
                  <p className="font-display text-base font-semibold text-[#22251d]">
                    Vet chat, call, video & farm visits
                  </p>
                  <p className="text-xs text-[#585d4f] leading-relaxed">
                    Send symptom photos, receive digital prescriptions, and book free farm visits.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('health')}
                  className="bg-white rounded-2xl border border-[#22251d]/10 hover:border-[#6f8c30] p-5 text-left transition-colors space-y-2"
                >
                  <CalendarCheck className="w-5 h-5 text-[#6f8c30]" />
                  <p className="font-display text-base font-semibold text-[#22251d]">
                    Smart reminders & medication tracker
                  </p>
                  <p className="text-xs text-[#585d4f] leading-relaxed">
                    Apply 1-tap vaccine schedules, track doses, breeding dates & daily milk yield.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('advice')}
                  className="bg-white rounded-2xl border border-[#22251d]/10 hover:border-[#6f8c30] p-5 text-left transition-colors space-y-2"
                >
                  <BookOpen className="w-5 h-5 text-[#6f8c30]" />
                  <p className="font-display text-base font-semibold text-[#22251d]">
                    Vet-written care advice library
                  </p>
                  <p className="text-xs text-[#585d4f] leading-relaxed">
                    Practical guides on feeding, heat stress, bloat prevention, hygiene & vaccines.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('emergency')}
                  className="bg-white rounded-2xl border border-[#22251d]/10 hover:border-[#9e3a2d] p-5 text-left transition-colors space-y-2"
                >
                  <ShieldAlert className="w-5 h-5 text-[#9e3a2d]" />
                  <p className="font-display text-base font-semibold text-[#22251d]">
                    Emergency checker & nearby clinics
                  </p>
                  <p className="text-xs text-[#585d4f] leading-relaxed">
                    Check red-flag symptoms instantly and open live Google Maps directions.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setTab('subscription')}
                  className="bg-[#dfe5cf] rounded-2xl border border-[#6f8c30]/20 hover:border-[#6f8c30] p-5 text-left transition-colors space-y-2"
                >
                  <Sparkles className="w-5 h-5 text-[#4c6120]" />
                  <p className="font-display text-base font-semibold text-[#22251d] capitalize">
                    {profile.planId === 'free' ? 'Free browsing plan' : `${profile.planId} plan active`}
                  </p>
                  <p className="text-xs text-[#414a32] leading-relaxed">
                    {hasActiveSubscription
                      ? `Active plan · up to ${limits.maxAnimals} animals unlocked. View all perks.`
                      : 'Choose a plan to unlock human vet chat, video & farm visits.'}
                  </p>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-semibold">
                    {t.member.stats.reminders}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('health')}
                    className="text-xs text-[#6f8c30] font-medium"
                  >
                    Open schedule
                  </button>
                </div>
                {pendingReminders.length === 0 ? (
                  <p className="text-sm text-[#585d4f]">
                    No reminders yet. Add an animal and apply a 1-tap vaccine pack to get started.
                  </p>
                ) : (
                  <ul className="space-y-2.5">
                    {pendingReminders.slice(0, 4).map((r) => (
                      <li
                        key={r.id}
                        className="flex items-center justify-between text-sm pb-2.5 border-b border-[#22251d]/8 last:border-b-0"
                      >
                        <div>
                          <p className="font-medium text-[#22251d]">{r.title}</p>
                          <p className="text-xs text-[#585d4f]">
                            {r.animalName} · {r.logType.replace('_', ' ')}
                          </p>
                        </div>
                        <span className="text-xs font-mono text-[#585d4f] tabular-nums">
                          {r.dueDate || 'Scheduled'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-display text-lg font-semibold">
                    {t.member.tabs.consults}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setTab('consults')}
                    className="text-xs text-[#6f8c30] font-medium"
                  >
                    Open
                  </button>
                </div>
                {consultations.length === 0 ? (
                  <p className="text-sm text-[#585d4f]">
                    No human vet requests yet. Try asking Zenvora AI first, or message a vet anytime.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {consultations.slice(0, 3).map((c) => (
                      <li key={c.id} className="pb-3 border-b border-[#22251d]/8 last:border-b-0">
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-semibold text-[#22251d]">
                            {c.animalName} · {c.channel.replace('_', ' ')}
                          </span>
                          <span className="text-[#6f8c30] capitalize font-medium">{c.status}</span>
                        </div>
                        <p className="text-xs text-[#585d4f] line-clamp-2">
                          {c.vetReply || c.symptoms}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* AI FIRST-STEP VET ASSISTANT TAB */}
        {tab === 'ai' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#6f8c30] mb-1">First-step care</p>
              <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                {t.member.tabs.ai}
              </h1>
              <p className="text-sm text-[#585d4f] mt-1">
                Get instant answers to everyday pet and farm questions first. If anything needs a
                prescription, physical exam, or urgent care, escalate to a licensed human vet in one
                click.
              </p>
            </div>
            <AiVetChat
              language={language}
              animals={animals}
              mode="embedded"
              onEscalateToHuman={handleEscalateFromAi}
              onOpenEmergency={() => setTab('emergency')}
            />
          </div>
        )}

        {/* MY ANIMALS + PDF HEALTH CARD & QR + ONE-TAP VACCINE PACK */}
        {tab === 'animals' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                  {t.member.animalsTitle}
                </h1>
                <p className="text-sm text-[#585d4f] mt-1 tabular-nums">
                  {animals.length} / {limits.maxAnimals} ({profile.planId} plan)
                </p>
              </div>
              {animals.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportHerdCsv}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#22251d]/10 text-xs font-medium text-[#22251d] hover:bg-[#eceae1]"
                >
                  <Download className="w-3.5 h-3.5" />
                  {t.common.exportCsv}
                </button>
              )}
            </div>

            {atAnimalLimit && (
              <div className="bg-[#dfe5cf] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#2c341f]">{t.member.limitReached}</p>
                <button
                  type="button"
                  onClick={() => onChoosePlan(profile.userType === 'farmer' ? 'farm' : 'family')}
                  className="px-4 py-2 rounded-full bg-[#22251d] text-white text-xs font-medium"
                >
                  Upgrade plan
                </button>
              </div>
            )}

            <form
              onSubmit={handleAddAnimal}
              className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4"
            >
              <h2 className="font-display text-lg font-semibold flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#6f8c30]" />
                {t.member.animalsAddTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  required
                  value={animalName}
                  onChange={(e) => setAnimalName(e.target.value)}
                  placeholder="Name (e.g. Bruno, Mithu, Rani)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                />
                <select
                  value={animalSpecies}
                  onChange={(e) => setAnimalSpecies(e.target.value as AnimalSpecies)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                >
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                  <option value="cow">Cow</option>
                  <option value="buffalo">Buffalo</option>
                  <option value="goat">Goat</option>
                  <option value="sheep">Sheep</option>
                  <option value="bird">Bird</option>
                  <option value="other">Other</option>
                </select>
                <input
                  type="text"
                  value={animalBreed}
                  onChange={(e) => setAnimalBreed(e.target.value)}
                  placeholder="Breed"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                />
                <input
                  type="text"
                  value={animalAge}
                  onChange={(e) => setAnimalAge(e.target.value)}
                  placeholder="Age (e.g. 2 years)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={animalWeight}
                  onChange={(e) => setAnimalWeight(e.target.value)}
                  placeholder="Weight (kg)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                />
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={animalMilk}
                  onChange={(e) => setAnimalMilk(e.target.value)}
                  placeholder="Milk yield (L/day, optional)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                />
              </div>
              <textarea
                rows={2}
                value={animalNotes}
                onChange={(e) => setAnimalNotes(e.target.value)}
                placeholder="Medical notes, allergies, or feeding history..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm resize-none"
              />
              <button
                type="submit"
                disabled={savingAnimal || atAnimalLimit}
                className="px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325] disabled:opacity-50"
              >
                {savingAnimal ? t.common.saving : t.common.save}
              </button>
            </form>

            {animals.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-10 text-center text-sm text-[#585d4f]">
                No animals added yet. Create your first pet or herd profile above to unlock PDF/QR
                health cards and 1-tap vaccine schedules.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {animals.map((a) => {
                  const matchedTpl = SCHEDULE_TEMPLATES.find((tpl) =>
                    tpl.speciesMatch.includes(a.species)
                  );
                  return (
                    <div
                      key={a.id}
                      className="bg-white rounded-2xl border border-[#22251d]/10 p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-lg font-semibold text-[#22251d]">
                              {a.name}
                            </h3>
                            <p className="text-xs text-[#585d4f] capitalize">
                              {a.species} {a.breed ? `· ${a.breed}` : ''}{' '}
                              {a.ageLabel ? `· ${a.ageLabel}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteAnimalProfile(profile.uid, a.id);
                              await loadData();
                            }}
                            aria-label={`Remove ${a.name}`}
                            className="p-2 rounded-lg text-[#7c8075] hover:text-red-700 hover:bg-red-50 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-4 mt-3 text-xs text-[#3d4235] tabular-nums">
                          <span>Weight: {a.weightKg} kg</span>
                          {a.milkYieldLiters > 0 && (
                            <span>Milk yield: {a.milkYieldLiters} L/day</span>
                          )}
                        </div>
                        {a.notes && <p className="text-xs text-[#585d4f] mt-2.5">{a.notes}</p>}
                      </div>
                      <div className="pt-3 border-t border-[#22251d]/8 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setHealthCardAnimal(a)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#dfe5cf] text-[#22251d] text-xs font-medium hover:bg-[#d3dcc0]"
                        >
                          <QrCode className="w-3.5 h-3.5" />
                          {t.member.healthCardBtn}
                        </button>
                        {matchedTpl && (
                          <button
                            type="button"
                            disabled={applyingTemplate === `${matchedTpl.id}-${a.id}`}
                            onClick={() => void handleApplyTemplate(matchedTpl.id, a)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-[#22251d]/15 text-xs font-medium text-[#22251d] hover:bg-[#f4f3ec] disabled:opacity-60"
                          >
                            <Plus className="w-3 h-3 text-[#6f8c30]" />
                            {applyingTemplate === `${matchedTpl.id}-${a.id}`
                              ? 'Adding...'
                              : 'Add vaccine pack'}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* HEALTH, VACCINES, MEDICATION TRACKER, BREEDING & MILK LOGS */}
        {tab === 'health' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                {t.member.healthTitle}
              </h1>
              <p className="text-sm text-[#585d4f] mt-1">
                Track vaccines, deworming, medications, checkups, breeding dates, and daily milk
                logs — or apply a ready-made care pack in one click.
              </p>
            </div>

            {animals.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-8 text-center">
                <p className="text-sm text-[#585d4f] mb-4">
                  Add at least one animal profile first so reminders and vaccine packs can attach to
                  it.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('animals')}
                  className="px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium"
                >
                  {t.member.tabs.animals}
                </button>
              </div>
            ) : (
              <>
                {/* One-Tap Preset Vaccine & Care Packs */}
                <div className="bg-[#dfe5cf] rounded-2xl p-6 space-y-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[#22251d]">
                      One-tap starter vaccine & care schedules
                    </h2>
                    <p className="text-xs text-[#414a32] mt-0.5">
                      Pick a pack to auto-create reminders for your selected animal (
                      <strong>{animals.find((a) => a.id === logAnimalId)?.name || animals[0].name}</strong>
                      ).
                    </p>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {SCHEDULE_TEMPLATES.map((tpl) => {
                      const target = animals.find((a) => a.id === logAnimalId) || animals[0];
                      const busy = applyingTemplate === `${tpl.id}-${target.id}`;
                      return (
                        <div
                          key={tpl.id}
                          className="bg-white rounded-xl p-4 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <p className="text-xs font-semibold text-[#22251d]">{tpl.label}</p>
                            <p className="text-[11px] text-[#585d4f] mt-1 leading-relaxed">
                              {tpl.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleApplyTemplate(tpl.id, target)}
                            className="w-full py-1.5 px-3 rounded-full bg-[#22251d] text-white text-[11px] font-medium hover:bg-[#383d30] disabled:opacity-60"
                          >
                            {busy ? 'Applying...' : 'Apply pack'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <form
                  onSubmit={handleAddLog}
                  className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4"
                >
                  <h2 className="font-display text-lg font-semibold">Add record or medication dose</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <select
                      value={logAnimalId}
                      onChange={(e) => setLogAnimalId(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                    >
                      {animals.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name} ({a.species})
                        </option>
                      ))}
                    </select>
                    <select
                      value={logType}
                      onChange={(e) => setLogType(e.target.value as LogType)}
                      className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                    >
                      <option value="vaccine">Vaccine</option>
                      <option value="deworming">Deworming</option>
                      <option value="medication">Medication dose</option>
                      <option value="checkup">Checkup</option>
                      <option value="breeding">Breeding / heat cycle</option>
                      <option value="milk_log">Milk yield log</option>
                      <option value="health_log">Health log</option>
                    </select>
                    <input
                      type="date"
                      value={logDueDate}
                      onChange={(e) => setLogDueDate(e.target.value)}
                      className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      value={logTitle}
                      onChange={(e) => setLogTitle(e.target.value)}
                      placeholder="Title (e.g. Rabies booster, Antibiotic 5ml, Morning milk 14L)"
                      className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                    />
                    <input
                      type="text"
                      value={logGivenBy}
                      onChange={(e) => setLogGivenBy(e.target.value)}
                      placeholder="Given by / recorded by (optional)"
                      className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                    />
                  </div>
                  <input
                    type="text"
                    value={logNotes}
                    onChange={(e) => setLogNotes(e.target.value)}
                    placeholder="Notes, dosage, or expected calving date"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  />
                  <button
                    type="submit"
                    disabled={savingLog}
                    className="px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325]"
                  >
                    {savingLog ? t.common.saving : t.common.save}
                  </button>
                </form>
              </>
            )}

            {/* Category filter strip */}
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'all', label: 'All records' },
                  { id: 'vaccines', label: 'Vaccines & checkups' },
                  { id: 'medication', label: 'Medications' },
                  { id: 'breeding', label: 'Breeding' },
                  { id: 'milk_log', label: 'Milk logs' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setHealthFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                    healthFilter === f.id
                      ? 'bg-[#22251d] text-white'
                      : 'bg-white border border-[#22251d]/10 text-[#585d4f]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="bg-white rounded-2xl border border-[#22251d]/10 overflow-hidden">
              {filteredLogs.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#585d4f]">
                  No health records in this filter yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#f4f3ec] text-xs text-[#585d4f] text-left">
                      <tr>
                        <th className="px-5 py-3 font-medium">Record</th>
                        <th className="px-5 py-3 font-medium">Animal</th>
                        <th className="px-5 py-3 font-medium">Type</th>
                        <th className="px-5 py-3 font-medium">Date</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#22251d]/8">
                      {filteredLogs.map((log) => (
                        <tr key={log.id} className="hover:bg-[#f9f8f3]">
                          <td className="px-5 py-3 font-medium text-[#22251d]">{log.title}</td>
                          <td className="px-5 py-3 text-[#585d4f]">{log.animalName}</td>
                          <td className="px-5 py-3 text-[#585d4f] capitalize">
                            {log.logType.replace('_', ' ')}
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-[#585d4f] tabular-nums">
                            {log.dueDate || '—'}
                          </td>
                          <td className="px-5 py-3 text-xs capitalize font-medium text-[#6f8c30]">
                            {log.status}
                          </td>
                          <td className="px-5 py-3 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={async () => {
                                await toggleHealthLogStatus(
                                  profile.uid,
                                  log.id,
                                  log.status === 'pending' ? 'completed' : 'pending'
                                );
                                await loadData();
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#dfe5cf] text-[#22251d] text-xs font-medium"
                            >
                              <Check className="w-3 h-3" />
                              {log.status === 'pending' ? 'Mark done' : 'Reopen'}
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteHealthLog(profile.uid, log.id);
                                await loadData();
                              }}
                              className="text-xs text-red-700 hover:underline"
                            >
                              {t.common.delete}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* HUMAN VET CONSULTATIONS + AI HANDOFF + PHOTO + PRESCRIPTION + RATING */}
        {tab === 'consults' && (
          <div className="space-y-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                  {t.member.consultsTitle}
                </h1>
                <p className="text-sm text-[#585d4f] mt-1">
                  Send symptoms with an optional photo for chat, call, video, or a free farm visit.
                  Licensed vets reply directly with digital prescriptions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('ai')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#23271d] text-white text-xs font-medium hover:bg-[#383d30]"
              >
                <Bot className="w-3.5 h-3.5 text-[#a9c861]" />
                Ask AI first (faster)
              </button>
            </div>

            {handoffBanner && (
              <div className="rounded-2xl bg-[#dfe5cf] border border-[#6f8c30]/35 px-5 py-3.5 text-xs text-[#2c341f] flex items-center justify-between gap-3">
                <span>
                  Your summary from <strong>Zenvora AI</strong> has been pre-filled below. Review it
                  and submit to connect with a licensed human veterinarian.
                </span>
                <button
                  type="button"
                  onClick={() => setHandoffBanner(false)}
                  className="font-semibold underline shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {!hasActiveSubscription ? (
              <div className="bg-[#dfe5cf] rounded-2xl p-8">
                <h2 className="font-display text-xl font-semibold text-[#22251d] mb-2">
                  Choose a plan to message human vets
                </h2>
                <p className="text-sm text-[#414a32] max-w-xl mb-5">
                  AI triage, animal profiles, QR cards, and care advice are always available. Subscribe
                  to any plan to unlock licensed vet chat, photo reviews, video calls, and free farm
                  visit bookings.
                </p>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => onChoosePlan('standard')}
                    className="px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium"
                  >
                    Get Standard plan
                  </button>
                  <button
                    type="button"
                    onClick={() => onChoosePlan('farm')}
                    className="px-5 py-2.5 rounded-full bg-[#22251d] text-white text-xs font-medium"
                  >
                    Get Farm Plan
                  </button>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleCreateConsult}
                className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4"
              >
                <h2 className="font-display text-lg font-semibold">New human vet request</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    value={consultAnimal}
                    onChange={(e) => setConsultAnimal(e.target.value)}
                    placeholder="Animal name"
                    className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  />
                  <select
                    value={consultSpecies}
                    onChange={(e) => setConsultSpecies(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  >
                    <option value="dog">Dog</option>
                    <option value="cat">Cat</option>
                    <option value="cow">Cow</option>
                    <option value="buffalo">Buffalo</option>
                    <option value="goat">Goat</option>
                    <option value="sheep">Sheep</option>
                    <option value="bird">Bird</option>
                  </select>
                  <select
                    value={consultChannel}
                    onChange={(e) => setConsultChannel(e.target.value as ConsultChannel)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  >
                    <option value="chat">Vet Chat</option>
                    <option value="call">Phone Call</option>
                    <option value="video" disabled={!limits.video}>
                      Video Call {!limits.video ? '(Family / Farm)' : ''}
                    </option>
                    <option value="farm_visit" disabled={!limits.farmVisits}>
                      Free Farm Visit {!limits.farmVisits ? '(Farm Plan)' : ''}
                    </option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={consultUrgency}
                    onChange={(e) => setConsultUrgency(e.target.value as ConsultUrgency)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  >
                    <option value="routine">Routine advice</option>
                    <option value="urgent">Urgent (today)</option>
                    <option value="emergency">Emergency triage</option>
                  </select>
                  <input
                    type="date"
                    value={consultDate}
                    onChange={(e) => setConsultDate(e.target.value)}
                    className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  />
                </div>

                <textarea
                  rows={3}
                  required
                  value={consultSymptoms}
                  onChange={(e) => setConsultSymptoms(e.target.value)}
                  placeholder="Describe symptoms, appetite, duration, or farm visit address..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm resize-none"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f4f3ec] border border-[#22251d]/15 text-xs font-medium text-[#22251d] cursor-pointer hover:bg-[#eceae1]">
                    <ImageIcon className="w-3.5 h-3.5 text-[#6f8c30]" />
                    <span>{t.member.uploadPhotoLabel}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoChange}
                      className="hidden"
                    />
                  </label>
                  {consultPhoto && (
                    <div className="flex items-center gap-2">
                      <img
                        src={consultPhoto.dataUrl}
                        alt="Selected preview"
                        className="w-10 h-10 rounded-lg object-cover border border-[#22251d]/10"
                      />
                      <span className="text-xs text-[#6f8c30] font-medium">
                        {t.member.photoAttached}
                      </span>
                      <button
                        type="button"
                        onClick={() => setConsultPhoto(null)}
                        className="text-xs text-red-700 hover:underline"
                      >
                        {t.member.removePhoto}
                      </button>
                    </div>
                  )}
                </div>
                {photoError && <p className="text-xs text-red-700">{photoError}</p>}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="submit"
                    disabled={savingConsult}
                    className="px-6 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325] disabled:opacity-60"
                  >
                    {savingConsult ? 'Sending...' : 'Send to licensed vet'}
                  </button>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-[#22251d]/15 text-xs font-medium text-[#22251d]"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#6f8c30]" />
                    Urgent WhatsApp
                  </a>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {consultations.map((c) => {
                const selectedRating = ratingValues[c.id] || 5;
                const photoUrl = loadedPhotos[c.id];
                return (
                  <div
                    key={c.id}
                    className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#22251d]">
                        {c.animalName} ({c.species}) · {c.channel.replace('_', ' ')} · {c.urgency}
                      </span>
                      <span className="font-medium text-[#6f8c30] capitalize">{c.status}</span>
                    </div>
                    <p className="text-sm text-[#3d4235] leading-relaxed whitespace-pre-wrap">
                      {c.symptoms}
                    </p>

                    {c.hasPhoto && (
                      <div>
                        {photoUrl ? (
                          <img
                            src={photoUrl}
                            alt={`Attached for ${c.animalName}`}
                            className="max-h-48 rounded-xl border border-[#22251d]/10 object-cover"
                          />
                        ) : (
                          <button
                            type="button"
                            onClick={async () => {
                              const url = await fetchConsultationPhoto(c.id);
                              setLoadedPhotos((prev) => ({ ...prev, [c.id]: url }));
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6f8c30] hover:underline"
                          >
                            <ImageIcon className="w-3.5 h-3.5" />
                            {t.member.viewPhoto}
                          </button>
                        )}
                      </div>
                    )}

                    {c.vetReply ? (
                      <div className="bg-[#dfe5cf]/65 rounded-xl p-4 text-sm text-[#22251d] space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="text-xs font-semibold text-[#4b5e21]">
                            {c.vetName || 'Vet response'}
                            {c.vetLicense ? ` · ${c.vetLicense}` : ''}
                          </p>
                          {(c.rxMedicine || c.rxInstructions) && (
                            <button
                              type="button"
                              onClick={() => setRxConsult(c)}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#22251d] text-xs font-medium border border-[#22251d]/10 hover:border-[#6f8c30]"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#6f8c30]" />
                              {t.member.prescriptionTitle}
                            </button>
                          )}
                        </div>
                        <p className="leading-relaxed">{c.vetReply}</p>
                      </div>
                    ) : (
                      <p className="text-xs text-[#585d4f]">
                        Waiting for a licensed veterinarian to reply.
                      </p>
                    )}

                    {(c.status === 'replied' || c.status === 'closed') && (
                      <div className="pt-3 border-t border-[#22251d]/8">
                        {c.rating > 0 ? (
                          <div className="flex items-center gap-2 text-xs text-[#4f5544]">
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-600">
                              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                              {c.rating}/5
                            </span>
                            {c.ratingComment && <span>· “{c.ratingComment}”</span>}
                          </div>
                        ) : (
                          <div className="space-y-2">
                            <p className="text-xs font-medium text-[#585d4f]">
                              {t.member.rateConsultTitle}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() =>
                                      setRatingValues((prev) => ({ ...prev, [c.id]: star }))
                                    }
                                    aria-label={`Rate ${star} stars`}
                                  >
                                    <Star
                                      className={`w-4 h-4 ${
                                        star <= selectedRating
                                          ? 'text-amber-500 fill-amber-500'
                                          : 'text-[#c3c5ba]'
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                              <input
                                type="text"
                                value={ratingComments[c.id] || ''}
                                onChange={(e) =>
                                  setRatingComments((prev) => ({
                                    ...prev,
                                    [c.id]: e.target.value,
                                  }))
                                }
                                placeholder="Short feedback (optional)"
                                className="flex-1 min-w-[160px] px-3 py-1.5 rounded-full bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                              />
                              <button
                                type="button"
                                onClick={async () => {
                                  await submitConsultationRating(
                                    c.id,
                                    selectedRating,
                                    ratingComments[c.id] || ''
                                  );
                                  await loadData();
                                  showToast('Thank you for rating your vet consultation.');
                                }}
                                className="px-3.5 py-1.5 rounded-full bg-[#22251d] text-white text-xs font-medium"
                              >
                                {t.member.submitRating}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* CARE ADVICE LIBRARY */}
        {tab === 'advice' && (
          <div className="space-y-6">
            <div>
              <p className="text-xs font-medium text-[#6f8c30] mb-1">Vet-written library</p>
              <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                {t.member.tabs.advice}
              </h1>
              <p className="text-sm text-[#585d4f] mt-1">
                Everyday feeding, hygiene, seasonal heat stress, bloat prevention, and vaccination
                guides for pets and livestock.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-[#585d4f] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={adviceSearch}
                  onChange={(e) => setAdviceSearch(e.target.value)}
                  placeholder="Search feeding, heat, bloat, goats..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#22251d]/10 text-xs"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'dogs_cats', label: 'Dogs & cats' },
                    { id: 'livestock', label: 'Cows, buffalo & goats' },
                    { id: 'birds', label: 'Birds' },
                  ] as const
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setAdviceGroup(g.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium ${
                      adviceGroup === g.id
                        ? 'bg-[#22251d] text-white'
                        : 'bg-white border border-[#22251d]/10 text-[#585d4f]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredGuides.map((guide) => (
                <article
                  key={guide.id}
                  className="bg-white rounded-2xl border border-[#22251d]/10 p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <p className="text-xs font-medium text-[#6f8c30] capitalize">
                      {guide.category.replace('_', ' ')}
                    </p>
                    <h2 className="font-display text-lg font-semibold text-[#22251d]">
                      {language === 'ur' ? guide.titleUr : guide.title}
                    </h2>
                    <p className="text-xs text-[#585d4f] leading-relaxed">{guide.summary}</p>
                    <ul className="space-y-1.5 text-xs text-[#2c3026]">
                      {guide.tips.map((tip) => (
                        <li key={tip} className="pb-1.5 border-b border-[#22251d]/6 last:border-b-0">
                          {tip}
                        </li>
                      ))}
                    </ul>
                    <div className="rounded-xl bg-[#f4f3ec] px-3.5 py-2.5 text-[11px] text-[#4c5243]">
                      <strong>When to see a vet:</strong> {guide.whenToSeeVet}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setTab('ai')}
                      className="px-3.5 py-1.5 rounded-full bg-[#dfe5cf] text-[#22251d] text-xs font-medium"
                    >
                      Ask AI about this
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setConsultSymptoms(`Question about: ${guide.title}`);
                        setTab('consults');
                      }}
                      className="px-3.5 py-1.5 rounded-full border border-[#22251d]/15 text-xs font-medium text-[#22251d]"
                    >
                      Ask human vet
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* EMERGENCY TRIAGE & NEARBY CLINICS */}
        {tab === 'emergency' && (
          <div className="space-y-8">
            <div>
              <p className="text-xs font-medium text-[#9e3a2d] mb-1">Safety first</p>
              <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                {t.member.tabs.emergency}
              </h1>
              <p className="text-sm text-[#585d4f] mt-1">
                Select any signs you notice to check urgency immediately and find the nearest
                veterinary hospital.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-6 bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#22251d]">
                  Quick symptom checker
                </h2>
                <div className="space-y-2.5">
                  {EMERGENCY_CHECKLIST.map((item) => {
                    const checked = checkedFlags.includes(item.id);
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-colors ${
                          checked
                            ? item.severity === 'emergency'
                              ? 'bg-red-50 border-red-300 text-red-900'
                              : 'bg-[#dfe5cf]/70 border-[#6f8c30] text-[#22251d]'
                            : 'bg-[#f4f3ec] border-transparent text-[#3d4235]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setCheckedFlags((prev) =>
                              prev.includes(item.id)
                                ? prev.filter((id) => id !== item.id)
                                : [...prev, item.id]
                            )
                          }
                          className="mt-0.5 accent-[#6f8c30]"
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>

                {triageLevel && (
                  <div
                    className={`rounded-2xl p-4 text-xs space-y-3 border ${
                      triageLevel === 'emergency'
                        ? 'bg-red-50 border-red-200 text-red-900'
                        : triageLevel === 'urgent'
                          ? 'bg-amber-50 border-amber-200 text-amber-900'
                          : 'bg-[#dfe5cf] border-[#6f8c30]/30 text-[#22251d]'
                    }`}
                  >
                    <p className="font-semibold text-sm">
                      {triageLevel === 'emergency'
                        ? 'Go to a veterinary clinic immediately'
                        : triageLevel === 'urgent'
                          ? 'Urgent: Contact a licensed human vet today'
                          : 'Routine: Start with Zenvora AI assistant'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {triageLevel === 'emergency' && (
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="px-4 py-2 rounded-full bg-red-700 text-white font-medium"
                        >
                          Open Google Maps clinics
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const labels = EMERGENCY_CHECKLIST.filter((f) =>
                            checkedFlags.includes(f.id)
                          )
                            .map((f) => f.label)
                            .join(', ');
                          setConsultSymptoms(`Selected triage signs: ${labels}`);
                          setConsultUrgency(triageLevel);
                          setHandoffBanner(false);
                          setTab('consults');
                        }}
                        className="px-4 py-2 rounded-full bg-[#22251d] text-white font-medium"
                      >
                        Send to human vet
                      </button>
                      <button
                        type="button"
                        onClick={() => setTab('ai')}
                        className="px-4 py-2 rounded-full bg-white border border-[#22251d]/15 text-[#22251d] font-medium"
                      >
                        Ask AI first
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-6 bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4">
                <h2 className="font-display text-lg font-semibold text-[#22251d]">
                  Nearby veterinary hospitals
                </h2>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#6f8c30] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={clinicCity}
                    onChange={(e) => setClinicCity(e.target.value)}
                    placeholder="Filter city (Lahore, Karachi, Multan...)"
                    className="w-full pl-10 pr-4 py-2.5 rounded-full bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                  />
                </div>
                <div className="space-y-2.5">
                  {filteredClinics.map((c) => (
                    <div
                      key={c.name}
                      className="p-3.5 rounded-xl bg-[#f4f3ec] flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#22251d]">{c.name}</p>
                        <p className="text-[#585d4f]">
                          {c.area}, {c.city} · {c.hours}
                        </p>
                      </div>
                      <a
                        href={`https://www.google.com/maps/search/${encodeURIComponent(`${c.name} ${c.city}`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-full bg-white border border-[#22251d]/10 font-medium text-[#22251d] shrink-0"
                      >
                        Maps
                      </a>
                    </div>
                  ))}
                </div>
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6f8c30] hover:underline"
                >
                  Search all clinics near me on Google Maps
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        )}

        {/* SUBSCRIPTION */}
        {tab === 'subscription' && (
          <div className="space-y-8">
            <div>
              <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                {t.member.subTitle}
              </h1>
              <p className="text-sm text-[#585d4f] mt-1">
                Manage your active plan, billing cycle, and included features.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-[#22251d]/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#6f8c30] font-medium">Current plan</p>
                <h2 className="font-display text-2xl font-semibold text-[#22251d] capitalize mt-0.5">
                  {profile.planId === 'free' ? 'Free browsing' : `${profile.planId} plan`}
                </h2>
                <p className="text-xs text-[#585d4f] mt-1">
                  Status: {profile.subscriptionStatus} · Cycle: {profile.billingCycle}
                </p>
              </div>
              {hasActiveSubscription && (
                <button
                  type="button"
                  onClick={async () => {
                    await cancelMemberSubscription(profile);
                    await refreshProfile();
                    await loadData();
                    showToast('Subscription cancelled. You keep free browsing and animal profiles.');
                  }}
                  className="px-4 py-2 rounded-full border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50"
                >
                  Cancel subscription
                </button>
              )}
            </div>

            {/* What's unlocked right now checklist */}
            <div className="bg-[#dfe5cf] rounded-2xl p-6">
              <h3 className="font-display text-base font-semibold text-[#22251d] mb-3">
                Included in your current access
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs text-[#2c341f]">
                {[
                  { label: 'AI First-Step Vet Assistant', ok: true },
                  { label: `Up to ${limits.maxAnimals} animal profiles & QR cards`, ok: true },
                  { label: '1-tap vaccine schedules & care library', ok: true },
                  { label: 'Emergency symptom checker & clinic map', ok: true },
                  { label: 'Licensed human vet chat & photo checks', ok: limits.consults },
                  { label: 'Video consultations', ok: limits.video },
                  { label: 'FREE on-site farm visit bookings', ok: limits.farmVisits },
                ].map((perk) => (
                  <div key={perk.label} className="flex items-center gap-2">
                    <Check
                      className={`w-3.5 h-3.5 shrink-0 ${
                        perk.ok ? 'text-[#4c6120]' : 'text-[#8c9180]'
                      }`}
                    />
                    <span className={perk.ok ? 'font-medium' : 'text-[#6a705f] line-through'}>
                      {perk.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {(['basic', 'standard', 'family', 'farm'] as PaidPlanId[]).map((plan) => {
                const p = formatPrice(plan, profile.currency || currency, 'monthly');
                const active = profile.planId === plan && hasActiveSubscription;
                return (
                  <div
                    key={plan}
                    className={`bg-white rounded-2xl border p-5 flex flex-col justify-between ${
                      active ? 'border-[#6f8c30] border-2' : 'border-[#22251d]/10'
                    }`}
                  >
                    <div>
                      <p className="font-display text-lg font-semibold capitalize text-[#22251d]">
                        {plan}
                      </p>
                      <p className="font-display text-2xl font-semibold text-[#6f8c30] tabular-nums mt-1">
                        {p.display}
                        <span className="text-xs font-normal text-[#585d4f]">/mo</span>
                      </p>
                      <p className="text-xs text-[#585d4f] mt-2">Cancel any time.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onChoosePlan(plan)}
                      className={`mt-5 w-full py-2 rounded-full text-xs font-medium ${
                        active
                          ? 'bg-[#dfe5cf] text-[#22251d]'
                          : 'bg-[#22251d] text-white hover:bg-[#3a4032]'
                      }`}
                    >
                      {active ? 'Current plan' : 'Choose plan'}
                    </button>
                  </div>
                );
              })}
            </div>

            {subEvents.length > 0 && (
              <div className="bg-white rounded-2xl border border-[#22251d]/10 overflow-hidden">
                <p className="px-5 py-4 text-sm font-semibold border-b border-[#22251d]/8">
                  Billing & plan activity
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-[#f4f3ec] text-[#585d4f] text-left">
                      <tr>
                        <th className="px-5 py-3 font-medium">Event</th>
                        <th className="px-5 py-3 font-medium">Plan</th>
                        <th className="px-5 py-3 font-medium">Cycle</th>
                        <th className="px-5 py-3 font-medium">Method</th>
                        <th className="px-5 py-3 font-medium text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#22251d]/8">
                      {subEvents.map((ev) => (
                        <tr key={ev.id}>
                          <td className="px-5 py-3 capitalize">{ev.eventType.replace('_', ' ')}</td>
                          <td className="px-5 py-3 capitalize font-medium">{ev.planId}</td>
                          <td className="px-5 py-3 capitalize">{ev.billingCycle}</td>
                          <td className="px-5 py-3 text-[#585d4f]">{ev.paymentMethodLabel}</td>
                          <td className="px-5 py-3 text-right font-mono tabular-nums">
                            {ev.currency} {ev.amount.toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ACCOUNT & PRIVACY */}
        {tab === 'account' && (
          <div className="space-y-8 max-w-2xl">
            <div>
              <h1 className="font-display text-3xl font-semibold text-[#22251d]">
                {t.member.accountTitle}
              </h1>
              <p className="text-sm text-[#585d4f] mt-1">
                Update your profile details or deactivate your account.
              </p>
            </div>

            <form
              onSubmit={handleSaveProfile}
              className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1">Full name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1">
                    I use Zenvora as
                  </label>
                  <select
                    value={editUserType}
                    onChange={(e) => setEditUserType(e.target.value as UserType)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  >
                    <option value="pet_owner">Pet owner</option>
                    <option value="farmer">Livestock farmer</option>
                    <option value="both">Both pets & livestock</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1">
                    Preferred currency
                  </label>
                  <select
                    value={editCurrency}
                    onChange={(e) => setEditCurrency(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium"
              >
                {savingProfile ? t.common.saving : t.common.save}
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-red-200 p-6">
              <div className="flex items-start gap-3 mb-4">
                <ShieldAlert className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#22251d]">
                    {t.member.deleteAccountTitle}
                  </h2>
                  <p className="text-xs text-[#585d4f] leading-relaxed mt-1">
                    Deleting your account cancels any active plan, signs you out immediately, and
                    records the deletion in the Zenvora admin audit log. You can reactivate later if
                    you change your mind.
                  </p>
                </div>
              </div>

              {!showDeleteConfirm ? (
                <button
                  type="button"
                  onClick={() => setShowDeleteConfirm(true)}
                  className="px-4 py-2 rounded-full border border-red-200 text-red-700 text-xs font-medium hover:bg-red-50"
                >
                  {t.member.deleteAccountTitle}
                </button>
              ) : (
                <div className="space-y-3 pt-3 border-t border-red-100">
                  <input
                    type="text"
                    value={deleteReason}
                    onChange={(e) => setDeleteReason(e.target.value)}
                    placeholder="Optional reason for leaving..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm"
                  />
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={deleting}
                      onClick={handleConfirmDelete}
                      className="px-5 py-2 rounded-full bg-red-700 text-white text-xs font-medium hover:bg-red-800 disabled:opacity-60"
                    >
                      {deleting ? 'Deleting...' : 'Confirm delete account'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowDeleteConfirm(false)}
                      className="px-4 py-2 rounded-full border border-[#22251d]/15 text-xs font-medium"
                    >
                      {t.common.cancel}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Floating AI First-Step Assistant on non-AI tabs */}
      {tab !== 'ai' && (
        <AiVetChat
          language={language}
          animals={animals}
          mode="floating"
          onEscalateToHuman={handleEscalateFromAi}
          onOpenEmergency={() => setTab('emergency')}
        />
      )}

      {/* Printable Modals */}
      <AnimalHealthCardModal
        animal={healthCardAnimal}
        ownerName={profile.displayName}
        logs={healthCardAnimal ? healthLogs.filter((l) => l.animalId === healthCardAnimal.id) : []}
        onClose={() => setHealthCardAnimal(null)}
      />
      <PrescriptionModal consultation={rxConsult} onClose={() => setRxConsult(null)} />
    </div>
  );
};

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Image as ImageIcon,
  LogOut,
  RefreshCw,
  Star,
  Stethoscope,
} from 'lucide-react';
import {
  fetchConsultationPhoto,
  fetchVetQueueConsultations,
  vetRespondConsultation,
} from '../lib/firestoreService';
import { PORTAL_COPY } from '../lib/portalI18n';
import type { Consultation, Language } from '../lib/types';
import { useAuth } from './AuthProvider';
import { LanguageSelect } from './LanguageSelect';

interface VetDashboardProps {
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  onBackHome: () => void;
  onOpenPortal: () => void;
  onOpenAdmin: () => void;
}

interface RxDraft {
  vetReply: string;
  rxMedicine: string;
  rxDosage: string;
  rxFrequency: string;
  rxDurationDays: string;
  rxInstructions: string;
}

export const VetDashboard: React.FC<VetDashboardProps> = ({
  language,
  onToggleLanguage,
  onBackHome,
  onOpenPortal,
  onOpenAdmin,
}) => {
  const { profile, vetProfile, isVet, isAdmin, logout } = useAuth();
  const t = PORTAL_COPY[language];
  const [filter, setFilter] = useState<'open' | 'replied' | 'closed'>('open');
  const [items, setItems] = useState<Consultation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drafts, setDrafts] = useState<Record<string, RxDraft>>({});
  const [photos, setPhotos] = useState<Record<string, string | null>>({});
  const [loadingPhotoId, setLoadingPhotoId] = useState('');
  const [busyId, setBusyId] = useState('');
  const [toast, setToast] = useState('');

  const loadQueue = useCallback(async () => {
    if (!isVet) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchVetQueueConsultations();
      setItems(data);
    } catch {
      setError('Could not load consultation queue. Verify vet access is active.');
    } finally {
      setLoading(false);
    }
  }, [isVet]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const metrics = useMemo(() => {
    const openItems = items.filter((c) => c.status === 'open');
    const urgent = openItems.filter((c) => c.urgency !== 'routine').length;
    const replied = items.filter((c) => c.status === 'replied').length;
    const rated = items.filter((c) => c.rating > 0);
    const avgRating =
      rated.length > 0
        ? (rated.reduce((sum, c) => sum + c.rating, 0) / rated.length).toFixed(1)
        : '—';
    return { urgent, open: openItems.length, replied, avgRating };
  }, [items]);

  const visibleItems = useMemo(
    () => items.filter((c) => c.status === filter),
    [items, filter]
  );

  const getDraft = (c: Consultation): RxDraft =>
    drafts[c.id] || {
      vetReply: c.vetReply,
      rxMedicine: c.rxMedicine,
      rxDosage: c.rxDosage,
      rxFrequency: c.rxFrequency,
      rxDurationDays: c.rxDurationDays,
      rxInstructions: c.rxInstructions,
    };

  const updateDraft = (id: string, c: Consultation, patch: Partial<RxDraft>) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...getDraft(c), ...patch },
    }));
  };

  const handleLoadPhoto = async (consultId: string) => {
    if (photos[consultId]) return;
    setLoadingPhotoId(consultId);
    try {
      const dataUrl = await fetchConsultationPhoto(consultId);
      setPhotos((prev) => ({ ...prev, [consultId]: dataUrl }));
    } finally {
      setLoadingPhotoId('');
    }
  };

  const handleSubmitResponse = async (c: Consultation, status: 'replied' | 'closed') => {
    const d = getDraft(c);
    setBusyId(c.id);
    try {
      await vetRespondConsultation(c.id, {
        vetReply: d.vetReply,
        status,
        vetName: vetProfile?.displayName || profile?.displayName || 'Zenvora Veterinarian',
        vetLicense: vetProfile?.licenseNumber || 'PVMC-VERIFIED',
        rxMedicine: d.rxMedicine,
        rxDosage: d.rxDosage,
        rxFrequency: d.rxFrequency,
        rxDurationDays: d.rxDurationDays,
        rxInstructions: d.rxInstructions,
      });
      await loadQueue();
      setToast(
        status === 'closed'
          ? 'Case marked closed.'
          : 'Reply and digital prescription sent to member.'
      );
      setTimeout(() => setToast(''), 3000);
    } finally {
      setBusyId('');
    }
  };

  if (!isVet) {
    return (
      <div className="min-h-screen bg-[#f4f3ec] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#22251d]/10 p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#22251d] mb-2">
            Veterinarian access required
          </h1>
          <p className="text-sm text-[#585d4f] mb-6">
            Ask your Zenvora administrator to approve your account in Admin Console → Vet doctors.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="px-6 py-2.5 rounded-full bg-[#6f8c30] text-white text-sm font-medium"
          >
            {t.common.site}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f3ec] text-[#22251d] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#344028] text-[#eef0e7] p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="font-display text-xl font-semibold text-white">{t.vet.brand}</span>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1 text-xs text-[#c7ceb8] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.common.site}
            </button>
          </div>

          <div className="pb-5 mb-5 border-b border-white/10">
            <p className="text-sm font-semibold text-white truncate">
              {vetProfile?.displayName || profile?.displayName}
            </p>
            <p className="text-xs font-mono text-[#c0c8ae] truncate mt-0.5">
              {vetProfile?.licenseNumber || 'PVMC-ADMIN'}
            </p>
            <p className="text-xs text-[#b5be9e] mt-1">
              {vetProfile?.specialty || 'General Veterinary Care'}
            </p>
          </div>

          <div className="mb-5">
            <LanguageSelect value={language} onChange={onToggleLanguage} variant="dark" />
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
            {(
              [
                { id: 'open', label: t.vet.tabs.queue, icon: <Stethoscope className="w-4 h-4" /> },
                { id: 'replied', label: t.vet.tabs.replied, icon: <ClipboardList className="w-4 h-4" /> },
                { id: 'closed', label: t.vet.tabs.closed, icon: <CheckCircle2 className="w-4 h-4" /> },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                  filter === item.id
                    ? 'bg-[#6f8c30] text-white'
                    : 'text-[#d2d8c5] hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.icon}
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-4 mt-4 border-t border-white/10 flex flex-wrap lg:flex-col gap-2">
          <button
            type="button"
            onClick={onOpenPortal}
            className="flex-1 lg:flex-none lg:w-full py-2 px-3 rounded-xl bg-white/10 text-white text-xs font-medium hover:bg-white/20 whitespace-nowrap"
          >
            {t.common.openMemberPortal}
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="flex-1 lg:flex-none lg:w-full py-2 px-3 rounded-xl bg-white/10 text-white text-xs font-medium hover:bg-white/20 whitespace-nowrap"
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
            className="flex-1 lg:flex-none lg:w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-white/15 text-xs text-[#d2d8c5] hover:bg-white/10 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.common.signOut}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 max-w-5xl w-full mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#6f8c30] mb-1">{t.vet.kicker}</p>
            <h1 className="font-display text-3xl font-semibold text-[#22251d]">
              {t.vet.tabs[filter === 'open' ? 'queue' : filter]}
            </h1>
          </div>
          <button
            type="button"
            onClick={loadQueue}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#22251d]/10 text-xs font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {t.common.refresh}
          </button>
        </div>

        {toast && (
          <div className="mb-5 rounded-xl bg-[#dfe5cf] border border-[#6f8c30]/30 px-4 py-3 text-xs font-medium text-[#2c341f]">
            {toast}
          </div>
        )}

        {error && (
          <div className="mb-5 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
            <p className="text-xs text-[#585d4f]">{t.vet.stats.urgent}</p>
            <p className="font-display text-3xl font-semibold text-[#9e3a2d] tabular-nums mt-1">
              {metrics.urgent}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
            <p className="text-xs text-[#585d4f]">{t.vet.stats.open}</p>
            <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1">
              {metrics.open}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
            <p className="text-xs text-[#585d4f]">{t.vet.stats.replied}</p>
            <p className="font-display text-3xl font-semibold text-[#6f8c30] tabular-nums mt-1">
              {metrics.replied}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
            <p className="text-xs text-[#585d4f]">{t.vet.stats.avgRating}</p>
            <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1 inline-flex items-center gap-1.5">
              {metrics.avgRating}
              {metrics.avgRating !== '—' && <Star className="w-5 h-5 text-amber-500 fill-amber-500" />}
            </p>
          </div>
        </div>

        {visibleItems.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#22251d]/10 p-10 text-center text-sm text-[#585d4f]">
            No consultations in this queue.
          </div>
        ) : (
          <div className="space-y-5">
            {visibleItems.map((c) => {
              const draft = getDraft(c);
              const photoUrl = photos[c.id];
              return (
                <div
                  key={c.id}
                  className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[#22251d]">{c.ownerName}</span>
                      <span className="text-[#585d4f]">
                        · {c.animalName} ({c.species}) · {c.channel.replace('_', ' ')} ·{' '}
                        {c.language.toUpperCase()}
                      </span>
                    </div>
                    <span
                      className={`font-semibold uppercase tracking-wide ${
                        c.urgency === 'emergency'
                          ? 'text-[#9e3a2d]'
                          : c.urgency === 'urgent'
                            ? 'text-amber-700'
                            : 'text-[#6f8c30]'
                      }`}
                    >
                      {c.urgency}
                    </span>
                  </div>

                  <p className="text-sm text-[#2c3026] bg-[#f4f3ec] rounded-xl p-4 leading-relaxed">
                    {c.symptoms}
                  </p>

                  {c.hasPhoto && (
                    <div>
                      {photoUrl ? (
                        <img
                          src={photoUrl}
                          alt={`Symptom photo for ${c.animalName}`}
                          className="max-h-60 rounded-xl border border-[#22251d]/10 object-cover"
                        />
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleLoadPhoto(c.id)}
                          disabled={loadingPhotoId === c.id}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#dfe5cf] text-[#22251d] text-xs font-medium"
                        >
                          <ImageIcon className="w-3.5 h-3.5" />
                          {loadingPhotoId === c.id ? 'Loading...' : t.vet.viewPhoto}
                        </button>
                      )}
                    </div>
                  )}

                  {c.rating > 0 && (
                    <div className="flex items-center gap-2 text-xs text-[#4f5544] bg-[#f9f8f3] rounded-xl px-4 py-2.5">
                      <span className="inline-flex items-center gap-0.5 text-amber-600 font-semibold">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        {c.rating}/5
                      </span>
                      {c.ratingComment && <span>· “{c.ratingComment}”</span>}
                    </div>
                  )}

                  <textarea
                    rows={3}
                    value={draft.vetReply}
                    onChange={(e) => updateDraft(c.id, c, { vetReply: e.target.value })}
                    placeholder="Write clear advice, triage guidance, or home care instructions..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22251d]/15 text-sm resize-none"
                  />

                  <div className="bg-[#f9f8f3] rounded-xl p-4 space-y-3 border border-[#22251d]/8">
                    <p className="text-xs font-semibold text-[#6f8c30]">{t.vet.rxSectionTitle}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      <input
                        type="text"
                        value={draft.rxMedicine}
                        onChange={(e) => updateDraft(c.id, c, { rxMedicine: e.target.value })}
                        placeholder="Medicine / drop name"
                        className="px-3 py-2 rounded-lg bg-white border border-[#22251d]/12 text-xs"
                      />
                      <input
                        type="text"
                        value={draft.rxDosage}
                        onChange={(e) => updateDraft(c.id, c, { rxDosage: e.target.value })}
                        placeholder="Dosage (e.g. 2 drops / 5ml)"
                        className="px-3 py-2 rounded-lg bg-white border border-[#22251d]/12 text-xs"
                      />
                      <input
                        type="text"
                        value={draft.rxFrequency}
                        onChange={(e) => updateDraft(c.id, c, { rxFrequency: e.target.value })}
                        placeholder="Frequency (e.g. 2x daily)"
                        className="px-3 py-2 rounded-lg bg-white border border-[#22251d]/12 text-xs"
                      />
                      <input
                        type="text"
                        value={draft.rxDurationDays}
                        onChange={(e) => updateDraft(c.id, c, { rxDurationDays: e.target.value })}
                        placeholder="Duration (e.g. 5 days)"
                        className="px-3 py-2 rounded-lg bg-white border border-[#22251d]/12 text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      value={draft.rxInstructions}
                      onChange={(e) => updateDraft(c.id, c, { rxInstructions: e.target.value })}
                      placeholder="Administration notes, diet advice, or clinic referral instructions"
                      className="w-full px-3 py-2 rounded-lg bg-white border border-[#22251d]/12 text-xs"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleSubmitResponse(c, 'replied')}
                      className="px-5 py-2 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325] disabled:opacity-60"
                    >
                      {t.vet.replyBtn}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === c.id}
                      onClick={() => handleSubmitResponse(c, 'closed')}
                      className="px-5 py-2 rounded-full border border-[#22251d]/15 text-xs font-medium text-[#22251d]"
                    >
                      {t.vet.closeCaseBtn}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

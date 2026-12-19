import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CreditCard,
  Download,
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  MessageSquareText,
  RefreshCw,
  Search,
  Stethoscope,
  UserMinus,
  Users,
  Wallet,
} from 'lucide-react';
import { APPROX_USD_RATE } from '../lib/data';
import {
  adminReplyConsultation,
  adminToggleUserStatus,
  adminToggleVetStatus,
  adminUpdateInquiryStatus,
  adminUpsertVet,
  fetchAdminDashboardData,
  fetchPaymentSettings,
  savePaymentSettings,
} from '../lib/firestoreService';
import { downloadCsv } from '../lib/imageUtils';
import { PORTAL_COPY } from '../lib/portalI18n';
import type {
  Consultation,
  ContactInquiry,
  DeletedAccountRecord,
  InquiryStatus,
  Language,
  PaymentSettings,
  SubscriptionEvent,
  UserProfile,
  VetProfile,
} from '../lib/types';
import { useAuth } from './AuthProvider';
import { LanguageSelect } from './LanguageSelect';

type AdminTab =
  | 'overview'
  | 'members'
  | 'vets'
  | 'deleted'
  | 'subscriptions'
  | 'payments'
  | 'consultations'
  | 'inquiries';

interface AdminDashboardProps {
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  onBackHome: () => void;
  onOpenPortal: () => void;
  onOpenVet: () => void;
  onPaymentSettingsUpdated?: (settings: PaymentSettings) => void;
}

function fmtDate(val: unknown): string {
  if (!val) return '—';
  if (typeof val === 'string') {
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
  }
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    return (val as { toDate: () => Date }).toDate().toLocaleDateString();
  }
  return '—';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  language,
  onToggleLanguage,
  onBackHome,
  onOpenPortal,
  onOpenVet,
  onPaymentSettingsUpdated,
}) => {
  const { profile, isAdmin, logout } = useAuth();
  const t = PORTAL_COPY[language];
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [vets, setVets] = useState<VetProfile[]>([]);
  const [deletedAccounts, setDeletedAccounts] = useState<DeletedAccountRecord[]>([]);
  const [subscriptions, setSubscriptions] = useState<SubscriptionEvent[]>([]);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [inquiries, setInquiries] = useState<ContactInquiry[]>([]);

  const [memberSearch, setMemberSearch] = useState('');
  const [memberFilter, setMemberFilter] = useState<'all' | 'active' | 'subscribed' | 'deleted'>(
    'all'
  );
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState('');

  // Approve Vet form
  const [selectedVetUid, setSelectedVetUid] = useState('');
  const [vetLicense, setVetLicense] = useState('');
  const [vetSpecialty, setVetSpecialty] = useState('Small Animals & Livestock');
  const [vetLanguages, setVetLanguages] = useState('Urdu & English');
  const [savingVet, setSavingVet] = useState(false);

  // Whop payment links form
  const [whopBasicUrl, setWhopBasicUrl] = useState('');
  const [whopStandardUrl, setWhopStandardUrl] = useState('');
  const [whopFamilyUrl, setWhopFamilyUrl] = useState('');
  const [whopFarmUrl, setWhopFarmUrl] = useState('');
  const [whopStoreUrl, setWhopStoreUrl] = useState('');
  const [savingPayments, setSavingPayments] = useState(false);
  const [paymentToast, setPaymentToast] = useState('');

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError('');
    try {
      const [data, paySettings] = await Promise.all([
        fetchAdminDashboardData(),
        fetchPaymentSettings(),
      ]);
      setUsers(data.users);
      setVets(data.vets);
      setDeletedAccounts(data.deletedAccounts);
      setSubscriptions(data.subscriptions);
      setConsultations(data.consultations);
      setInquiries(data.inquiries);
      setWhopBasicUrl(paySettings.whopBasicUrl || '');
      setWhopStandardUrl(paySettings.whopStandardUrl || '');
      setWhopFamilyUrl(paySettings.whopFamilyUrl || '');
      setWhopFarmUrl(paySettings.whopFarmUrl || '');
      setWhopStoreUrl(paySettings.whopStoreUrl || '');
    } catch {
      setError('Could not load admin dashboard records. Confirm you are signed in as admin.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const metrics = useMemo(() => {
    const activeMembers = users.filter((u) => u.status === 'active').length;
    const deletedMembers = users.filter((u) => u.status === 'deleted').length;
    const subscribedMembers = users.filter(
      (u) =>
        u.status === 'active' &&
        u.planId !== 'free' &&
        (u.subscriptionStatus === 'trialing' || u.subscriptionStatus === 'active')
    ).length;
    const openConsults = consultations.filter((c) => c.status === 'open').length;
    const newInquiries = inquiries.filter((i) => i.status === 'new').length;

    const purchaseEvents = subscriptions.filter((s) => s.eventType !== 'cancelled');
    const revenueByCurrency: Record<string, number> = {};
    const salesCountByPlan: Record<string, number> = {};
    let totalApproxUsd = 0;

    purchaseEvents.forEach((s) => {
      const cur = s.currency || 'PKR';
      revenueByCurrency[cur] = (revenueByCurrency[cur] || 0) + (Number(s.amount) || 0);
      totalApproxUsd += (Number(s.amount) || 0) * (APPROX_USD_RATE[cur] || 0);
      salesCountByPlan[s.planId] = (salesCountByPlan[s.planId] || 0) + 1;
    });

    const sortedPlans = Object.entries(salesCountByPlan).sort((a, b) => b[1] - a[1]);
    const bestSellerPlan = sortedPlans.length > 0 ? sortedPlans[0][0] : '—';
    const bestSellerCount = sortedPlans.length > 0 ? sortedPlans[0][1] : 0;
    const bestSellerPct =
      purchaseEvents.length > 0 ? Math.round((bestSellerCount / purchaseEvents.length) * 100) : 0;

    return {
      totalRegistered: users.length,
      activeMembers,
      deletedMembers,
      subscribedMembers,
      openConsults,
      newInquiries,
      activeVets: vets.filter((v) => v.status === 'active').length,
      totalPurchases: purchaseEvents.length,
      totalApproxUsd: Math.round(totalApproxUsd),
      revenueByCurrency,
      bestSellerPlan,
      bestSellerCount,
      bestSellerPct,
    };
  }, [users, vets, consultations, inquiries, subscriptions]);

  const planBreakdown = useMemo(() => {
    const counts: Record<string, number> = { free: 0, basic: 0, standard: 0, family: 0, farm: 0 };
    users.forEach((u) => {
      counts[u.planId] = (counts[u.planId] || 0) + 1;
    });
    const maxVal = Math.max(1, ...Object.values(counts));
    return Object.entries(counts).map(([plan, count]) => ({
      plan,
      count,
      pct: Math.round((count / maxVal) * 100),
    }));
  }, [users]);

  const handleSavePayments = async (e: React.FormEvent) => {
    e.preventDefault();
    const urls = [whopBasicUrl, whopStandardUrl, whopFamilyUrl, whopFarmUrl, whopStoreUrl];
    const invalid = urls.find((u) => u.trim() !== '' && !u.trim().startsWith('https://'));
    if (invalid) {
      setError('Every Whop URL must start with https:// (or leave blank).');
      return;
    }
    setSavingPayments(true);
    setError('');
    setPaymentToast('');
    try {
      const payload = {
        whopBasicUrl: whopBasicUrl.trim(),
        whopStandardUrl: whopStandardUrl.trim(),
        whopFamilyUrl: whopFamilyUrl.trim(),
        whopFarmUrl: whopFarmUrl.trim(),
        whopStoreUrl: whopStoreUrl.trim(),
      };
      await savePaymentSettings(payload);
      onPaymentSettingsUpdated?.(payload);
      setPaymentToast('Whop checkout links saved. Live checkout is now updated for all visitors.');
      setTimeout(() => setPaymentToast(''), 4000);
    } catch {
      setError('Could not save Whop settings. Make sure you are signed in as admin.');
    } finally {
      setSavingPayments(false);
    }
  };

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (memberFilter === 'active' && u.status !== 'active') return false;
      if (memberFilter === 'deleted' && u.status !== 'deleted') return false;
      if (
        memberFilter === 'subscribed' &&
        !(
          u.planId !== 'free' &&
          (u.subscriptionStatus === 'trialing' || u.subscriptionStatus === 'active')
        )
      ) {
        return false;
      }
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.planId.toLowerCase().includes(q)
      );
    });
  }, [users, memberSearch, memberFilter]);

  const handleApproveVet = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetUser = users.find((u) => u.uid === selectedVetUid);
    if (!targetUser || !vetLicense.trim()) return;
    setSavingVet(true);
    try {
      await adminUpsertVet({
        uid: targetUser.uid,
        displayName: targetUser.displayName,
        email: targetUser.email,
        licenseNumber: vetLicense.trim(),
        specialty: vetSpecialty.trim() || 'General Veterinary Care',
        languages: vetLanguages.trim() || 'Urdu & English',
        status: 'active',
      });
      setSelectedVetUid('');
      setVetLicense('');
      await loadAll();
    } finally {
      setSavingVet(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#f4f3ec] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-[#22251d]/10 p-8 text-center">
          <h1 className="font-display text-2xl font-semibold text-[#22251d] mb-2">
            Admin access restricted
          </h1>
          <p className="text-sm text-[#585d4f] mb-6">
            This dashboard is reserved for authorized Zenvora administrators only.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="px-6 py-2.5 rounded-full bg-[#6f8c30] text-white text-sm font-medium"
          >
            Return to website
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: t.admin.tabs.overview, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'members', label: t.admin.tabs.members, icon: <Users className="w-4 h-4" /> },
    { id: 'vets', label: t.admin.tabs.vets, icon: <Stethoscope className="w-4 h-4" /> },
    { id: 'deleted', label: t.admin.tabs.deleted, icon: <UserMinus className="w-4 h-4" /> },
    { id: 'subscriptions', label: t.admin.tabs.subscriptions, icon: <CreditCard className="w-4 h-4" /> },
    { id: 'payments', label: t.admin.tabs.payments, icon: <Wallet className="w-4 h-4" /> },
    { id: 'consultations', label: t.admin.tabs.consultations, icon: <MessageSquareText className="w-4 h-4" /> },
    { id: 'inquiries', label: t.admin.tabs.inquiries, icon: <Inbox className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#f4f3ec] text-[#22251d] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-[#23271d] text-[#e9e8e0] p-5 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between mb-6">
            <span className="font-display text-xl font-semibold text-white">{t.admin.brand}</span>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1 text-xs text-[#b9bda9] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {t.common.site}
            </button>
          </div>

          <div className="pb-4 mb-4 border-b border-white/10">
            <p className="text-xs text-[#a3a895]">Admin</p>
            <p className="text-xs font-medium text-white truncate mt-0.5">{profile?.email}</p>
          </div>

          <div className="mb-4">
            <LanguageSelect value={language} onChange={onToggleLanguage} variant="dark" />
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
                      ? 'bg-[#6f8c30] text-white'
                      : 'text-[#c9cdb9] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 mt-4 border-t border-white/10 flex flex-wrap lg:flex-col gap-2">
          <button
            type="button"
            onClick={onOpenVet}
            className="flex-1 lg:flex-none lg:w-full py-2 px-3 rounded-xl bg-[#344028] text-white text-xs font-medium hover:bg-[#445435] whitespace-nowrap"
          >
            {t.common.openVetPanel}
          </button>
          <button
            type="button"
            onClick={onOpenPortal}
            className="flex-1 lg:flex-none lg:w-full py-2 px-3 rounded-xl bg-white/10 text-white text-xs font-medium hover:bg-white/20 whitespace-nowrap"
          >
            {t.common.openMemberPortal}
          </button>
          <button
            type="button"
            onClick={async () => {
              await logout();
              onBackHome();
            }}
            className="flex-1 lg:flex-none lg:w-full inline-flex items-center justify-center gap-2 py-2 px-3 rounded-xl border border-white/15 text-xs text-[#c9cdb9] hover:bg-white/10 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.common.signOut}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 lg:p-10 max-w-6xl w-full mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#6f8c30] mb-1">{t.admin.kicker}</p>
            <h1 className="font-display text-3xl font-semibold text-[#22251d]">
              {t.admin.tabs[tab]}
            </h1>
          </div>
          <button
            type="button"
            onClick={loadAll}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#22251d]/10 text-xs font-medium text-[#22251d] hover:bg-[#eceae1]"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            {t.common.refresh}
          </button>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-800">
            {error}
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">Accounts opened</p>
                <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1">
                  {metrics.totalRegistered}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">Active accounts</p>
                <p className="font-display text-3xl font-semibold text-[#6f8c30] tabular-nums mt-1">
                  {metrics.activeMembers}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">Deleted accounts</p>
                <p className="font-display text-3xl font-semibold text-[#9e3a2d] tabular-nums mt-1">
                  {metrics.deletedMembers}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">Plan purchases</p>
                <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1">
                  {metrics.totalPurchases}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">Approved vets</p>
                <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1">
                  {metrics.activeVets}
                </p>
              </div>
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5">
                <p className="text-xs text-[#585d4f]">Open vet / Leads</p>
                <p className="font-display text-3xl font-semibold text-[#22251d] tabular-nums mt-1">
                  {metrics.openConsults}/{metrics.newInquiries}
                </p>
              </div>
            </div>

            {/* Revenue & Best-Seller Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-[#23271d] text-white rounded-2xl p-6 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-[#b9bda9] mb-1">Estimated sales volume (all active currencies)</p>
                  <p className="font-display text-4xl font-semibold tabular-nums">
                    ${metrics.totalApproxUsd.toLocaleString()}{' '}
                    <span className="text-sm font-normal text-[#b9bda9]">approx USD</span>
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-xs text-[#dfe5cf] pt-3 border-t border-white/10">
                  {Object.keys(metrics.revenueByCurrency).length === 0 ? (
                    <span className="text-[#a3a895]">
                      No subscription orders recorded yet. Sales appear automatically after checkout.
                    </span>
                  ) : (
                    Object.entries(metrics.revenueByCurrency).map(([cur, amt]) => (
                      <span key={cur} className="font-mono tabular-nums">
                        {cur} {amt.toLocaleString()}
                      </span>
                    ))
                  )}
                </div>
              </div>

              <div className="bg-[#dfe5cf] text-[#22251d] rounded-2xl p-6 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#4c6120] mb-1">Best-selling service / plan</p>
                  <p className="font-display text-3xl font-semibold capitalize">
                    {metrics.bestSellerPlan === '—' ? 'No sales yet' : `${metrics.bestSellerPlan} plan`}
                  </p>
                  <p className="text-xs text-[#4a523c] mt-2 tabular-nums">
                    {metrics.bestSellerCount > 0
                      ? `${metrics.bestSellerCount} orders (${metrics.bestSellerPct}% of all plan purchases)`
                      : 'Once members subscribe to a plan, the top service is highlighted here.'}
                  </p>
                </div>
                <Award className="w-8 h-8 text-[#6f8c30] shrink-0" />
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-6">
                <h2 className="font-display text-lg font-semibold mb-5">Members by plan</h2>
                <div className="space-y-3.5">
                  {planBreakdown.map((item) => (
                    <div key={item.plan}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="capitalize font-medium text-[#22251d]">{item.plan}</span>
                        <span className="font-mono tabular-nums text-[#585d4f]">{item.count}</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#eceae1] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#6f8c30]"
                          style={{ width: `${item.pct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-6">
                <h2 className="font-display text-lg font-semibold mb-4">Recent account events</h2>
                {deletedAccounts.length === 0 && subscriptions.length === 0 ? (
                  <p className="text-sm text-[#585d4f]">
                    New plan purchases and account deletions will appear here automatically.
                  </p>
                ) : (
                  <ul className="space-y-3 text-xs">
                    {subscriptions.slice(0, 4).map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between pb-2.5 border-b border-[#22251d]/8"
                      >
                        <span>
                          <strong>{s.memberName}</strong> · {s.eventType.replace('_', ' ')} (
                          {s.planId})
                        </span>
                        <span className="font-mono tabular-nums text-[#6f8c30]">
                          {s.currency} {s.amount.toLocaleString()}
                        </span>
                      </li>
                    ))}
                    {deletedAccounts.slice(0, 3).map((d) => (
                      <li
                        key={d.id}
                        className="flex items-center justify-between pb-2.5 border-b border-[#22251d]/8 last:border-b-0"
                      >
                        <span>
                          <strong className="text-[#9e3a2d]">{d.displayName}</strong> deleted
                          account
                        </span>
                        <span className="font-mono tabular-nums text-[#585d4f]">
                          {fmtDate(d.deletedAt)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MEMBERS */}
        {tab === 'members' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px] max-w-sm">
                <Search className="w-4 h-4 text-[#585d4f] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search name, email, or plan..."
                  className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-[#22251d]/10 text-xs"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1 p-1 bg-[#e5e3d9] rounded-full">
                  {(['all', 'active', 'subscribed', 'deleted'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setMemberFilter(f)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-medium capitalize ${
                        memberFilter === f ? 'bg-white text-[#22251d]' : 'text-[#585d4f]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      'zenvora-members.csv',
                      ['Name', 'Email', 'Role', 'Plan', 'SubStatus', 'Status', 'Joined'],
                      filteredMembers.map((u) => [
                        u.displayName,
                        u.email,
                        u.userType,
                        u.planId,
                        u.subscriptionStatus,
                        u.status,
                        fmtDate(u.createdAt),
                      ])
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[#22251d]/10 text-xs font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  CSV
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#22251d]/10 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#eceae1] text-[#585d4f] text-left">
                    <tr>
                      <th className="px-5 py-3 font-medium">Member</th>
                      <th className="px-5 py-3 font-medium">Role</th>
                      <th className="px-5 py-3 font-medium">Plan</th>
                      <th className="px-5 py-3 font-medium">Status</th>
                      <th className="px-5 py-3 font-medium">Opened on</th>
                      <th className="px-5 py-3 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#22251d]/8">
                    {filteredMembers.map((u) => (
                      <tr key={u.uid} className="hover:bg-[#f9f8f3]">
                        <td className="px-5 py-3">
                          <p className="font-medium text-[#22251d]">{u.displayName}</p>
                          <p className="text-[#585d4f]">{u.email}</p>
                        </td>
                        <td className="px-5 py-3 capitalize">{u.userType.replace('_', ' ')}</td>
                        <td className="px-5 py-3 capitalize font-medium">
                          {u.planId} ({u.subscriptionStatus})
                        </td>
                        <td className="px-5 py-3 capitalize font-medium">
                          <span
                            className={u.status === 'deleted' ? 'text-[#9e3a2d]' : 'text-[#6f8c30]'}
                          >
                            {u.status}
                          </span>
                        </td>
                        <td className="px-5 py-3 font-mono tabular-nums text-[#585d4f]">
                          {fmtDate(u.createdAt)}
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            type="button"
                            disabled={busyId === u.uid}
                            onClick={async () => {
                              setBusyId(u.uid);
                              try {
                                await adminToggleUserStatus(
                                  u.uid,
                                  u.status === 'active' ? 'deleted' : 'active'
                                );
                                await loadAll();
                              } finally {
                                setBusyId('');
                              }
                            }}
                            className="text-xs font-medium text-[#6f8c30] hover:underline"
                          >
                            {u.status === 'active' ? 'Mark deleted' : 'Restore'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {filteredMembers.length === 0 && (
                <p className="p-8 text-center text-sm text-[#585d4f]">No matching members.</p>
              )}
            </div>
          </div>
        )}

        {/* APPROVED VET DOCTORS */}
        {tab === 'vets' && (
          <div className="space-y-6">
            <form
              onSubmit={handleApproveVet}
              className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4"
            >
              <div>
                <h2 className="font-display text-lg font-semibold text-[#22251d]">
                  Approve a veterinarian for the Vet Doctor Panel
                </h2>
                <p className="text-xs text-[#585d4f] mt-1">
                  Once approved, that member can sign in and access the dedicated Zenvora Vet Panel
                  to review symptoms, inspect attached photos, and issue digital prescriptions.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <select
                  required
                  value={selectedVetUid}
                  onChange={(e) => setSelectedVetUid(e.target.value)}
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                >
                  <option value="">Select registered member...</option>
                  {users
                    .filter((u) => u.status === 'active')
                    .map((u) => (
                      <option key={u.uid} value={u.uid}>
                        {u.displayName} ({u.email})
                      </option>
                    ))}
                </select>
                <input
                  type="text"
                  required
                  value={vetLicense}
                  onChange={(e) => setVetLicense(e.target.value)}
                  placeholder="License # (e.g. PVMC-14820)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                />
                <input
                  type="text"
                  value={vetSpecialty}
                  onChange={(e) => setVetSpecialty(e.target.value)}
                  placeholder="Specialty"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                />
                <input
                  type="text"
                  value={vetLanguages}
                  onChange={(e) => setVetLanguages(e.target.value)}
                  placeholder="Languages"
                  className="px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={savingVet}
                className="px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325] disabled:opacity-60"
              >
                {savingVet ? t.common.saving : 'Approve vet access'}
              </button>
            </form>

            <div className="bg-white rounded-2xl border border-[#22251d]/10 overflow-hidden">
              {vets.length === 0 ? (
                <p className="p-8 text-center text-sm text-[#585d4f]">
                  No external veterinarians approved yet. Admins also have full Vet Panel access.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-[#eceae1] text-[#585d4f] text-left">
                      <tr>
                        <th className="px-5 py-3 font-medium">Veterinarian</th>
                        <th className="px-5 py-3 font-medium">License</th>
                        <th className="px-5 py-3 font-medium">Specialty</th>
                        <th className="px-5 py-3 font-medium">Languages</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#22251d]/8">
                      {vets.map((v) => (
                        <tr key={v.uid}>
                          <td className="px-5 py-3">
                            <p className="font-medium text-[#22251d]">{v.displayName}</p>
                            <p className="text-[#585d4f]">{v.email}</p>
                          </td>
                          <td className="px-5 py-3 font-mono">{v.licenseNumber}</td>
                          <td className="px-5 py-3">{v.specialty}</td>
                          <td className="px-5 py-3">{v.languages}</td>
                          <td className="px-5 py-3 capitalize font-medium text-[#6f8c30]">
                            {v.status}
                          </td>
                          <td className="px-5 py-3 text-right">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminToggleVetStatus(
                                  v,
                                  v.status === 'active' ? 'paused' : 'active'
                                );
                                await loadAll();
                              }}
                              className="text-xs font-medium text-[#6f8c30] hover:underline"
                            >
                              {v.status === 'active' ? 'Pause' : 'Activate'}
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

        {/* DELETED ACCOUNTS */}
        {tab === 'deleted' && (
          <div className="bg-white rounded-2xl border border-[#22251d]/10 overflow-hidden">
            {deletedAccounts.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#585d4f]">
                No member accounts have been deleted yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#eceae1] text-[#585d4f] text-left">
                    <tr>
                      <th className="px-5 py-3 font-medium">Member</th>
                      <th className="px-5 py-3 font-medium">Previous plan</th>
                      <th className="px-5 py-3 font-medium">Reason</th>
                      <th className="px-5 py-3 font-medium">Deleted on</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#22251d]/8">
                    {deletedAccounts.map((d) => (
                      <tr key={d.id}>
                        <td className="px-5 py-3">
                          <p className="font-medium text-[#22251d]">{d.displayName}</p>
                          <p className="text-[#585d4f]">{d.email}</p>
                        </td>
                        <td className="px-5 py-3 capitalize">{d.previousPlan}</td>
                        <td className="px-5 py-3 text-[#4a4f42]">{d.reason || '—'}</td>
                        <td className="px-5 py-3 font-mono tabular-nums text-[#585d4f]">
                          {fmtDate(d.deletedAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* SUBSCRIPTIONS */}
        {tab === 'subscriptions' && (
          <div className="bg-white rounded-2xl border border-[#22251d]/10 overflow-hidden">
            {subscriptions.length === 0 ? (
              <p className="p-8 text-center text-sm text-[#585d4f]">
                No subscription events recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#eceae1] text-[#585d4f] text-left">
                    <tr>
                      <th className="px-5 py-3 font-medium">Member</th>
                      <th className="px-5 py-3 font-medium">Event</th>
                      <th className="px-5 py-3 font-medium">Plan</th>
                      <th className="px-5 py-3 font-medium">Payment method</th>
                      <th className="px-5 py-3 font-medium text-right">Amount</th>
                      <th className="px-5 py-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#22251d]/8">
                    {subscriptions.map((s) => (
                      <tr key={s.id}>
                        <td className="px-5 py-3 font-medium text-[#22251d]">{s.memberName}</td>
                        <td className="px-5 py-3 capitalize">{s.eventType.replace('_', ' ')}</td>
                        <td className="px-5 py-3 capitalize">
                          {s.planId} · {s.billingCycle}
                        </td>
                        <td className="px-5 py-3 text-[#585d4f]">{s.paymentMethodLabel}</td>
                        <td className="px-5 py-3 text-right font-mono tabular-nums">
                          {s.currency} {s.amount.toLocaleString()}
                        </td>
                        <td className="px-5 py-3 font-mono tabular-nums text-[#585d4f]">
                          {fmtDate(s.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* WHOP PAYMENTS SETTINGS */}
        {tab === 'payments' && (
          <div className="space-y-6">
            <div className="bg-[#dfe5cf] rounded-2xl p-6 space-y-2 text-xs text-[#2c341f] leading-relaxed">
              <h2 className="font-display text-lg font-semibold text-[#22251d]">
                Connect your Whop Business account (international cards, Apple Pay, PayPal)
              </h2>
              <p>
                1. In your Whop Business dashboard, create a Product / Pricing Plan for each Zenvora
                tier (Basic, Standard, Family Plus, Farm Plan).
              </p>
              <p>
                2. Copy each plan&apos;s public checkout link (starting with{' '}
                <code className="bg-white/70 px-1.5 py-0.5 rounded">https://whop.com/...</code>) and
                paste it below.
              </p>
              <p>
                3. Click Save — the Checkout modal immediately sends paying customers worldwide to
                your real Whop checkout with zero coding needed.
              </p>
              <a
                href="https://whop.com/dashboard"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 mt-2 font-semibold text-[#22251d] underline underline-offset-4"
              >
                Open Whop Business Dashboard
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {paymentToast && (
              <div className="rounded-xl bg-[#dfe5cf] border border-[#6f8c30]/30 px-4 py-3 text-xs font-medium text-[#2c341f]">
                {paymentToast}
              </div>
            )}

            <form
              onSubmit={handleSavePayments}
              className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                    Basic Plan Whop Checkout URL
                  </label>
                  <input
                    type="url"
                    value={whopBasicUrl}
                    onChange={(e) => setWhopBasicUrl(e.target.value)}
                    placeholder="https://whop.com/checkout/plan_..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                    Standard Plan Whop Checkout URL
                  </label>
                  <input
                    type="url"
                    value={whopStandardUrl}
                    onChange={(e) => setWhopStandardUrl(e.target.value)}
                    placeholder="https://whop.com/checkout/plan_..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                    Family Plus Plan Whop Checkout URL
                  </label>
                  <input
                    type="url"
                    value={whopFamilyUrl}
                    onChange={(e) => setWhopFamilyUrl(e.target.value)}
                    placeholder="https://whop.com/checkout/plan_..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                    Farm Plan Whop Checkout URL
                  </label>
                  <input
                    type="url"
                    value={whopFarmUrl}
                    onChange={(e) => setWhopFarmUrl(e.target.value)}
                    placeholder="https://whop.com/checkout/plan_..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                  Fallback Whop Storefront URL (optional — used if any plan link is blank)
                </label>
                <input
                  type="url"
                  value={whopStoreUrl}
                  onChange={(e) => setWhopStoreUrl(e.target.value)}
                  placeholder="https://whop.com/your-zenvora-store"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={savingPayments}
                className="px-6 py-2.5 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325] disabled:opacity-60"
              >
                {savingPayments ? t.common.saving : 'Save Whop payment links'}
              </button>
            </form>
          </div>
        )}

        {/* CONSULTATIONS */}
        {tab === 'consultations' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={onOpenVet}
                className="px-4 py-2 rounded-full bg-[#344028] text-white text-xs font-medium"
              >
                Open full Vet Panel (photos & prescriptions)
              </button>
            </div>
            {consultations.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-8 text-center text-sm text-[#585d4f]">
                No consultation requests submitted yet.
              </div>
            ) : (
              consultations.map((c) => {
                const draft = replyDrafts[c.id] ?? c.vetReply;
                return (
                  <div
                    key={c.id}
                    className="bg-white rounded-2xl border border-[#22251d]/10 p-6 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#22251d]">
                        {c.ownerName} · {c.animalName} ({c.species}) ·{' '}
                        {c.channel.replace('_', ' ')} · {c.urgency}
                        {c.hasPhoto ? ' · Photo attached' : ''}
                      </span>
                      <span className="font-medium text-[#6f8c30] capitalize">{c.status}</span>
                    </div>
                    <p className="text-sm text-[#3d4235] bg-[#f4f3ec] rounded-xl p-4">
                      {c.symptoms}
                    </p>
                    <textarea
                      rows={2}
                      value={draft}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                      }
                      placeholder="Quick reply (use Vet Panel for photos & digital prescription)..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#22251d]/15 text-sm resize-none"
                    />
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={async () => {
                          setBusyId(c.id);
                          try {
                            await adminReplyConsultation(c.id, draft, 'replied', {
                              vetName: profile?.displayName || 'Zenvora Admin Vet',
                              vetLicense: 'PVMC-ADMIN',
                              rxMedicine: c.rxMedicine,
                              rxDosage: c.rxDosage,
                              rxFrequency: c.rxFrequency,
                              rxDurationDays: c.rxDurationDays,
                              rxInstructions: c.rxInstructions,
                            });
                            await loadAll();
                          } finally {
                            setBusyId('');
                          }
                        }}
                        className="px-4 py-2 rounded-full bg-[#6f8c30] text-white text-xs font-medium hover:bg-[#5a7325]"
                      >
                        Send reply
                      </button>
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={async () => {
                          setBusyId(c.id);
                          try {
                            await adminReplyConsultation(c.id, draft, 'closed', {
                              vetName: c.vetName || profile?.displayName || 'Zenvora Admin Vet',
                              vetLicense: c.vetLicense || 'PVMC-ADMIN',
                              rxMedicine: c.rxMedicine,
                              rxDosage: c.rxDosage,
                              rxFrequency: c.rxFrequency,
                              rxDurationDays: c.rxDurationDays,
                              rxInstructions: c.rxInstructions,
                            });
                            await loadAll();
                          } finally {
                            setBusyId('');
                          }
                        }}
                        className="px-4 py-2 rounded-full border border-[#22251d]/15 text-xs font-medium text-[#22251d]"
                      >
                        Mark closed
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* INQUIRIES */}
        {tab === 'inquiries' && (
          <div className="space-y-4">
            {inquiries.length === 0 ? (
              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-8 text-center text-sm text-[#585d4f]">
                No contact inquiries submitted yet.
              </div>
            ) : (
              inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="bg-white rounded-2xl border border-[#22251d]/10 p-6 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <p className="text-sm font-semibold text-[#22251d]">
                      {inq.name}{' '}
                      <span className="font-normal text-xs text-[#585d4f]">
                        · {inq.role.replace('_', ' ')} · {inq.email}
                        {inq.phone ? ` · ${inq.phone}` : ''}
                      </span>
                    </p>
                    <p className="text-sm text-[#3d4235] leading-relaxed">{inq.message}</p>
                    <p className="text-xs font-mono text-[#7a8070] tabular-nums">
                      {fmtDate(inq.createdAt)}
                    </p>
                  </div>
                  <select
                    value={inq.status}
                    onChange={async (e) => {
                      await adminUpdateInquiryStatus(inq.id, e.target.value as InquiryStatus);
                      await loadAll();
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#f4f3ec] border border-[#22251d]/10 text-xs font-medium shrink-0"
                  >
                    <option value="new">New</option>
                    <option value="replied">Replied</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};

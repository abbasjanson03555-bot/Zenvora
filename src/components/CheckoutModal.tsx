import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, MessageCircle, X } from 'lucide-react';
import {
  ENV_WHOP_URLS,
  formatPrice,
  PAYMENT_METHODS_BY_CURRENCY,
  WHATSAPP_URL,
} from '../lib/data';
import { activateSubscriptionTrial } from '../lib/firestoreService';
import type { BillingCycle, PaidPlanId, PaymentSettings } from '../lib/types';
import { useAuth } from './AuthProvider';

interface CheckoutModalProps {
  open: boolean;
  planId: PaidPlanId;
  billingCycle: BillingCycle;
  currency: string;
  paymentSettings: PaymentSettings | null;
  onChangeCycle: (cycle: BillingCycle) => void;
  onClose: () => void;
  onActivated: () => void;
  onRequireLogin: () => void;
}

const PLAN_LABELS: Record<PaidPlanId, { name: string; summary: string }> = {
  basic: {
    name: 'Basic',
    summary: 'Health records, smart reminders, vet-written tips & daytime vet chat (9am–6pm).',
  },
  standard: {
    name: 'Standard',
    summary: '24/7 vet chat & calls, photo/video symptom checks & medication tracker.',
  },
  family: {
    name: 'Family Plus',
    summary: 'Up to 6 pets, priority response, video consultations & shared family access.',
  },
  farm: {
    name: 'Farm Plan',
    summary: 'Herd records, reminders, vet chat & call, plus FREE on-site visit bookings.',
  },
};

function resolveWhopUrl(planId: PaidPlanId, settings: PaymentSettings | null): string {
  const byPlan: Record<PaidPlanId, string> = {
    basic: settings?.whopBasicUrl || ENV_WHOP_URLS.basic,
    standard: settings?.whopStandardUrl || ENV_WHOP_URLS.standard,
    family: settings?.whopFamilyUrl || ENV_WHOP_URLS.family,
    farm: settings?.whopFarmUrl || ENV_WHOP_URLS.farm,
  };
  const candidate = (byPlan[planId] || settings?.whopStoreUrl || '').trim();
  return candidate.startsWith('https://') ? candidate : '';
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  open,
  planId,
  billingCycle,
  currency,
  paymentSettings,
  onChangeCycle,
  onClose,
  onActivated,
  onRequireLogin,
}) => {
  const { profile, refreshProfile } = useAuth();
  const methods = PAYMENT_METHODS_BY_CURRENCY[currency] || PAYMENT_METHODS_BY_CURRENCY.USD;
  const [selectedMethod, setSelectedMethod] = useState<string>(methods[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const allowed = PAYMENT_METHODS_BY_CURRENCY[currency] || PAYMENT_METHODS_BY_CURRENCY.USD;
    if (!allowed.includes(selectedMethod)) {
      setSelectedMethod(allowed[0]);
    }
  }, [currency, selectedMethod]);

  if (!open) return null;

  const price = formatPrice(planId, currency, billingCycle);
  const planMeta = PLAN_LABELS[planId];
  const whopUrl = resolveWhopUrl(planId, paymentSettings);

  const handleConfirm = async () => {
    if (!profile) {
      onRequireLogin();
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await activateSubscriptionTrial(
        profile,
        planId,
        billingCycle,
        currency,
        price.amount,
        selectedMethod
      );
      await refreshProfile();
      onActivated();
      onClose();
    } catch {
      setError('Could not activate your plan right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1f18]/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout and plan activation"
    >
      <div className="w-full max-w-lg bg-[#f4f3ec] rounded-3xl border border-[#22251d]/10 p-7 relative shadow-xl max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute top-5 right-5 w-9 h-9 rounded-full flex items-center justify-center text-[#585d4f] hover:bg-[#e7e5da] transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <p className="text-xs font-medium text-[#6f8c30] mb-1">
          Whop international checkout
        </p>
        <h2 className="font-display text-2xl font-semibold text-[#22251d] mb-1">
          {planMeta.name} plan
        </h2>
        <p className="text-sm text-[#585d4f] mb-5">{planMeta.summary}</p>

        <div className="flex items-center gap-1 p-1 bg-[#e7e5da] rounded-full w-fit mb-5">
          <button
            type="button"
            onClick={() => onChangeCycle('monthly')}
            className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
              billingCycle === 'monthly'
                ? 'bg-white text-[#22251d] shadow-xs'
                : 'text-[#585d4f] hover:text-[#22251d]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => onChangeCycle('yearly')}
            className={`px-4 py-1.5 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
              billingCycle === 'yearly'
                ? 'bg-white text-[#22251d] shadow-xs'
                : 'text-[#585d4f] hover:text-[#22251d]'
            }`}
          >
            Yearly · 2 months free
          </button>
        </div>

        <div className="bg-white rounded-2xl border border-[#22251d]/10 p-5 mb-5">
          <div className="flex items-baseline justify-between mb-1">
            <span className="text-sm text-[#585d4f]">Plan total</span>
            <span className="font-display text-2xl font-semibold text-[#22251d] tabular-nums">
              {price.display}
              <span className="text-xs font-normal text-[#585d4f]">{price.unitLabel}</span>
            </span>
          </div>
          <div className="flex items-baseline justify-between text-xs text-[#585d4f]">
            <span>Billing cycle</span>
            <span className="font-medium text-[#22251d] capitalize">{billingCycle} · cancel any time</span>
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-xs font-medium text-[#585d4f] mb-2">
            Payment method
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {methods.map((method) => {
              const active = selectedMethod === method;
              return (
                <button
                  key={method}
                  type="button"
                  onClick={() => setSelectedMethod(method)}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border text-xs font-medium transition-colors text-left ${
                    active
                      ? 'bg-[#dfe5cf] border-[#6f8c30] text-[#22251d]'
                      : 'bg-white border-[#22251d]/10 text-[#585d4f] hover:border-[#22251d]/25'
                  }`}
                >
                  <span className="truncate">{method}</span>
                  {active && <Check className="w-3.5 h-3.5 text-[#6f8c30] shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* Whop International Checkout Block */}
        {whopUrl ? (
          <div className="mb-4 rounded-2xl bg-[#22251d] text-white p-4 space-y-2.5">
            <p className="text-xs text-[#c9cdb9] leading-relaxed">
              Accepts international Visa/Mastercard, Apple Pay, Google Pay, and PayPal via Whop.
            </p>
            <a
              href={whopUrl}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-full bg-white text-[#22251d] text-xs font-semibold hover:bg-[#f4f3ec] transition-colors"
            >
              Pay securely with Whop
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          <div className="mb-4 rounded-2xl bg-[#eceae1] border border-[#22251d]/10 px-4 py-3 text-xs text-[#4b5142] leading-relaxed">
            International card payments are powered by <strong>Whop Business</strong>. Admin can
            paste live Whop checkout links anytime in <strong>Admin Console → Whop payments</strong>
            — no coding required.
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-800">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={submitting}
          onClick={handleConfirm}
          className="w-full py-3 px-6 rounded-full bg-[#6f8c30] text-white text-sm font-medium hover:bg-[#5a7325] transition-colors disabled:opacity-60"
        >
          {profile
            ? submitting
              ? 'Activating plan...'
              : `Activate ${planMeta.name} plan`
            : 'Sign in to subscribe'}
        </button>

        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full border border-[#22251d]/15 text-xs font-medium text-[#22251d] hover:bg-white transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#6f8c30]" />
          JazzCash / EasyPaisa or help on WhatsApp
        </a>
      </div>
    </div>
  );
};

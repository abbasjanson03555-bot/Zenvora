import { useEffect, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AiVetChat, type AiHandoffPayload } from './components/AiVetChat';
import { AuthModal } from './components/AuthModal';
import { AuthProvider, useAuth } from './components/AuthProvider';
import { CheckoutModal } from './components/CheckoutModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LandingPage } from './components/LandingPage';
import { MemberPortal } from './components/MemberPortal';
import { VetDashboard } from './components/VetDashboard';
import { fetchPaymentSettings } from './lib/firestoreService';
import type { AppView, BillingCycle, Language, PaidPlanId, PaymentSettings } from './lib/types';

function ZenvoraShell() {
  const { authReady, profile, isVet, isAdmin } = useAuth();
  const [view, setView] = useState<AppView>('home');
  const [language, setLanguage] = useState<Language>('en');
  const [currency, setCurrency] = useState('PKR');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('monthly');

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authIntent, setAuthIntent] = useState<string | undefined>(undefined);
  const [checkoutPlan, setCheckoutPlan] = useState<PaidPlanId | null>(null);
  const [pendingCheckoutAfterLogin, setPendingCheckoutAfterLogin] = useState<PaidPlanId | null>(
    null
  );
  const [paymentSettings, setPaymentSettings] = useState<PaymentSettings | null>(null);
  const [pendingAiHandoff, setPendingAiHandoff] = useState<AiHandoffPayload | null>(null);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ur' || language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  useEffect(() => {
    let active = true;
    fetchPaymentSettings().then((settings) => {
      if (active) setPaymentSettings(settings);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authReady && profile?.status === 'deleted') {
      setAuthModalOpen(true);
      setView('home');
    }
  }, [authReady, profile]);

  const handleOpenAuth = (intent?: string) => {
    setAuthIntent(intent);
    setAuthModalOpen(true);
  };

  const handleSelectPlan = (planId: PaidPlanId) => {
    setCheckoutPlan(planId);
  };

  const handleAuthSuccess = (adminUser: boolean) => {
    if (pendingCheckoutAfterLogin) {
      setCheckoutPlan(pendingCheckoutAfterLogin);
      setPendingCheckoutAfterLogin(null);
      return;
    }
    if (adminUser && authIntent?.toLowerCase().includes('admin')) {
      setView('admin');
      return;
    }
    if (authIntent?.toLowerCase().includes('vet')) {
      setView('vet');
      return;
    }
    setView('portal');
  };

  return (
    <>
      {view === 'portal' && profile && profile.status === 'active' ? (
        <MemberPortal
          language={language}
          onToggleLanguage={setLanguage}
          currency={currency}
          onBackHome={() => setView('home')}
          onOpenVet={() => setView('vet')}
          onOpenAdmin={() => setView('admin')}
          onChoosePlan={(planId) => setCheckoutPlan(planId)}
          initialHandoff={pendingAiHandoff}
          onClearInitialHandoff={() => setPendingAiHandoff(null)}
        />
      ) : view === 'vet' && isVet ? (
        <VetDashboard
          language={language}
          onToggleLanguage={setLanguage}
          onBackHome={() => setView('home')}
          onOpenPortal={() => setView('portal')}
          onOpenAdmin={() => setView('admin')}
        />
      ) : view === 'admin' && isAdmin ? (
        <AdminDashboard
          language={language}
          onToggleLanguage={setLanguage}
          onBackHome={() => setView('home')}
          onOpenPortal={() => setView('portal')}
          onOpenVet={() => setView('vet')}
          onPaymentSettingsUpdated={setPaymentSettings}
        />
      ) : (
        <>
          <LandingPage
            language={language}
            onToggleLanguage={setLanguage}
            currency={currency}
            onChangeCurrency={setCurrency}
            billingCycle={billingCycle}
            onChangeBillingCycle={setBillingCycle}
            onSelectPlan={handleSelectPlan}
            onOpenAuth={handleOpenAuth}
            onOpenPortal={() => {
              if (profile && profile.status === 'active') setView('portal');
              else handleOpenAuth('Sign in to access your Zenvora member portal.');
            }}
            onOpenVet={() => {
              if (isVet) setView('vet');
              else handleOpenAuth('Sign in with your approved veterinarian account to open the Vet Panel.');
            }}
            onOpenAdmin={() => {
              if (isAdmin) setView('admin');
              else handleOpenAuth('Sign in with your administrator Google account.');
            }}
          />
          <AiVetChat
            language={language}
            mode="floating"
            onEscalateToHuman={(payload) => {
              setPendingAiHandoff(payload);
              if (profile && profile.status === 'active') {
                setView('portal');
              } else {
                handleOpenAuth('Sign in to send your AI triage summary to a licensed human vet.');
              }
            }}
            onOpenEmergency={() => {
              const el = document.getElementById('find-a-vet');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        </>
      )}

      <AuthModal
        open={authModalOpen}
        onClose={() => {
          setAuthModalOpen(false);
          setAuthIntent(undefined);
        }}
        onSuccess={handleAuthSuccess}
        intentLabel={authIntent}
      />

      {checkoutPlan && (
        <CheckoutModal
          open={Boolean(checkoutPlan)}
          planId={checkoutPlan}
          billingCycle={billingCycle}
          currency={currency}
          paymentSettings={paymentSettings}
          onChangeCycle={setBillingCycle}
          onClose={() => setCheckoutPlan(null)}
          onActivated={() => setView('portal')}
          onRequireLogin={() => {
            setPendingCheckoutAfterLogin(checkoutPlan);
            setCheckoutPlan(null);
            handleOpenAuth('Sign in to activate your plan and unlock vet care.');
          }}
        />
      )}
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ZenvoraShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}

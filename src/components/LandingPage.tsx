import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  ChevronDown,
  Clock,
  Globe,
  MapPin,
  Menu,
  MessageCircle,
  Navigation,
  PawPrint,
  PhoneCall,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  CLINIC_DIRECTORY,
  COUNTRIES,
  formatPrice,
  IMAGES,
  WHATSAPP_URL,
} from '../lib/data';
import { submitContactInquiry } from '../lib/firestoreService';
import { COPY } from '../lib/i18n';
import type { BillingCycle, InquiryRole, Language, PaidPlanId } from '../lib/types';
import { useAuth } from './AuthProvider';
import { LanguageSelect } from './LanguageSelect';
import { SmartImage } from './SmartImage';

interface LandingPageProps {
  language: Language;
  onToggleLanguage: (lang: Language) => void;
  currency: string;
  onChangeCurrency: (code: string) => void;
  billingCycle: BillingCycle;
  onChangeBillingCycle: (cycle: BillingCycle) => void;
  onSelectPlan: (planId: PaidPlanId) => void;
  onOpenAuth: (intent?: string) => void;
  onOpenPortal: () => void;
  onOpenVet: () => void;
  onOpenAdmin: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  onToggleLanguage,
  currency,
  onChangeCurrency,
  billingCycle,
  onChangeBillingCycle,
  onSelectPlan,
  onOpenAuth,
  onOpenPortal,
  onOpenVet,
  onOpenAdmin,
}) => {
  const t = COPY[language];
  const { profile, isVet, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Find a vet state
  const [cityQuery, setCityQuery] = useState('');
  const [searchedCity, setSearchedCity] = useState('');
  const [geoStatus, setGeoStatus] = useState('');

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Contact form state
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRole, setContactRole] = useState<InquiryRole>('pet_owner');
  const [contactMessage, setContactMessage] = useState('');
  const [contactBusy, setContactBusy] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState(false);

  const basicPrice = formatPrice('basic', currency, billingCycle);
  const standardPrice = formatPrice('standard', currency, billingCycle);
  const familyPrice = formatPrice('family', currency, billingCycle);
  const farmPrice = formatPrice('farm', currency, billingCycle);

  const filteredClinics = useMemo(() => {
    const q = searchedCity.trim().toLowerCase();
    if (!q) return [];
    return CLINIC_DIRECTORY.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.area.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.services.toLowerCase().includes(q)
    );
  }, [searchedCity]);

  const googleMapsUrl = searchedCity.trim()
    ? `https://www.google.com/maps/search/${encodeURIComponent(`veterinary hospital near ${searchedCity.trim()}`)}`
    : 'https://www.google.com/maps/search/veterinary+hospital+near+me';

  const handleCitySearch = (e: React.FormEvent) => {
    e.preventDefault();
    setGeoStatus('');
    setSearchedCity(cityQuery.trim() || 'Lahore');
  };

  const handleEmergencyLocate = () => {
    setGeoStatus('');
    if (!navigator.geolocation) {
      setSearchedCity('Lahore');
      setGeoStatus('Showing sample clinics. Use Google Maps for live GPS directions.');
      return;
    }
    setGeoStatus('Finding your location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setGeoStatus(
          `Location ready (${latitude.toFixed(2)}, ${longitude.toFixed(2)}). Opening Google Maps search link below.`
        );
        setSearchedCity('Lahore');
        window.location.hash = 'find-a-vet';
      },
      () => {
        setGeoStatus('Location permission unavailable. Search your city below or open Google Maps.');
        setSearchedCity('Lahore');
      },
      { timeout: 6000 }
    );
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');

    const cleanName = contactName.trim();
    const cleanEmail = contactEmail.trim();
    const cleanMsg = contactMessage.trim();

    if (!cleanName || !cleanEmail || cleanMsg.length < 3) {
      setContactError(
        language === 'ur'
          ? 'براہ کرم اپنا نام، درست ای میل اور پیغام درج کریں۔'
          : 'Please enter your name, a valid email address, and a short message.'
      );
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cleanEmail)) {
      setContactError(
        language === 'ur'
          ? 'براہ کرم درست ای میل ایڈریس درج کریں۔'
          : 'Please enter a valid email address.'
      );
      return;
    }

    setContactBusy(true);
    try {
      await submitContactInquiry({
        name: cleanName,
        email: cleanEmail,
        phone: contactPhone.trim(),
        role: contactRole,
        message: cleanMsg,
      });
      setContactSent(true);
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
    } catch {
      setContactError('Unable to send your message right now. Please try WhatsApp instead.');
    } finally {
      setContactBusy(false);
    }
  };

  const primaryHeaderAction = () => {
    if (profile && profile.status === 'active') {
      onOpenPortal();
    } else {
      onOpenAuth('Sign in to add your animals, choose a plan, or talk to a vet.');
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f3ec] text-[#22251d]">
      {/* ================================================================= */}
      {/* FULL-BLEED SAGE-OLIVE COVER HERO                                  */}
      {/* ================================================================= */}
      <section className="relative bg-[#7d8869] text-white overflow-hidden">
        {/* Background cover photo matching warm serene sleeping dog & kitten aesthetic */}
        <div className="absolute inset-0">
          <SmartImage
            src={IMAGES.hero}
            alt="A calm golden retriever dog and ginger tabby kitten sleeping peacefully on an ivory blanket"
            className="w-full h-full object-cover object-[72%_45%]"
            fallbackLabel="Zenvora Pet & Farm Care"
          />
          <div
            className={`absolute inset-0 ${
              language === 'ur' || language === 'ar'
                ? 'bg-gradient-to-l from-[#5c664a]/90 via-[#6d7859]/68 to-[#6d7859]/25'
                : 'bg-gradient-to-r from-[#5c664a]/90 via-[#6d7859]/68 to-[#6d7859]/25'
            }`}
          />
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#4f583f]/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#586246]/55 to-transparent" />
        </div>

        {/* Strict 3-Zone Top Bar Contract */}
        <header className="relative z-20 max-w-[1200px] mx-auto px-6 lg:px-10 h-20 flex items-center justify-between gap-8">
          {/* Zone 1: Single wordmark element */}
          <a
            href="#home"
            className="font-display text-2xl font-semibold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            Zenvora
          </a>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-white/90">
            <a href="#features" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.features}
            </a>
            <a href="#pricing" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.pricing}
            </a>
            <a href="#farmers" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.farmers}
            </a>
            <a href="#find-a-vet" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.findVet}
            </a>
            <a href="#faq" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              {t.nav.faq}
            </a>
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={primaryHeaderAction}
              className="px-5 py-2.5 rounded-full bg-[#f4f3ec] text-[#22251d] text-xs font-semibold hover:bg-white transition-colors whitespace-nowrap shrink-0"
            >
              {profile && profile.status === 'active' ? t.nav.openPortal : t.nav.getStarted}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="md:hidden w-10 h-10 rounded-full flex items-center justify-center bg-white/15 text-white shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="relative z-30 md:hidden bg-[#5d684b] border-t border-white/15 px-6 py-5 space-y-3">
            <div className="flex flex-col gap-3 text-sm font-medium text-white">
              <a href="#features" onClick={() => setMobileMenuOpen(false)}>
                {t.nav.features}
              </a>
              <a href="#pricing" onClick={() => setMobileMenuOpen(false)}>
                {t.nav.pricing}
              </a>
              <a href="#farmers" onClick={() => setMobileMenuOpen(false)}>
                {t.nav.farmers}
              </a>
              <a href="#find-a-vet" onClick={() => setMobileMenuOpen(false)}>
                {t.nav.findVet}
              </a>
              <a href="#faq" onClick={() => setMobileMenuOpen(false)}>
                {t.nav.faq}
              </a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)}>
                {t.nav.contact}
              </a>
            </div>
            <div className="pt-3 border-t border-white/15 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  primaryHeaderAction();
                }}
                className="flex-1 py-2.5 rounded-full bg-[#f4f3ec] text-[#22251d] text-xs font-semibold"
              >
                {profile && profile.status === 'active' ? t.nav.openPortal : t.nav.getStarted}
              </button>
              <LanguageSelect value={language} onChange={onToggleLanguage} variant="hero" />
            </div>
          </div>
        )}

        {/* Hero Body */}
        <div
          id="home"
          className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-10 pt-14 pb-12 lg:pt-20 lg:pb-16 min-h-[540px] lg:min-h-[610px] flex flex-col justify-between"
        >
          <div className="max-w-xl">
            <p className="text-xs sm:text-sm font-medium text-white/90 tracking-wide mb-5">
              {t.hero.ratingLine}
            </p>
            <h1 className="font-display text-[clamp(2.4rem,4.7vw,4.1rem)] font-semibold leading-[1.08] tracking-tight text-white [text-wrap:balance] mb-6">
              {t.hero.title}
            </h1>
            <p className="text-base sm:text-[17px] leading-relaxed text-white/90 max-w-lg mb-8">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onSelectPlan('standard')}
                className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full bg-[#f4f3ec] text-[#22251d] text-sm font-semibold hover:bg-white transition-colors whitespace-nowrap"
              >
                <PawPrint className="w-4 h-4 text-[#6f8c30]" />
                {t.hero.primaryCta}
              </button>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-white hover:text-white/80 underline underline-offset-4 decoration-white/40 transition-colors whitespace-nowrap"
              >
                {t.hero.secondaryCta}
              </a>
            </div>
            <p className="mt-4 text-xs text-white/80">{t.hero.noteLine}</p>
          </div>

          {/* Bottom Utility Bar mirroring the calm reference cover footer strip */}
          <div className="mt-14 pt-6 border-t border-white/20 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div className="flex flex-wrap items-center gap-8 text-xs text-white/90">
              <div>
                <p className="text-white/70 mb-0.5">{t.hero.hoursLabel}</p>
                <p className="font-medium">{t.hero.hoursValue}</p>
              </div>
              <div>
                <p className="text-white/70 mb-1">{t.hero.langLabel}</p>
                <LanguageSelect value={language} onChange={onToggleLanguage} variant="hero" />
              </div>
            </div>

            <div className="flex items-center gap-5 text-xs font-medium text-white/90">
              {profile && profile.status === 'active' ? (
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="hover:text-white underline underline-offset-4 decoration-white/40 whitespace-nowrap"
                >
                  {t.nav.openPortal} ({profile.displayName.split(' ')[0]})
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenAuth('Sign in to access your Zenvora member portal.')}
                  className="hover:text-white underline underline-offset-4 decoration-white/40 whitespace-nowrap"
                >
                  {t.nav.signIn}
                </button>
              )}
              {isVet && (
                <button
                  type="button"
                  onClick={onOpenVet}
                  className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors whitespace-nowrap"
                >
                  Vet panel
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors whitespace-nowrap"
                >
                  {t.nav.adminPortal}
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* OUR STORY / WHY ZENVORA (Echoes reference split + KPI metrics)    */}
      {/* ================================================================= */}
      <section className="max-w-[1200px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start mb-16">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#6f8c30] mb-3">{t.story.kicker}</p>
            <h2 className="font-display text-3xl lg:text-[42px] font-semibold leading-[1.12] tracking-tight text-[#22251d] [text-wrap:balance] mb-6">
              {t.story.heading}
            </h2>
            <button
              type="button"
              onClick={primaryHeaderAction}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-sm font-medium hover:bg-[#5a7325] transition-colors"
            >
              <PawPrint className="w-4 h-4" />
              {t.story.cta}
            </button>
          </div>

          <div className="lg:col-span-7 space-y-8">
            <p className="text-base leading-relaxed text-[#4f5447] max-w-2xl">{t.story.body}</p>
            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-[#22251d]/10">
              <div>
                <p className="text-xs text-[#585d4f] mb-1">{t.story.stat1Label}</p>
                <p className="font-display text-3xl sm:text-4xl font-semibold text-[#6f8c30] tabular-nums">
                  {t.story.stat1Val}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#585d4f] mb-1">{t.story.stat2Label}</p>
                <p className="font-display text-3xl sm:text-4xl font-semibold text-[#6f8c30] tabular-nums">
                  {t.story.stat2Val}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#585d4f] mb-1">{t.story.stat3Label}</p>
                <p className="font-display text-3xl sm:text-4xl font-semibold text-[#6f8c30] tabular-nums">
                  {t.story.stat3Val}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Large Editorial Photo + Real Vet Preview Card side-by-side */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch mb-16">
          <div className="lg:col-span-8 rounded-[28px] overflow-hidden bg-[#e4e2d8] min-h-[300px]">
            <SmartImage
              src={IMAGES.storyVet}
              alt="A South Asian female veterinarian calmly examining a golden retriever with a stethoscope"
              className="w-full h-full object-cover"
              fallbackLabel="Compassionate Veterinary Care"
            />
          </div>
          <div className="lg:col-span-4 bg-white rounded-[28px] border border-[#22251d]/10 p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3.5 mb-5">
                <SmartImage
                  src={IMAGES.drAyesha}
                  alt="Dr. Ayesha veterinarian portrait"
                  className="w-12 h-12 rounded-full object-cover shrink-0"
                  fallbackLabel="Dr. Ayesha"
                />
                <div>
                  <p className="text-sm font-semibold text-[#22251d]">{t.story.vetName}</p>
                  <p className="text-xs text-[#585d4f]">{t.story.vetMeta}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[#22251d] bg-[#f4f3ec] rounded-2xl p-4">
                “{t.story.vetMessage}”
              </p>
            </div>
            <div className="pt-4 border-t border-[#22251d]/10 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-[#22251d]">{t.story.reminderTitle}</p>
                <p className="text-xs text-[#585d4f]">{t.story.reminderMeta}</p>
              </div>
              <CalendarCheck className="w-5 h-5 text-[#6f8c30] shrink-0" />
            </div>
          </div>
        </div>

        {/* 3 Pain Points cleanly divided with hairline rule */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-[#22251d]/10">
          {t.story.painPoints.map((item, idx) => (
            <div key={item.title} className="space-y-2.5">
              <p className="font-mono text-xs text-[#6f8c30] tabular-nums">0{idx + 1}</p>
              <h3 className="font-display text-xl font-semibold text-[#22251d]">{item.title}</h3>
              <p className="text-sm leading-relaxed text-[#585d4f]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* FEATURES                                                          */}
      {/* ================================================================= */}
      <section id="features" className="bg-[#eceae1] py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch mb-14">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs font-medium text-[#6f8c30] mb-3">{t.features.kicker}</p>
              <h2 className="font-display text-3xl lg:text-[42px] font-semibold leading-[1.12] tracking-tight text-[#22251d] [text-wrap:balance] mb-4">
                {t.features.heading}
              </h2>
              <p className="text-base leading-relaxed text-[#585d4f] max-w-lg mb-8">
                {t.features.subtitle}
              </p>
              <div className="flex items-center gap-4 text-xs text-[#585d4f]">
                <span>Chat · Call · Video</span>
                <span aria-hidden="true">·</span>
                <span>Pet & herd health records</span>
              </div>
            </div>
            <div className="lg:col-span-6 rounded-[28px] overflow-hidden bg-[#dfe5cf] relative min-h-[300px]">
              <SmartImage
                src={IMAGES.videoConsult}
                alt="A smiling man cuddling his ginger cat on a sofa while on a tablet video call with a vet"
                className="w-full h-full object-cover"
                fallbackLabel="Video consultation from home"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#1f2419]/80 via-[#1f2419]/35 to-transparent text-white">
                <p className="font-display text-lg font-semibold">{t.features.videoTitle}</p>
                <p className="text-xs text-white/85 mt-0.5">{t.features.videoCaption}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-[#22251d]/10 rounded-[24px] overflow-hidden border border-[#22251d]/10">
            {t.features.items.map((item) => (
              <div key={item.num} className="bg-[#f4f3ec] p-6 hover:bg-white transition-colors">
                <p className="font-mono text-xs text-[#6f8c30] tabular-nums mb-3">{item.num}</p>
                <h3 className="font-display text-lg font-semibold text-[#22251d] mb-2">
                  {item.title}
                </h3>
                <p className="text-sm leading-relaxed text-[#585d4f]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* HOW IT WORKS                                                      */}
      {/* ================================================================= */}
      <section className="max-w-[1200px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
        <div className="max-w-xl mb-12">
          <p className="text-xs font-medium text-[#6f8c30] mb-3">{t.how.kicker}</p>
          <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#22251d] [text-wrap:balance]">
            {t.how.heading}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {t.how.steps.map((step) => (
            <div key={step.num} className="pt-6 border-t border-[#22251d]/15">
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#dfe5cf] text-[#22251d] font-mono text-xs font-medium tabular-nums mb-5">
                {step.num}
              </span>
              <h3 className="font-display text-xl font-semibold text-[#22251d] mb-2">
                {step.title}
              </h3>
              <p className="text-sm leading-relaxed text-[#585d4f]">{step.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* PRICING                                                           */}
      {/* ================================================================= */}
      <section id="pricing" className="bg-[#eceae1] py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="max-w-xl">
              <p className="text-xs font-medium text-[#6f8c30] mb-3">{t.pricing.kicker}</p>
              <h2 className="font-display text-3xl lg:text-[42px] font-semibold tracking-tight text-[#22251d] [text-wrap:balance] mb-3">
                {t.pricing.heading}
              </h2>
              <p className="text-base text-[#585d4f]">{t.pricing.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Billing cycle segmented control */}
              <div className="inline-flex items-center gap-1 p-1 bg-[#e0ded3] rounded-full">
                <button
                  type="button"
                  onClick={() => onChangeBillingCycle('monthly')}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    billingCycle === 'monthly'
                      ? 'bg-white text-[#22251d] shadow-xs'
                      : 'text-[#585d4f] hover:text-[#22251d]'
                  }`}
                >
                  {t.pricing.monthly}
                </button>
                <button
                  type="button"
                  onClick={() => onChangeBillingCycle('yearly')}
                  className={`px-4 py-2 rounded-full text-xs font-medium transition-colors whitespace-nowrap ${
                    billingCycle === 'yearly'
                      ? 'bg-white text-[#22251d] shadow-xs'
                      : 'text-[#585d4f] hover:text-[#22251d]'
                  }`}
                >
                  {t.pricing.yearly} · {t.pricing.twoMonthsFree}
                </button>
              </div>

              {/* Currency selector */}
              <label className="inline-flex items-center gap-2 bg-white border border-[#22251d]/10 rounded-full px-4 py-2 text-xs font-medium text-[#22251d]">
                <Globe className="w-3.5 h-3.5 text-[#6f8c30] shrink-0" />
                <span className="sr-only">{t.pricing.countryLabel}</span>
                <select
                  value={currency}
                  onChange={(e) => onChangeCurrency(e.target.value)}
                  className="bg-transparent text-xs font-medium text-[#22251d] focus:outline-none cursor-pointer"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <p className="text-xs font-medium text-[#585d4f] mb-6">{t.pricing.trialNote}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            {/* Basic */}
            <div className="bg-white rounded-[24px] border border-[#22251d]/10 p-7 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#22251d]">
                  {t.pricing.plans.basic.name}
                </h3>
                <p className="text-sm text-[#585d4f] mt-1 mb-6">{t.pricing.plans.basic.audience}</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="font-display text-3xl font-semibold text-[#22251d] tabular-nums">
                    {basicPrice.display}
                  </span>
                  <span className="text-sm text-[#585d4f]">{basicPrice.unitLabel}</span>
                </div>
                <p className="text-xs font-medium text-[#6f8c30] mb-6">{t.pricing.firstMonthFree}</p>
                <ul className="space-y-2.5 text-sm text-[#43483b] mb-8">
                  {t.pricing.plans.basic.items.map((item) => (
                    <li key={item} className="pb-2.5 border-b border-[#22251d]/6 last:border-b-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onSelectPlan('basic')}
                className="w-full py-2.5 px-5 rounded-full border border-[#22251d]/15 text-[#22251d] text-sm font-medium hover:bg-[#f4f3ec] transition-colors"
              >
                {t.pricing.startFreeMonth}
              </button>
            </div>

            {/* Standard (Highlighted cleanly via subtle sage border & solid accent CTA) */}
            <div className="bg-white rounded-[24px] border-2 border-[#6f8c30] p-7 flex flex-col justify-between">
              <div>
                <p className="text-xs font-semibold text-[#6f8c30] mb-2">{t.pricing.mostPopular}</p>
                <h3 className="font-display text-xl font-semibold text-[#22251d]">
                  {t.pricing.plans.standard.name}
                </h3>
                <p className="text-sm text-[#585d4f] mt-1 mb-6">
                  {t.pricing.plans.standard.audience}
                </p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="font-display text-3xl font-semibold text-[#22251d] tabular-nums">
                    {standardPrice.display}
                  </span>
                  <span className="text-sm text-[#585d4f]">{standardPrice.unitLabel}</span>
                </div>
                <p className="text-xs font-medium text-[#6f8c30] mb-6">{t.pricing.firstMonthFree}</p>
                <ul className="space-y-2.5 text-sm text-[#43483b] mb-8">
                  {t.pricing.plans.standard.items.map((item) => (
                    <li key={item} className="pb-2.5 border-b border-[#22251d]/6 last:border-b-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onSelectPlan('standard')}
                className="w-full py-2.5 px-5 rounded-full bg-[#6f8c30] text-white text-sm font-medium hover:bg-[#5a7325] transition-colors"
              >
                {t.pricing.startFreeMonth}
              </button>
            </div>

            {/* Family Plus */}
            <div className="bg-white rounded-[24px] border border-[#22251d]/10 p-7 flex flex-col justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#22251d]">
                  {t.pricing.plans.family.name}
                </h3>
                <p className="text-sm text-[#585d4f] mt-1 mb-6">{t.pricing.plans.family.audience}</p>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="font-display text-3xl font-semibold text-[#22251d] tabular-nums">
                    {familyPrice.display}
                  </span>
                  <span className="text-sm text-[#585d4f]">{familyPrice.unitLabel}</span>
                </div>
                <p className="text-xs font-medium text-[#6f8c30] mb-6">{t.pricing.firstMonthFree}</p>
                <ul className="space-y-2.5 text-sm text-[#43483b] mb-8">
                  {t.pricing.plans.family.items.map((item) => (
                    <li key={item} className="pb-2.5 border-b border-[#22251d]/6 last:border-b-0">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onSelectPlan('family')}
                className="w-full py-2.5 px-5 rounded-full border border-[#22251d]/15 text-[#22251d] text-sm font-medium hover:bg-[#f4f3ec] transition-colors"
              >
                {t.pricing.startFreeMonth}
              </button>
            </div>
          </div>

          {/* Farm Plan wide callout strip */}
          <div className="bg-[#dfe5cf] rounded-[24px] p-7 lg:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-5">
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[#4c6120] mb-1">{t.farmers.badge}</p>
              <h3 className="font-display text-2xl font-semibold text-[#22251d] mb-1">
                {t.pricing.plans.farm.name}
              </h3>
              <p className="text-sm text-[#3c4331]">{t.pricing.plans.farm.audience}</p>
              <p className="text-xs text-[#4f5742] mt-2">{t.pricing.plans.farm.note}</p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0">
              <div className="flex items-baseline gap-1">
                <span className="font-display text-3xl font-semibold text-[#22251d] tabular-nums">
                  {farmPrice.display}
                </span>
                <span className="text-sm text-[#4f5742]">{farmPrice.unitLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => onSelectPlan('farm')}
                className="px-6 py-2.5 rounded-full bg-[#22251d] text-white text-sm font-medium hover:bg-[#383d30] transition-colors whitespace-nowrap"
              >
                {t.pricing.startFreeMonth}
              </button>
            </div>
          </div>

          <p className="text-xs text-[#585d4f] max-w-3xl leading-relaxed">
            {t.pricing.browseFreeNote}
          </p>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FOR FARMERS                                                       */}
      {/* ================================================================= */}
      <section id="farmers" className="max-w-[1200px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 rounded-[28px] overflow-hidden bg-[#dfe5cf] relative min-h-[340px]">
            <SmartImage
              src={IMAGES.farmer}
              alt="A smiling Pakistani farmer gently stroking a healthy cow with a young goat beside them in a green field"
              className="w-full h-full object-cover"
              fallbackLabel="Made for livestock farmers"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 bg-gradient-to-t from-[#1f2419]/80 via-[#1f2419]/30 to-transparent text-white">
              <p className="text-xs font-medium text-white/95">{t.farmers.photoCaption}</p>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between gap-8">
            <div>
              <p className="text-xs font-medium text-[#6f8c30] mb-3">{t.farmers.kicker}</p>
              <h2 className="font-display text-3xl lg:text-[40px] font-semibold leading-[1.12] tracking-tight text-[#22251d] [text-wrap:balance] mb-4">
                {t.farmers.heading}
              </h2>
              <p className="text-base text-[#585d4f] leading-relaxed mb-6">{t.farmers.body}</p>
              <ul className="space-y-3 text-sm text-[#2c3026]">
                {t.farmers.bullets.map((bullet, i) => (
                  <li key={bullet} className="flex items-start gap-3">
                    <span className="font-mono text-xs text-[#6f8c30] mt-0.5 tabular-nums">
                      0{i + 1}
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-[24px] border border-[#22251d]/10 p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4 mb-2">
                <div>
                  <p className="text-xs font-medium text-[#6f8c30]">{t.farmers.badge}</p>
                  <h3 className="font-display text-xl font-semibold text-[#22251d]">
                    {t.farmers.planTitle}
                  </h3>
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-3xl font-semibold text-[#22251d] tabular-nums">
                    {farmPrice.display}
                  </span>
                  <span className="text-xs text-[#585d4f]">{farmPrice.unitLabel}</span>
                </div>
              </div>
              <p className="text-xs text-[#585d4f] mb-5">{t.farmers.planNote}</p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onSelectPlan('farm')}
                  className="px-5 py-2.5 rounded-full bg-[#6f8c30] text-white text-sm font-medium hover:bg-[#5a7325] transition-colors whitespace-nowrap"
                >
                  {t.farmers.startCta}
                </button>
                <a
                  href="#contact"
                  onClick={() => setContactRole('farmer')}
                  className="px-4 py-2.5 text-sm font-medium text-[#22251d] hover:text-[#6f8c30] underline underline-offset-4 decoration-[#22251d]/20 transition-colors whitespace-nowrap"
                >
                  {t.farmers.askCta}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* FIND A VET · EMERGENCY                                            */}
      {/* ================================================================= */}
      <section id="find-a-vet" className="bg-[#eceae1] py-20 lg:py-24">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-[#9e3a2d] mb-3">{t.findVet.kicker}</p>
              <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#22251d] [text-wrap:balance] mb-4">
                {t.findVet.heading}
              </h2>
              <p className="text-base text-[#585d4f] leading-relaxed mb-6">{t.findVet.body}</p>

              <div className="flex flex-wrap items-center gap-3 mb-8">
                <button
                  type="button"
                  onClick={handleEmergencyLocate}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9e3a2d] text-white text-sm font-medium hover:bg-[#822e23] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4" />
                  {t.findVet.emergencyBtn}
                </button>
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-[#22251d]/15 text-[#22251d] text-sm font-medium hover:bg-white transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#6f8c30]" />
                  {t.findVet.urgentWhatsapp}
                </a>
              </div>

              <div className="bg-white rounded-2xl border border-[#22251d]/10 p-6">
                <div className="flex items-center gap-2 mb-3 text-[#9e3a2d]">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <h3 className="text-sm font-semibold">{t.findVet.redFlagsTitle}</h3>
                </div>
                <ul className="space-y-2 text-sm text-[#4a4f42]">
                  {t.findVet.redFlags.map((flag) => (
                    <li key={flag} className="pb-2 border-b border-[#22251d]/6 last:border-b-0 last:pb-0">
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-[28px] border border-[#22251d]/10 p-6 sm:p-8">
              <form onSubmit={handleCitySearch} className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <MapPin className="w-4 h-4 text-[#6f8c30] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={cityQuery}
                    onChange={(e) => setCityQuery(e.target.value)}
                    placeholder={t.findVet.cityPlaceholder}
                    className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#f4f3ec] border border-[#22251d]/10 text-sm text-[#22251d] placeholder:text-[#7a8070] focus:outline-none focus:border-[#6f8c30]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-full bg-[#6f8c30] text-white text-sm font-medium hover:bg-[#5a7325] transition-colors whitespace-nowrap"
                >
                  {t.findVet.searchBtn}
                </button>
              </form>

              <div className="flex flex-wrap items-center gap-2 mb-5 text-xs text-[#585d4f]">
                <span>Quick cities:</span>
                {['Lahore', 'Karachi', 'Islamabad', 'Multan', 'Faisalabad'].map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => {
                      setCityQuery(city);
                      setSearchedCity(city);
                    }}
                    className="underline underline-offset-4 decoration-[#22251d]/20 hover:text-[#6f8c30] transition-colors"
                  >
                    {city}
                  </button>
                ))}
              </div>

              {geoStatus && (
                <p className="text-xs text-[#4c6120] bg-[#dfe5cf]/60 rounded-xl px-4 py-2.5 mb-4">
                  {geoStatus}
                </p>
              )}

              {filteredClinics.length > 0 ? (
                <div className="space-y-3 mb-5">
                  {filteredClinics.map((clinic) => (
                    <div
                      key={clinic.name}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-[#f4f3ec]"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#22251d]">
                          {clinic.name}
                          {clinic.emergency && (
                            <span className="ml-2 text-xs font-medium text-[#9e3a2d]">
                              · Emergency
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-[#585d4f] mt-0.5">
                          {clinic.area}, {clinic.city} · {clinic.services}
                        </p>
                        <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs text-[#4c5243]">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {clinic.hours}
                          </span>
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <PhoneCall className="w-3 h-3" /> {clinic.phone}
                          </span>
                        </div>
                      </div>
                      <a
                        href={`https://www.google.com/maps/search/${encodeURIComponent(`${clinic.name} ${clinic.area} ${clinic.city}`)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-[#22251d]/10 text-xs font-medium text-[#22251d] hover:border-[#6f8c30] whitespace-nowrap shrink-0"
                      >
                        {t.findVet.openMaps}
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl bg-[#f4f3ec] px-6 py-12 text-center mb-5">
                  <MapPin className="w-7 h-7 text-[#6f8c30] mx-auto mb-2.5 opacity-80" />
                  <p className="text-sm font-medium text-[#22251d]">
                    {searchedCity
                      ? `No directory matches for "${searchedCity}" — open Google Maps below for live nearby results.`
                      : t.findVet.emptyPrompt}
                  </p>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#22251d]/10 text-xs text-[#585d4f]">
                <span>{t.findVet.resultsNote}</span>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-[#6f8c30] hover:text-[#5a7325] inline-flex items-center gap-1"
                >
                  {t.findVet.openMaps}
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* SUCCESS STORIES                                                   */}
      {/* ================================================================= */}
      <section className="max-w-[1200px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-12">
          <div>
            <p className="text-xs font-medium text-[#6f8c30] mb-3">{t.stories.kicker}</p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#22251d]">
              {t.stories.heading}
            </h2>
          </div>
          <p className="text-xs text-[#585d4f]">{t.stories.disclaimer}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {t.stories.items.map((story) => (
            <figure
              key={story.name}
              className="bg-white rounded-[24px] border border-[#22251d]/10 p-7 flex flex-col justify-between gap-6"
            >
              <blockquote className="text-[15px] leading-relaxed text-[#2d3126]">
                “{story.quote}”
              </blockquote>
              <figcaption className="pt-4 border-t border-[#22251d]/8 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#22251d]">{story.name}</p>
                  <p className="text-xs text-[#585d4f]">{story.role}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ================================================================= */}
      {/* FAQ                                                               */}
      {/* ================================================================= */}
      <section id="faq" className="bg-[#eceae1] py-20 lg:py-24">
        <div className="max-w-[900px] mx-auto px-6 lg:px-10">
          <div className="mb-10">
            <p className="text-xs font-medium text-[#6f8c30] mb-3">{t.faq.kicker}</p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#22251d] mb-2">
              {t.faq.heading}
            </h2>
            <p className="text-sm text-[#585d4f]">{t.faq.subtitle}</p>
          </div>

          <div className="divide-y divide-[#22251d]/10 border-y border-[#22251d]/10">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-6 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="font-display text-base sm:text-lg font-medium text-[#22251d]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#6f8c30] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm leading-relaxed text-[#525749] max-w-2xl">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* CONTACT                                                           */}
      {/* ================================================================= */}
      <section id="contact" className="max-w-[1200px] mx-auto px-6 lg:px-10 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#6f8c30] mb-3">{t.contact.kicker}</p>
            <h2 className="font-display text-3xl lg:text-4xl font-semibold tracking-tight text-[#22251d] [text-wrap:balance] mb-4">
              {t.contact.heading}
            </h2>
            <p className="text-base text-[#585d4f] leading-relaxed mb-8">{t.contact.body}</p>

            <div className="space-y-4">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-5 rounded-2xl bg-white border border-[#22251d]/10 hover:border-[#6f8c30] transition-colors"
              >
                <div>
                  <p className="text-sm font-semibold text-[#22251d]">{t.contact.whatsappTitle}</p>
                  <p className="text-xs text-[#585d4f] mt-0.5">{t.contact.whatsappSub}</p>
                </div>
                <MessageCircle className="w-5 h-5 text-[#6f8c30]" />
              </a>

              <button
                type="button"
                onClick={primaryHeaderAction}
                className="w-full flex items-center justify-between p-5 rounded-2xl bg-[#dfe5cf] hover:bg-[#d3dcc0] transition-colors text-left"
              >
                <div>
                  <p className="text-sm font-semibold text-[#22251d]">{t.contact.appTitle}</p>
                  <p className="text-xs text-[#4a523c] mt-0.5">{t.contact.appSub}</p>
                </div>
                <ArrowRight className="w-5 h-5 text-[#22251d]" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white rounded-[28px] border border-[#22251d]/10 p-7 sm:p-9">
            {contactSent ? (
              <div className="py-10 text-center">
                <p className="text-xs font-semibold text-[#6f8c30] mb-2">{t.contact.sentTitle}</p>
                <h3 className="font-display text-2xl font-semibold text-[#22251d] mb-2">
                  {t.contact.sentBody}
                </h3>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="mt-5 px-5 py-2.5 rounded-full border border-[#22251d]/15 text-xs font-medium text-[#22251d] hover:bg-[#f4f3ec]"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                      {t.contact.nameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Ayesha Khan"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm text-[#22251d] focus:outline-none focus:border-[#6f8c30]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                      {t.contact.emailLabel}
                    </label>
                    <input
                      type="email"
                      required
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm text-[#22251d] focus:outline-none focus:border-[#6f8c30]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                      {t.contact.phoneLabel}
                    </label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+92 300 0000000"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm text-[#22251d] focus:outline-none focus:border-[#6f8c30]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                      {t.contact.roleLabel}
                    </label>
                    <select
                      value={contactRole}
                      onChange={(e) => setContactRole(e.target.value as InquiryRole)}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm text-[#22251d] focus:outline-none focus:border-[#6f8c30]"
                    >
                      <option value="pet_owner">{t.contact.roles.pet_owner}</option>
                      <option value="farmer">{t.contact.roles.farmer}</option>
                      <option value="vet">{t.contact.roles.vet}</option>
                      <option value="other">{t.contact.roles.other}</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#585d4f] mb-1.5">
                    {t.contact.messageLabel}
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Tell us about your animals..."
                    className="w-full px-4 py-2.5 rounded-xl bg-[#f4f3ec] border border-[#22251d]/10 text-sm text-[#22251d] focus:outline-none focus:border-[#6f8c30] resize-none"
                  />
                </div>

                {contactError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                    {contactError}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="text-xs text-[#585d4f]">{t.contact.privacyNote}</span>
                  <button
                    type="submit"
                    disabled={contactBusy}
                    className="px-6 py-2.5 rounded-full bg-[#6f8c30] text-white text-sm font-medium hover:bg-[#5a7325] transition-colors disabled:opacity-60"
                  >
                    {contactBusy ? 'Sending...' : t.contact.sendBtn}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* QUIET FOOTER                                                      */}
      {/* ================================================================= */}
      <footer className="bg-[#23271d] text-[#e9e8e0] pt-16 pb-10">
        <div className="max-w-[1200px] mx-auto px-6 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
            <div className="md:col-span-5 space-y-4">
              <p className="font-display text-2xl font-semibold text-white">Zenvora</p>
              <p className="text-sm text-[#b9bda9]">{t.footer.tagline}</p>
              <p className="text-xs leading-relaxed text-[#a3a895] max-w-sm">{t.footer.desc}</p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <LanguageSelect value={language} onChange={onToggleLanguage} variant="dark" />
                <select
                  value={currency}
                  onChange={(e) => onChangeCurrency(e.target.value)}
                  className="bg-white/10 text-white text-xs rounded-full px-3 py-1.5 focus:outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.code} value={c.code} className="text-[#22251d]">
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-xs">
              <p className="font-semibold text-white mb-3">{t.footer.explore}</p>
              <div className="flex flex-col gap-2 text-[#b9bda9]">
                <a href="#home" className="hover:text-white transition-colors">
                  Home
                </a>
                <a href="#features" className="hover:text-white transition-colors">
                  {t.nav.features}
                </a>
                <a href="#pricing" className="hover:text-white transition-colors">
                  {t.nav.pricing}
                </a>
                <a href="#farmers" className="hover:text-white transition-colors">
                  {t.nav.farmers}
                </a>
                <a href="#find-a-vet" className="hover:text-white transition-colors">
                  {t.nav.findVet}
                </a>
                <a href="#faq" className="hover:text-white transition-colors">
                  {t.nav.faq}
                </a>
                <a href="#contact" className="hover:text-white transition-colors">
                  {t.nav.contact}
                </a>
              </div>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-xs">
              <p className="font-semibold text-white mb-3">{t.footer.getHelp}</p>
              <div className="flex flex-col items-start gap-2 text-[#b9bda9]">
                <a href={WHATSAPP_URL} target="_blank" rel="noreferrer" className="hover:text-white">
                  WhatsApp
                </a>
                <button type="button" onClick={primaryHeaderAction} className="hover:text-white">
                  {profile && profile.status === 'active' ? t.nav.openPortal : t.nav.signIn}
                </button>
                <a href="#find-a-vet" className="hover:text-white">
                  {t.findVet.emergencyBtn}
                </a>
                <button
                  type="button"
                  onClick={onOpenVet}
                  className="hover:text-white pt-2 border-t border-white/10 w-full text-left"
                >
                  Vet doctor panel
                </button>
                <button
                  type="button"
                  onClick={() => (isAdmin ? onOpenAdmin() : onOpenAuth('Sign in with your administrator Google account to open the Admin Dashboard.'))}
                  className="hover:text-white w-full text-left"
                >
                  Admin portal
                </button>
              </div>
            </div>
          </div>

          <div className="pt-8 space-y-3 text-xs text-[#9ca18e] leading-relaxed">
            <p>{t.footer.disclaimer}</p>
            <p className="text-[#c5c9b8]">{t.footer.copyright}</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

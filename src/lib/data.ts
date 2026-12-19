import type { ClinicDirectoryEntry, CountryCurrency, PaidPlanId } from './types';

export const IMAGES = {
  hero: '/src/assets/images/hero_dog_kitten_1797665560380.jpg',
  storyVet: '/src/assets/images/story_vet_care_1797665559333.jpg',
  videoConsult: '/src/assets/images/video_consult_cat_1797665560739.jpg',
  farmer: '/src/assets/images/farmer_cow_goat_1797665560923.jpg',
  drAyesha: '/src/assets/images/vet_portrait_ayesha_1797665560561.jpg',
};

export const COUNTRIES: CountryCurrency[] = [
  { code: 'PKR', label: 'Pakistan (PKR)', flag: 'PK', symbol: 'PKR', multiplierFromPkr: 1 },
  { code: 'USD', label: 'United States (USD)', flag: 'US', symbol: '$', multiplierFromPkr: 0.005 },
  { code: 'EUR', label: 'Europe (EUR)', flag: 'EU', symbol: '€', multiplierFromPkr: 0.0046 },
  { code: 'GBP', label: 'United Kingdom (GBP)', flag: 'GB', symbol: '£', multiplierFromPkr: 0.004 },
  { code: 'AED', label: 'UAE (AED)', flag: 'AE', symbol: 'AED', multiplierFromPkr: 0.015 },
  { code: 'SAR', label: 'Saudi Arabia (SAR)', flag: 'SA', symbol: 'SAR', multiplierFromPkr: 0.015 },
  { code: 'INR', label: 'India (INR)', flag: 'IN', symbol: 'INR', multiplierFromPkr: 0.3 },
];

export const BASE_MONTHLY_PKR: Record<PaidPlanId, number> = {
  basic: 500,
  standard: 1200,
  family: 2500,
  farm: 300,
};

export function formatPrice(
  planId: PaidPlanId,
  currencyCode: string,
  cycle: 'monthly' | 'yearly'
): { amount: number; display: string; unitLabel: string } {
  const country = COUNTRIES.find((c) => c.code === currencyCode) || COUNTRIES[0];
  const baseMonthly = BASE_MONTHLY_PKR[planId];
  let monthlyConverted = baseMonthly * country.multiplierFromPkr;

  if (country.code === 'PKR') {
    monthlyConverted = baseMonthly;
  } else if (country.code === 'INR') {
    monthlyConverted = Math.max(99, Math.round(monthlyConverted / 10) * 10);
  } else if (country.code === 'AED' || country.code === 'SAR') {
    monthlyConverted = Math.max(9, Math.round(monthlyConverted));
  } else {
    monthlyConverted = Math.max(2, Math.round(monthlyConverted));
  }

  const totalAmount = cycle === 'yearly' ? monthlyConverted * 10 : monthlyConverted;
  const formattedNumber = totalAmount.toLocaleString('en-US');
  const display =
    country.symbol === '£' || country.symbol === '$' || country.symbol === '€'
      ? `${country.symbol}${formattedNumber}`
      : `${country.symbol} ${formattedNumber}`;

  return {
    amount: totalAmount,
    display,
    unitLabel: cycle === 'yearly' ? '/yr' : '/mo',
  };
}

export const CLINIC_DIRECTORY: ClinicDirectoryEntry[] = [
  {
    name: 'Pets & Vets Hospital',
    city: 'Lahore',
    area: 'DHA Phase 5',
    hours: 'Open 24 hours',
    phone: '+92 42 3574 2210',
    services: 'Emergency, Surgery, Lab, X-Ray',
    emergency: true,
  },
  {
    name: 'UVAS Teaching Veterinary Hospital',
    city: 'Lahore',
    area: 'Outfall Road',
    hours: 'Mon–Sat · 8am–8pm',
    phone: '+92 42 9921 1449',
    services: 'Livestock, Small Animals, Vaccines',
    emergency: true,
  },
  {
    name: 'Animal Care Centre',
    city: 'Karachi',
    area: 'Clifton Block 4',
    hours: 'Open 24 hours',
    phone: '+92 21 3583 4102',
    services: 'Emergency, Diagnostics, Boarding',
    emergency: true,
  },
  {
    name: 'Healthy Tails Vet Clinic',
    city: 'Islamabad',
    area: 'F-7 Markaz',
    hours: 'Daily · 9am–11pm',
    phone: '+92 51 265 4490',
    services: 'Consultations, Dental, Vaccines',
    emergency: false,
  },
  {
    name: 'Multan Livestock & Pet Hospital',
    city: 'Multan',
    area: 'Bosan Road',
    hours: 'Daily · 8am–10pm',
    phone: '+92 61 652 3318',
    services: 'Cattle, Buffalo, Goats, Pets',
    emergency: true,
  },
  {
    name: 'Faisalabad Agricultural Vet Clinic',
    city: 'Faisalabad',
    area: 'University Road',
    hours: 'Mon–Sun · 8am–9pm',
    phone: '+92 41 920 0161',
    services: 'Dairy Herd Care, Deworming, Emergency',
    emergency: true,
  },
  {
    name: 'Peshawar Pet & Livestock Care',
    city: 'Peshawar',
    area: 'University Town',
    hours: 'Daily · 9am–9pm',
    phone: '+92 91 584 2271',
    services: 'Vaccines, Wound Care, Farm Visits',
    emergency: false,
  },
  {
    name: 'Rawalpindi Veterinary Centre',
    city: 'Rawalpindi',
    area: 'Satellite Town',
    hours: 'Daily · 9am–10pm',
    phone: '+92 51 442 8810',
    services: 'Small Animals, Emergency Triage',
    emergency: true,
  },
];

export const PAYMENT_METHODS_BY_CURRENCY: Record<string, string[]> = {
  PKR: ['Whop Checkout (Global Cards)', 'JazzCash / EasyPaisa via WhatsApp'],
  USD: ['Whop Checkout (Card / Apple Pay / Google Pay)', 'Whop Crypto / PayPal'],
  EUR: ['Whop Checkout (Card / Apple Pay / Google Pay)', 'Whop SEPA / PayPal'],
  GBP: ['Whop Checkout (Card / Apple Pay / Google Pay)', 'Whop PayPal'],
  AED: ['Whop Checkout (Card / Apple Pay / Google Pay)', 'Whop International'],
  SAR: ['Whop Checkout (Card / Apple Pay / Google Pay)', 'Whop International'],
  INR: ['Whop Checkout (International Card)', 'Whop PayPal'],
};

export const WHATSAPP_URL =
  'https://wa.me/923411182484?text=Hello%20Zenvora%2C%20I%20would%20like%20help%20with%20vet%20care%20for%20my%20animal.';

export const APPROX_USD_RATE: Record<string, number> = {
  USD: 1,
  PKR: 1 / 278,
  EUR: 1.08,
  GBP: 1.27,
  AED: 0.272,
  SAR: 0.267,
  INR: 1 / 84,
};

export const ENV_WHOP_URLS: Record<PaidPlanId, string> = {
  basic: (import.meta.env.VITE_WHOP_BASIC_URL as string) || '',
  standard: (import.meta.env.VITE_WHOP_STANDARD_URL as string) || '',
  family: (import.meta.env.VITE_WHOP_FAMILY_URL as string) || '',
  farm: (import.meta.env.VITE_WHOP_FARM_URL as string) || '',
};

export const PLAN_LIMITS = {
  free: { maxAnimals: 2, consults: false, farmVisits: false, video: false },
  basic: { maxAnimals: 1, consults: true, farmVisits: false, video: false },
  standard: { maxAnimals: 3, consults: true, farmVisits: false, video: false },
  family: { maxAnimals: 6, consults: true, farmVisits: false, video: true },
  farm: { maxAnimals: 200, consults: true, farmVisits: true, video: true },
};

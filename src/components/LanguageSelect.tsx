import React from 'react';
import { Globe } from 'lucide-react';
import { LANGUAGE_OPTIONS } from '../lib/portalI18n';
import type { Language } from '../lib/types';

interface LanguageSelectProps {
  value: Language;
  onChange: (lang: Language) => void;
  variant?: 'hero' | 'dark' | 'light';
}

export const LanguageSelect: React.FC<LanguageSelectProps> = ({
  value,
  onChange,
  variant = 'light',
}) => {
  const containerClass =
    variant === 'hero'
      ? 'inline-flex items-center gap-1.5 bg-black/20 hover:bg-black/30 text-white rounded-full px-3 py-1.5 border border-white/25 transition-colors'
      : variant === 'dark'
        ? 'inline-flex items-center gap-1.5 bg-white/10 hover:bg-white/15 text-white rounded-full px-3 py-1.5 border border-white/15 transition-colors'
        : 'inline-flex items-center gap-1.5 bg-[#eceae1] hover:bg-[#e3e1d6] text-[#22251d] rounded-full px-3 py-1.5 border border-[#22251d]/10 transition-colors';

  const iconClass =
    variant === 'light' ? 'w-3.5 h-3.5 text-[#6f8c30] shrink-0' : 'w-3.5 h-3.5 text-white/80 shrink-0';

  return (
    <label className={containerClass}>
      <Globe className={iconClass} />
      <span className="sr-only">Language</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as Language)}
        className="bg-transparent text-xs font-medium focus:outline-none cursor-pointer pr-1"
      >
        {LANGUAGE_OPTIONS.map((opt) => (
          <option key={opt.code} value={opt.code} className="text-[#22251d] bg-white">
            {opt.label}
          </option>
        ))}
      </select>
    </label>
  );
};

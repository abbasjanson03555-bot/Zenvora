import React, { useState } from 'react';
import { PawPrint } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = '',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#8c9678] via-[#798465] to-[#5f694e] text-[#f4f3ec] p-6 ${className}`}
      >
        <PawPrint className="w-8 h-8 opacity-75 mb-2" strokeWidth={1.6} />
        <span className="text-xs font-medium tracking-wide opacity-90 text-center">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

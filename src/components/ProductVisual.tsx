import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { TOTE_IMAGE } from '../data/seedData';

interface ProductVisualProps {
  src: string;
  alt: string;
  className?: string;
  filter?: string;
}

export function ProductVisual({ src, alt, className = '', filter }: ProductVisualProps) {
  const [hasError, setHasError] = useState(false);

  const resolvedSrc = src === 'svg:tote' ? TOTE_IMAGE : src;

  if (!resolvedSrc || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#f4f4f2] text-neutral-500 ${className}`}
      >
        <ShoppingBag className="h-7 w-7 stroke-[1.25]" />
        <span className="line-clamp-1 px-4 text-center text-[11px] uppercase tracking-[0.12em]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#f4f4f2] ${className}`}>
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setHasError(true)}
        style={filter ? { filter } : undefined}
        className="h-full w-full object-cover object-center transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
    </div>
  );
}

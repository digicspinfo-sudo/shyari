import { BRAND_LOGO_PATH } from '../data/templates';

interface BrandEmblemProps {
  size?: number;
  className?: string;
}

/**
 * Cleanly crops the golden stacked-frame quill emblem from the user-provided
 * ShayariFrame logo image, omitting the bottom wordmark and corner mark.
 */
export function BrandEmblem({ size = 34, className = '' }: BrandEmblemProps) {
  return (
    <span
      className={`relative inline-block shrink-0 overflow-hidden rounded-lg border border-[#E0BA6F]/30 bg-[#0B0E14] ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={BRAND_LOGO_PATH}
        alt="ShayariFrame logo"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[196%] w-[196%] max-w-none -translate-x-[49.5%] -translate-y-[44%] object-cover"
      />
    </span>
  );
}

interface BrandWordmarkProps {
  emblemSize?: number;
  textClassName?: string;
  inverted?: boolean;
}

export function BrandWordmark({
  emblemSize = 34,
  textClassName = 'text-xl',
  inverted = false,
}: BrandWordmarkProps) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap">
      <BrandEmblem size={emblemSize} />
      <span
        className={`font-poetry font-bold tracking-tight ${textClassName} ${
          inverted ? 'text-[#12110E]' : 'text-gold-gradient'
        }`}
      >
        ShayariFrame
      </span>
    </span>
  );
}

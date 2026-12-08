interface BrandMarkProps {
  className?: string;
}

/**
 * Elbasni logo mark — a volt tee on a dark tile, matching the app icon
 * (`src/app/icon.svg`). Pure SVG so it stays crisp at every size.
 */
export function BrandMark({ className = 'h-9 w-9' }: BrandMarkProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} role="img" aria-label="Elbasni">
      <rect width="64" height="64" rx="16" fill="#101014" />
      <path
        d="M23 15 L11 21 L16 31 L20 27.5 V49 H44 V27.5 L48 31 L53 21 L41 15 Q37 22 32 22 Q27 22 23 15 Z"
        fill="#c6f23c"
      />
      <circle cx="32" cy="38" r="3" fill="#101014" />
    </svg>
  );
}

interface BrandMarkProps {
  className?: string;
}

/**
 * Custom hand-brushed street-style wordmark for "Ocong Ku"
 * Uses currentColor so it automatically adapts cleanly to Light and Dark modes.
 */
export function BrandMark({ className = 'w-full max-w-[146px] h-auto' }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 210 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Ocong Ku Store"
      role="img"
    >
      <path
        d="M8 53C42 46 88 38 142 35C166 33.5 186 33 198 34"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        opacity="0.92"
      />
      <path
        d="M27 21C16 25 11 40 14 54C16 64 26 66 35 58C44 50 45 33 38 24C34 19 29 19 24 22"
        stroke="currentColor"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M68 25C58 24 50 34 50 46C50 56 57 62 68 56"
        stroke="currentColor"
        strokeWidth="6.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M85 26C77 30 74 41 76 50C78 57 86 58 92 52C98 46 98 34 92 27C89 24 85 24 82 26"
        stroke="currentColor"
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M107 54L112 24L124 53L131 21"
        stroke="currentColor"
        strokeWidth="6.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M158 25C148 22 138 30 137 42C136 53 144 58 153 53C159 50 162 43 162 38L149 41M161 38L155 72C153 79 144 82 136 77"
        stroke="currentColor"
        strokeWidth="6.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M174 12L169 57M187 24L172 41L185 56"
        stroke="currentColor"
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M192 28C190 40 190 50 196 51C201 52 204 42 205 27C205 42 202 68 197 82"
        stroke="currentColor"
        strokeWidth="5.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 14C34 9 62 7 92 9"
        stroke="currentColor"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <path
        d="M52 72C79 67 110 64 140 65"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <text
        x="16"
        y="86"
        fill="currentColor"
        fontSize="10"
        fontWeight="700"
        letterSpacing="3.4"
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        STORE
      </text>
    </svg>
  );
}

interface DoodleProps {
  className?: string;
}

/** Chunky hand-drawn ticket sticker. */
export const TicketDoodle = ({
  className = '',
  fill = '#fdfbf5',
  accent = '#46c9b0',
}: DoodleProps & { fill?: string; accent?: string }) => (
  <svg
    viewBox="0 0 220 132"
    className={className}
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M30 16h160a14 14 0 0 1 14 14v20a16 16 0 0 0 0 32v20a14 14 0 0 1-14 14H30a14 14 0 0 1-14-14V82a16 16 0 0 0 0-32V30a14 14 0 0 1 14-14Z"
      fill={fill}
      stroke="#1a1712"
      strokeWidth="4"
    />
    <path d="M148 20v92" stroke="#1a1712" strokeWidth="3" strokeDasharray="7 8" />
    <path d="M30 16h100l-8 16H22V30a14 14 0 0 1 8-14Z" fill={accent} opacity="0.35" />
    <text
      x="89"
      y="76"
      fill="#1a1712"
      fontFamily="Manrope, sans-serif"
      fontSize="23"
      fontWeight="800"
      letterSpacing="1"
      textAnchor="middle"
    >
      TICKET
    </text>
    <text
      x="89"
      y="98"
      fill="#1a1712"
      fontFamily="Manrope, sans-serif"
      fontSize="9"
      fontWeight="700"
      letterSpacing="3"
      textAnchor="middle"
    >
      ADMIT ONE
    </text>
    <text
      x="184"
      y="52"
      fill="#1a1712"
      fontFamily="Manrope, sans-serif"
      fontSize="9"
      fontWeight="800"
      textAnchor="middle"
      transform="rotate(90 184 52)"
    >
      EVENTHUB
    </text>
    <path
      d="m179 86 3.2 6.8 7.3 1-5.3 5.2 1.3 7.3-6.5-3.5-6.5 3.5 1.3-7.3-5.3-5.2 7.3-1Z"
      fill="#f5c63c"
      stroke="#1a1712"
      strokeWidth="2.5"
    />
  </svg>
);

/** Calendar with a pencil, drawn like the reference doodles. */
export const CalendarDoodle = ({ className = '' }: DoodleProps) => (
  <svg viewBox="0 0 168 156" className={className} fill="none" aria-hidden="true">
    <rect x="18" y="30" width="118" height="106" rx="18" fill="#fdfbf5" stroke="#1a1712" strokeWidth="4" />
    <path d="M18 54a18 18 0 0 1 18-18h82a18 18 0 0 1 18 18v10H18V54Z" fill="#ef5b45" stroke="#1a1712" strokeWidth="4" />
    <rect x="42" y="16" width="10" height="30" rx="5" fill="#1a1712" />
    <rect x="102" y="16" width="10" height="30" rx="5" fill="#1a1712" />
    {[
      [38, 82, '#46c9b0'],
      [66, 82, '#f5c63c'],
      [94, 82, '#c4e86a'],
      [38, 110, '#f5c63c'],
      [66, 110, '#6c5ce7'],
    ].map(([x, y, color]) => (
      <rect key={`${x}-${y}`} x={Number(x)} y={Number(y)} width="18" height="16" rx="5" fill={String(color)} stroke="#1a1712" strokeWidth="2.5" />
    ))}
    <g transform="rotate(38 128 108)">
      <rect x="118" y="66" width="16" height="66" rx="4" fill="#f5c63c" stroke="#1a1712" strokeWidth="3.5" />
      <path d="M118 132h16l-8 14-8-14Z" fill="#fdfbf5" stroke="#1a1712" strokeWidth="3.5" />
      <path d="M118 66h16v12h-16z" fill="#ef5b45" stroke="#1a1712" strokeWidth="3.5" />
    </g>
    <path d="m146 34 2.6 5.6 6 0.8-4.4 4.3 1.1 6-5.3-3-5.3 3 1.1-6-4.4-4.3 6-0.8Z" fill="#f5c63c" stroke="#1a1712" strokeWidth="2.5" />
  </svg>
);

/** Starburst price sticker ("BUY TIX!", "SOLD OUT", ...). */
export const StickerDoodle = ({
  className = '',
  label = 'BUY',
  sublabel = 'TIX!',
  tone = '#ef5b45',
}: DoodleProps & { label?: string; sublabel?: string; tone?: string }) => (
  <svg viewBox="-4 -4 156 156" className={className} fill="none" aria-hidden="true">
    <path
      d="M74 6 87 25 109 14 110 38 133 37 123 58 143 68 125 82 137 100 113 101 116 125 94 114 85 136 70 119 54 135 46 113 24 123 27 99 4 97 17 79 0 66 21 56 12 35 36 38 39 14 60 26Z"
      fill={tone}
      stroke="#1a1712"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <text
      x="72"
      y="68"
      fill="#1a1712"
      fontFamily="Manrope, sans-serif"
      fontSize="20"
      fontWeight="800"
      textAnchor="middle"
    >
      {label}
    </text>
    <text
      x="72"
      y="92"
      fill="#1a1712"
      fontFamily="Manrope, sans-serif"
      fontSize="20"
      fontWeight="800"
      textAnchor="middle"
    >
      {sublabel}
    </text>
  </svg>
);

/** Megaphone doodle for the right side of the hero. */
export const MegaphoneDoodle = ({ className = '' }: DoodleProps) => (
  <svg viewBox="0 0 200 160" className={className} fill="none" aria-hidden="true">
    <path d="M32 68 128 24c10-5 22 2 22 14v62c0 12-12 19-22 14L32 90c-9-4-9-18 0-22Z" fill="#46c9b0" stroke="#1a1712" strokeWidth="4" />
    <path d="m128 24 20-10c8-4 18 2 18 12v88c0 10-10 16-18 12l-20-10V24Z" fill="#f5c63c" stroke="#1a1712" strokeWidth="4" />
    <rect x="46" y="88" width="26" height="38" rx="12" transform="rotate(12 46 88)" fill="#fdfbf5" stroke="#1a1712" strokeWidth="4" />
    <path d="M84 56c-8 6-8 22 0 28" stroke="#1a1712" strokeWidth="4" strokeLinecap="round" />
    <path d="M98 44c-14 12-14 40 0 52" stroke="#1a1712" strokeWidth="4" strokeLinecap="round" />
    <path d="m170 38 6 6m-8 30 8 2m-24-60 2-8" stroke="#1a1712" strokeWidth="4" strokeLinecap="round" />
    <path d="m174 84 3.4 7.2 7.9 1.1-5.7 5.5 1.4 7.8-7-3.8-7 3.8 1.4-7.8-5.7-5.5 7.9-1.1Z" fill="#ef5b45" stroke="#1a1712" strokeWidth="2.5" />
    <circle cx="182" cy="20" r="5" fill="#6c5ce7" stroke="#1a1712" strokeWidth="2.5" />
  </svg>
);

/** Small sparkle cluster. */
export const SparkDoodle = ({ className = '' }: DoodleProps) => (
  <svg viewBox="0 0 90 90" className={className} fill="none" aria-hidden="true">
    <path d="M45 6c3 18 9 24 27 27-18 3-24 9-27 27-3-18-9-24-27-27 18-3 24-9 27-27Z" fill="#fdfbf5" stroke="#1a1712" strokeWidth="3" />
    <path d="M76 54c1.4 8 4 10.6 12 12-8 1.4-10.6 4-12 12-1.4-8-4-10.6-12-12 8-1.4 10.6-4 12-12Z" fill="#f5c63c" stroke="#1a1712" strokeWidth="2.5" />
  </svg>
);

export const Squiggle = ({ className = '' }: DoodleProps) => (
  <svg
    viewBox="0 0 220 24"
    className={className}
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
  >
    <path
      d="M4 15c24-11 44-11 68 0s44 11 68 0 44-11 76 0"
      stroke="currentColor"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
  </svg>
);

const CROWD = Array.from({ length: 30 }, (_, index) => {
  const x = index * 52 + (index % 2 === 0 ? 6 : -4);
  const lift = [0, 6, 2, 9, 4][index % 5];
  const scale = 0.82 + (index % 4) * 0.07;
  return { x, lift, scale };
});

/** Repeating crowd silhouette for the bottom of the hero and the footer. */
export const CrowdSilhouette = ({ className = '' }: DoodleProps) => (
  <svg
    viewBox="0 0 1560 150"
    preserveAspectRatio="none"
    className={className}
    fill="currentColor"
    aria-hidden="true"
  >
    {CROWD.map(({ x, lift, scale }, index) => (
      <g key={index} transform={`translate(${x} ${86 - lift}) scale(${scale})`}>
        <circle cx="0" cy="-34" r="10" />
        <path d="M-16-12c0-10 7-17 16-17s16 7 16 17v34H-16V-12Z" />
        <path d="M-14-8-26-38c-2-6 6-9 9-3l12 26-9 7Zm28 0 12-30c2-6-6-9-9-3l-12 26 9 7Z" />
      </g>
    ))}
    {CROWD.map(({ x, lift, scale }, index) => (
      <g key={`back-${index}`} transform={`translate(${x + 26} ${64 - lift * 0.6}) scale(${scale * 0.78})`} opacity="0.55">
        <circle cx="0" cy="-34" r="10" />
        <path d="M-16-12c0-10 7-17 16-17s16 7 16 17v34H-16V-12Z" />
        <path d="M-14-8-26-38c-2-6 6-9 9-3l12 26-9 7Zm28 0 12-30c2-6-6-9-9-3l-12 26 9 7Z" />
      </g>
    ))}
  </svg>
);

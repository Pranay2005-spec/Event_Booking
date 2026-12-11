import {
  BriefcaseBusiness,
  Cpu,
  Drama,
  Music2,
  Sparkles,
  Trophy,
  UtensilsCrossed,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

interface ArtworkTheme {
  bg: string;
  accent: string;
  icon: LucideIcon;
  label: string;
}

const themes: Record<string, ArtworkTheme> = {
  concert: { bg: '#f6c945', accent: '#ef5b45', icon: Music2, label: 'Live music' },
  conference: { bg: '#9bded4', accent: '#6c5ce7', icon: Cpu, label: 'Big ideas' },
  sports: { bg: '#c9eb75', accent: '#ef5b45', icon: Trophy, label: 'Game day' },
  theatre: { bg: '#f6a8a0', accent: '#6c5ce7', icon: Drama, label: 'On stage' },
  food: { bg: '#f8c98b', accent: '#ef5b45', icon: UtensilsCrossed, label: 'Good eats' },
  workshop: { bg: '#c9c2f2', accent: '#f5c63c', icon: Sparkles, label: 'Hands on' },
  business: { bg: '#c9c2f2', accent: '#f5c63c', icon: BriefcaseBusiness, label: 'Networking' },
  default: { bg: '#f6c945', accent: '#46c9b0', icon: Sparkles, label: 'Something fun' },
};

const getTheme = (category: string): ArtworkTheme => {
  const normalized = category.toLowerCase();
  if (normalized.includes('concert') || normalized.includes('music')) return themes.concert;
  if (normalized.includes('conference') || normalized.includes('tech')) return themes.conference;
  if (normalized.includes('sport')) return themes.sports;
  if (normalized.includes('theatre') || normalized.includes('comedy')) return themes.theatre;
  if (normalized.includes('food')) return themes.food;
  if (normalized.includes('workshop')) return themes.workshop;
  if (normalized.includes('business')) return themes.business;
  return themes.default;
};

interface CategoryArtworkProps {
  category: string;
  code?: string;
  className?: string;
  compact?: boolean;
}

export const CategoryArtwork = ({
  category,
  className = '',
  compact = false,
}: CategoryArtworkProps) => {
  const theme = getTheme(category);
  const Icon = theme.icon;
  const iconSize = compact ? 'h-10 w-10' : 'h-14 w-14';
  const badgeSize = compact ? 'h-20 w-20' : 'h-24 w-24';

  return (
    <div
      className={`relative isolate overflow-hidden ${className}`}
      style={{ backgroundColor: theme.bg }}
      aria-hidden="true"
    >
      <div className="dot-grid absolute inset-0 opacity-25" />

      <svg
        viewBox="0 0 400 220"
        className="absolute inset-0 h-full w-full"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <path
          d="M-30 178C50 96 118 210 196 140s138-54 232 14"
          stroke="#1a1712"
          strokeOpacity="0.22"
          strokeWidth="3"
          strokeDasharray="2 10"
        />
        <circle cx="336" cy="44" r="66" stroke="#1a1712" strokeOpacity="0.2" strokeWidth="3" strokeDasharray="6 9" />
        <circle cx="56" cy="28" r="26" stroke="#1a1712" strokeOpacity="0.18" strokeWidth="3" />
      </svg>

      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className={`grid ${badgeSize} -rotate-6 place-items-center rounded-full border-[3px] border-ink bg-white shadow-[4px_5px_0_#1a1712]`}
        >
          <Icon className={`${iconSize} text-ink`} strokeWidth={1.7} />
        </div>
      </div>

      {/* mini ticket tucked into the corner */}
      <div
        className={`absolute ${compact ? 'bottom-3 right-3 h-12 w-24' : 'bottom-3 right-3 h-12 w-20'} rotate-[-7deg] rounded-lg border-[3px] border-ink px-2 py-1 shadow-[3px_4px_0_#1a1712]`}
        style={{ backgroundColor: theme.accent }}
      >
        <p className="text-[6px] font-extrabold uppercase tracking-[0.14em] text-ink/75">Admit one</p>
        <p className={`${compact ? 'text-[11px]' : 'text-[10px]'} font-extrabold leading-tight text-ink`}>EVENTHUB</p>
        <p className="text-[6px] font-bold uppercase tracking-[0.1em] text-ink/70">{theme.label}</p>
      </div>

      <Sparkle className="absolute right-5 top-5 h-6 w-6" />
      <Sparkle className="absolute bottom-6 left-5 h-4 w-4 opacity-80" />
    </div>
  );
};

const Sparkle = ({ className = '' }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
    <path
      d="M12 1.5c.9 5.4 3 7.5 8.4 8.4-5.4.9-7.5 3-8.4 8.4-.9-5.4-3-7.5-8.4-8.4 5.4-.9 7.5-3 8.4-8.4Z"
      fill="#fdfbf5"
      stroke="#1a1712"
      strokeWidth="1.6"
    />
  </svg>
);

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

export interface CategoryNavItem {
  value: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

/**
 * Single source of truth for event categories:
 * used by the search select and the side rail category icons.
 */
export const categoryNav: CategoryNavItem[] = [
  { value: 'Concert', label: 'Music concerts', icon: Music2, color: '#ef5b45' },
  { value: 'Theatre', label: 'Theatre & arts', icon: Drama, color: '#6c5ce7' },
  { value: 'Sports', label: 'Sports events', icon: Trophy, color: '#1f8a7a' },
  { value: 'Food', label: 'Food & festivals', icon: UtensilsCrossed, color: '#e9ae1b' },
  { value: 'Conference', label: 'Conferences', icon: Cpu, color: '#2f7f75' },
  { value: 'Workshop', label: 'Workshops', icon: Sparkles, color: '#ef5b45' },
  { value: 'Business', label: 'Business meets', icon: BriefcaseBusiness, color: '#6c5ce7' },
];

export const categories = categoryNav.map((category) => category.value);

import {
  Activity, Anchor, BedDouble, BookOpen, Bird, Briefcase, CloudLightning, CloudRain, Compass, Cross, Feather, Flag, Flame,
  Gift, Handshake, Heart, Hourglass, House, Leaf, Moon, Mountain, RefreshCw, Scale, Shield, Signpost, Sparkles,
  Sprout, Star, Sun, Sunrise, Target, Trophy, Undo2, User, Users, Wind, Zap, type LucideIcon,
} from 'lucide-react';
import type { IconName } from '@/types/content';

const MAP: Record<IconName, LucideIcon> = {
  'cloud-rain': CloudRain,
  user: User,
  shield: Shield,
  wind: Wind,
  sprout: Sprout,
  heart: Heart,
  flag: Flag,
  mountain: Mountain,
  sunrise: Sunrise,
  flame: Flame,
  zap: Zap,
  undo: Undo2,
  scale: Scale,
  refresh: RefreshCw,
  handshake: Handshake,
  'cloud-lightning': CloudLightning,
  star: Star,
  sun: Sun,
  sparkles: Sparkles,
  signpost: Signpost,
  feather: Feather,
  moon: Moon,
  bed: BedDouble,
  trophy: Trophy,
  'book-open': BookOpen,
  target: Target,
  home: House,
  users: Users,
  gift: Gift,
  activity: Activity,
  compass: Compass,
  anchor: Anchor,
  hourglass: Hourglass,
  leaf: Leaf,
  cross: Cross,
  dove: Bird,
  candle: Flame,
  briefcase: Briefcase,
};

export function ContentIcon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  const Icon = MAP[name] ?? Sparkles;
  return <Icon className={className} strokeWidth={1.6} aria-hidden="true" />;
}

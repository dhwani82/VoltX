import { Ionicons } from '@expo/vector-icons';

import type { SummonStatus } from '../../types/summon';
import type { StatusPillTone } from '../StatusPill';

export type SummonHeaderPill = {
  tone: StatusPillTone;
  icon: keyof typeof Ionicons.glyphMap;
};

export function getSummonHeaderPill(status: SummonStatus): SummonHeaderPill {
  switch (status) {
    case 'idle':
      return { tone: 'neutral', icon: 'navigate-circle-outline' };
    case 'arrived':
      return { tone: 'success', icon: 'checkmark-done-outline' };
    case 'requesting':
      return { tone: 'active', icon: 'radio-outline' };
    case 'summoning':
      return { tone: 'active', icon: 'cloud-outline' };
    case 'approaching':
      return { tone: 'warning', icon: 'navigate-outline' };
    default:
      return { tone: 'neutral', icon: 'ellipse-outline' };
  }
}

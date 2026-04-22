import { Ionicons } from '@expo/vector-icons';

export type IonGlyph = keyof typeof Ionicons.glyphMap;

/** Outline → filled when a control tile is in its “on” state (clearer at a glance). */
const ACTIVE_ICONS: Partial<Record<string, IonGlyph>> = {
  'lock-closed-outline': 'lock-closed',
  'lock-open-outline': 'lock-open',
  'archive-outline': 'archive',
  'triangle-outline': 'triangle',
  'expand-outline': 'expand',
  'contract-outline': 'contract',
  'flash-outline': 'flash',
};

export function resolvedControlIcon(name: IonGlyph, active?: boolean): IonGlyph {
  if (!active) return name;
  return ACTIVE_ICONS[name as string] ?? name;
}

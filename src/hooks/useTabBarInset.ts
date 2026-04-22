import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tabBarScrollBottomInset } from '../navigation/tabBarTokens';

export function useTabBarInset(): number {
  const insets = useSafeAreaInsets();
  return tabBarScrollBottomInset(insets.bottom);
}

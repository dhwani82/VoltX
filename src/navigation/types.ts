import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

export type MainTabParamList = {
  Home: undefined;
  Controls: undefined;
  Profile: undefined;
};

export type HomeTabProps = BottomTabScreenProps<MainTabParamList, 'Home'>;
export type ControlsTabProps = BottomTabScreenProps<MainTabParamList, 'Controls'>;
export type ProfileTabProps = BottomTabScreenProps<MainTabParamList, 'Profile'>;

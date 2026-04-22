import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Easing, StyleSheet } from 'react-native';

import { useVehicleSimulation } from '../hooks/useVehicleSimulation';
import { ControlsScreen } from '../screens/ControlsScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { colors, spacing } from '../theme';
import { iconSizes } from '../theme/icons';

import { MainTabBar } from './MainTabBar';
import { PremiumTabBarButton } from './PremiumTabBarButton';
import { TAB_BAR_DOCK } from './tabBarTokens';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function tabIcon(routeName: keyof MainTabParamList, focused: boolean, color: string) {
  const map: Record<keyof MainTabParamList, keyof typeof Ionicons.glyphMap> = {
    Home: focused ? 'home' : 'home-outline',
    Controls: focused ? 'options' : 'options-outline',
    Profile: focused ? 'person' : 'person-outline',
  };
  return <Ionicons name={map[routeName]} size={iconSizes.tab} color={color} />;
}

export function MainTabNavigator() {
  useVehicleSimulation();

  return (
    <Tab.Navigator
      tabBar={(props) => <MainTabBar {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        safeAreaInsets: { top: 0, right: 0, bottom: 0, left: 0 },
        tabBarActiveTintColor: colors.accentPressed,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIconStyle: styles.tabIconWrap,
        tabBarStyle: [styles.tabBarMerged, { height: TAB_BAR_DOCK.navRowHeight }],
        tabBarItemStyle: styles.tabItem,
        tabBarButton: (props) => <PremiumTabBarButton {...props} />,
        tabBarIcon: ({ color, focused }) => tabIcon(route.name, focused, color),
        animation: 'fade',
        transitionSpec: {
          animation: 'timing',
          config: {
            duration: 240,
            easing: Easing.out(Easing.cubic),
          },
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="Controls" component={ControlsScreen} options={{ title: 'Controls' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  /** Merged into `BottomTabBar` — shell chrome lives in `MainTabBar`. */
  tabBarMerged: {
    backgroundColor: 'transparent',
    borderTopWidth: 0,
    borderTopColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
    position: 'relative',
  },
  tabItem: {
    paddingVertical: 0,
    justifyContent: 'center',
  },
  tabIconWrap: {
    marginTop: 0,
    marginBottom: spacing.micro,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 0.65,
    marginBottom: 0,
    marginTop: 0,
  },
});

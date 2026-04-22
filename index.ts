// Reanimated 4 + worklets must initialize before other native-driven libs (see Reanimated docs).
import 'react-native-reanimated';
import 'react-native-gesture-handler';
import { registerRootComponent } from 'expo';

import App from './App';

registerRootComponent(App);

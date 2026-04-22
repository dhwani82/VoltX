import { PropsWithChildren } from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { Edge, SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout } from '../theme';

type Props = PropsWithChildren<{
  edges?: Edge[];
  padded?: boolean;
  contentStyle?: ViewStyle;
}>;

export function ScreenContainer({ children, edges = ['top', 'left', 'right'], padded = true, contentStyle }: Props) {
  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      <View
        style={[
          styles.content,
          padded && { paddingHorizontal: layout.screenPaddingX },
          contentStyle,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
});

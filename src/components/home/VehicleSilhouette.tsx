import { StyleSheet, View } from 'react-native';

import { colors, radius } from '../../theme';

/**
 * Minimal abstract side-profile — reads as “vehicle” without asset art.
 */
export function VehicleSilhouette() {
  return (
    <View style={styles.wrap} pointerEvents="none">
      <View style={styles.body}>
        <View style={styles.cabin} />
      </View>
      <View style={styles.wheels}>
        <View style={styles.wheel} />
        <View style={styles.wheel} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    opacity: 0.14,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  body: {
    position: 'relative',
    width: '88%',
    height: 36,
    borderRadius: radius.lg,
    backgroundColor: colors.textPrimary,
  },
  cabin: {
    position: 'absolute',
    right: '18%',
    top: -14,
    width: '38%',
    height: 22,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
    backgroundColor: colors.textPrimary,
  },
  wheels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '72%',
    marginTop: -6,
  },
  wheel: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.textPrimary,
  },
});

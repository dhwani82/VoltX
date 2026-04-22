import { Ionicons } from '@expo/vector-icons';
import { forwardRef, useCallback, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';

import { AppText } from '../AppText';
import { colors, hairlineBorder, layout, mergeStyles, radius, spacing } from '../../theme';

export type AuthTextFieldProps = Omit<TextInputProps, 'style'> & {
  label: string;
  error?: string;
  /** Renders visibility toggle (password fields) */
  showPasswordToggle?: boolean;
};

export const AuthTextField = forwardRef<TextInput, AuthTextFieldProps>(function AuthTextField(
  {
    label,
    error,
    value,
    onChangeText,
    secureTextEntry: secureTextEntryProp,
    showPasswordToggle,
    editable = true,
    placeholderTextColor = colors.textMuted,
    selectionColor = colors.accent,
    ...rest
  },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const secure = showPasswordToggle ? hidden : secureTextEntryProp;

  const toggleVisibility = useCallback(() => setHidden((h) => !h), []);

  return (
    <View style={styles.wrap}>
      <AppText variant="label" style={styles.label}>
        {label}
      </AppText>
      <View
        style={mergeStyles(
          styles.fieldShell,
          !!error && styles.fieldShellError,
          focused && !error && styles.fieldShellFocused,
          !editable && styles.fieldShellDisabled,
        )}
      >
        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChangeText}
          editable={editable}
          placeholderTextColor={placeholderTextColor}
          selectionColor={selectionColor}
          secureTextEntry={!!secure}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={styles.input}
          {...rest}
        />
        {showPasswordToggle ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={hidden ? 'Show password' : 'Hide password'}
            hitSlop={layout.hitSlop}
            onPress={toggleVisibility}
            style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}
          >
            <Ionicons
              name={hidden ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color={focused ? colors.textSecondary : colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="meta" style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    letterSpacing: 1.4,
    fontSize: 11,
  },
  fieldShell: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 54,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    ...hairlineBorder(colors.cardBorder),
  },
  fieldShellFocused: {
    borderColor: colors.accent,
    borderWidth: StyleSheet.hairlineWidth * 2,
    backgroundColor: colors.backgroundSecondary,
  },
  fieldShellError: {
    borderColor: colors.danger,
    borderWidth: StyleSheet.hairlineWidth * 2,
  },
  fieldShellDisabled: {
    opacity: 0.55,
  },
  input: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 16,
    letterSpacing: -0.2,
    paddingVertical: spacing.md,
    paddingRight: spacing.sm,
  },
  toggle: {
    padding: spacing.sm,
    borderRadius: radius.sm,
  },
  togglePressed: {
    opacity: 0.7,
    backgroundColor: colors.card,
  },
  error: {
    color: colors.danger,
    marginTop: spacing.xxs,
    lineHeight: 18,
  },
});

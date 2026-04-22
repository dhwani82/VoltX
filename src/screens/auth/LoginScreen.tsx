import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useRef, useState } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { AppText, PremiumCard, PrimaryButton, ScreenContainer } from '../../components';
import { AuthTextField, GhostTextButton } from '../../components/auth';
import { colors, layout, radius, spacing } from '../../theme';

import type { RootStackParamList } from '../../navigation/rootTypes';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

function isValidEmail(value: string): boolean {
  const s = value.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

export function LoginScreen({ navigation }: Props) {
  const passwordRef = useRef<TextInput>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [emailError, setEmailError] = useState<string | undefined>();
  const [passwordError, setPasswordError] = useState<string | undefined>();
  const [formError, setFormError] = useState<string | undefined>();

  const clearEmailIssues = useCallback(() => {
    setEmailError(undefined);
    setFormError(undefined);
  }, []);

  const clearPasswordIssues = useCallback(() => {
    setPasswordError(undefined);
    setFormError(undefined);
  }, []);

  const onEmailChange = useCallback(
    (t: string) => {
      setEmail(t);
      clearEmailIssues();
    },
    [clearEmailIssues],
  );

  const onPasswordChange = useCallback(
    (t: string) => {
      setPassword(t);
      clearPasswordIssues();
    },
    [clearPasswordIssues],
  );

  const validate = useCallback((): boolean => {
    let ok = true;
    if (!email.trim()) {
      setEmailError('We need your email to continue.');
      ok = false;
    } else if (!isValidEmail(email.trim())) {
      setEmailError("That email doesn't look quite right.");
      ok = false;
    }
    if (!password) {
      setPasswordError('Enter your password.');
      ok = false;
    } else if (password.length < 6) {
      setPasswordError('Use at least 6 characters for your password.');
      ok = false;
    }
    return ok;
  }, [email, password]);

  const signIn = useCallback(() => {
    Keyboard.dismiss();
    setFormError(undefined);
    if (!validate()) return;

    setLoading(true);
    const emailLower = email.trim().toLowerCase();

    setTimeout(() => {
      setLoading(false);
      if (emailLower.startsWith('fail@')) {
        setFormError("We couldn't sign you in. Double-check your details and try again.");
        return;
      }
      navigation.replace('Main');
    }, 1100);
  }, [email, navigation, password, validate]);

  const exploreDemo = useCallback(() => {
    Keyboard.dismiss();
    navigation.replace('Main');
  }, [navigation]);

  return (
    <ScreenContainer edges={['top', 'left', 'right', 'bottom']} padded={false}>
      <LinearGradient
        colors={[colors.background, colors.backgroundSecondary]}
        locations={[0, 1]}
        style={styles.atmosphere}
        pointerEvents="none"
      />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 8 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={styles.flex}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              <View style={[styles.padX, styles.brandBlock]}>
                <AppText variant="hero" style={styles.wordmark}>
                  VoltX
                </AppText>
                <AppText variant="subtitle" style={styles.lede}>
                  Sign in to your vehicle workspace.
                </AppText>
              </View>

              <View style={styles.flexSpacer} />

              <View style={styles.padX}>
                <PremiumCard variant="elevated" padded={false} style={styles.card}>
                  <View style={styles.fieldStack}>
                    <AuthTextField
                      label="Email"
                      value={email}
                      onChangeText={onEmailChange}
                      error={emailError}
                      keyboardType="email-address"
                      autoCapitalize="none"
                      autoCorrect={false}
                      autoComplete="email"
                      textContentType="emailAddress"
                      returnKeyType="next"
                      blurOnSubmit={false}
                      onSubmitEditing={() => passwordRef.current?.focus()}
                    />
                    <AuthTextField
                      ref={passwordRef}
                      label="Password"
                      value={password}
                      onChangeText={onPasswordChange}
                      error={passwordError}
                      showPasswordToggle
                      autoCapitalize="none"
                      autoComplete="password"
                      textContentType="password"
                      returnKeyType="go"
                      onSubmitEditing={signIn}
                    />
                  </View>

                  {formError ? (
                    <AppText variant="meta" style={styles.formError} accessibilityRole="alert">
                      {formError}
                    </AppText>
                  ) : null}

                  <PrimaryButton
                    label="Sign In"
                    onPress={signIn}
                    loading={loading}
                    style={styles.primary}
                  />

                  <GhostTextButton label="Explore Demo" onPress={exploreDemo} disabled={loading} />
                </PremiumCard>
              </View>
            </ScrollView>
          </View>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  atmosphere: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.55,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: spacing.section,
    paddingBottom: spacing.xxxl,
    justifyContent: 'space-between',
  },
  padX: {
    paddingHorizontal: layout.screenPaddingX,
  },
  brandBlock: {
    gap: spacing.md,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  wordmark: {
    letterSpacing: -1,
  },
  lede: {
    color: colors.textSecondary,
    fontSize: 16,
    lineHeight: 24,
    letterSpacing: -0.15,
    maxWidth: 320,
  },
  flexSpacer: {
    minHeight: spacing.xxl,
    flexGrow: 0.15,
  },
  card: {
    borderRadius: radius.xxl,
    padding: spacing.xxl,
    gap: 0,
    maxWidth: layout.maxContentWidth,
    alignSelf: 'center',
    width: '100%',
  },
  fieldStack: {
    gap: layout.stackGap,
    marginBottom: spacing.lg,
  },
  formError: {
    color: colors.danger,
    marginBottom: spacing.md,
    lineHeight: 18,
  },
  primary: {
    marginBottom: spacing.sm,
  },
});

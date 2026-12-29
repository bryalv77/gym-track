import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { radius, useTheme } from '../theme';
import {
  AppText,
  Button,
  Ionicons,
  NavBar,
  Screen,
  TextField,
} from '../ui';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { authStateChanged, clearAuthError, signInThunk } from '../store/slices/authSlice';
import { Turnstile } from '../components/Turnstile';
import { guestProfile, startSolo } from '../services/guest';
import type { AuthStackParamList } from '../navigation/types';

type LoginScreenProps = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: LoginScreenProps) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileKey, setTurnstileKey] = useState(0);

  // Tokens are single-use, so every attempt needs a new one.
  const resetTurnstile = () => {
    setTurnstileToken('');
    setTurnstileKey((key) => key + 1);
  };

  const handleSignIn = () => {
    if (!email.trim() || !password) return;
    dispatch(signInThunk({ email, password, turnstileToken })).then(resetTurnstile);
  };

  return (
    <Screen scroll maxWidth={420} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <NavBar title={t('auth.signIn')} />
      <View style={styles.header}>
        <View style={[styles.logo, { backgroundColor: colors.accent }]}>
          <Ionicons name="barbell" size={42} color={colors.onAccent} />
        </View>
        <AppText variant="largeTitle">Fitlance</AppText>
        <AppText variant="subheadline" color={colors.secondaryLabel}>
          {t('auth.tagline')}
        </AppText>
      </View>

      <View style={styles.form}>
        <TextField
          label={t('auth.email')}
          placeholder={t('auth.emailPlaceholder')}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          returnKeyType="next"
        />
        <TextField
          label={t('auth.password')}
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          returnKeyType="done"
          onSubmitEditing={handleSignIn}
        />
        <Button
          label={t('auth.forgot.link')}
          variant="plain"
          size="md"
          onPress={() => {
            dispatch(clearAuthError());
            navigation.navigate('ForgotPassword', { email });
          }}
        />
        <Turnstile key={turnstileKey} onToken={setTurnstileToken} />
        {error ? (
          <AppText variant="footnote" color={colors.systemRed}>
            {error}
          </AppText>
        ) : null}
        <Button label={t('auth.signIn')} onPress={handleSignIn} loading={loading} />
        <Button
          label={t('auth.createAccountLink')}
          variant="plain"
          size="md"
          onPress={() => {
            dispatch(clearAuthError());
            navigation.navigate('SignUp');
          }}
        />
        <Button
          label={t('guest.useWithoutAccount')}
          variant="tinted"
          size="md"
          icon="key-outline"
          onPress={() => {
            dispatch(clearAuthError());
            navigation.navigate('GuestCode');
          }}
        />
        <Button
          label={t('guest.solo.start')}
          variant="plain"
          size="md"
          icon="barbell-outline"
          onPress={async () => {
            dispatch(clearAuthError());
            await startSolo();
            dispatch(authStateChanged({ profile: guestProfile() }));
          }}
        />
        <AppText variant="footnote" color={colors.secondaryLabel} align="center">
          {t('common.freeNote')}
        </AppText>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', gap: 8, marginBottom: 32, marginTop: 8 },
  logo: {
    width: 88,
    height: 88,
    borderRadius: radius.xxl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  form: { gap: 14 },
});

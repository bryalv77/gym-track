import React, { useState } from 'react';
import { View } from 'react-native';
import { useTranslation } from 'react-i18next';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useTheme } from '../theme';
import { AppText, Button, NavBar, Screen, TextField } from '../ui';
import { Turnstile } from '../components/Turnstile';
import { authErrorMessage, requestPasswordReset, resetPassword } from '../services/auth';
import { MIN_PASSWORD_LENGTH } from '../types/api';
import type { AuthStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<AuthStackParamList, 'ForgotPassword'>;

/** Emails a 6-digit code, then trades it for a new password. */
export function ForgotPasswordScreen({ navigation, route }: Props) {
  const { colors } = useTheme();
  const { t } = useTranslation();
  const [step, setStep] = useState<'email' | 'code' | 'done'>('email');
  const [email, setEmail] = useState(route.params.email);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileKey, setTurnstileKey] = useState(0);

  const run = async (action: () => Promise<void>, next: 'code' | 'done') => {
    if (loading) return;
    setError(null);
    setLoading(true);
    try {
      await action();
      setStep(next);
    } catch (e) {
      setError(authErrorMessage(e));
    }
    setLoading(false);
    // Tokens are single-use, so every attempt needs a new one.
    setTurnstileToken('');
    setTurnstileKey((key) => key + 1);
  };

  const sendCode = () => {
    if (!email.trim()) return setError(t('auth.forgot.needEmail'));
    run(() => requestPasswordReset(email, turnstileToken), 'code');
  };

  const save = () => {
    if (!code.trim() || password.length < MIN_PASSWORD_LENGTH) {
      return setError(t('auth.forgot.needFields'));
    }
    run(() => resetPassword({ email, code, newPassword: password, turnstileToken }), 'done');
  };

  return (
    <Screen scroll maxWidth={420} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
      <NavBar title={t('auth.forgot.title')} large={false} onBack={() => navigation.goBack()} />
      <View style={{ gap: 14 }}>
        <AppText variant="subheadline" color={colors.secondaryLabel}>
          {step === 'email'
            ? t('auth.forgot.intro')
            : step === 'code'
              ? t('auth.forgot.sent', { email: email.trim() })
              : t('auth.forgot.done')}
        </AppText>

        {step === 'email' ? (
          <TextField
            label={t('auth.email')}
            placeholder={t('auth.emailPlaceholder')}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            returnKeyType="send"
            onSubmitEditing={sendCode}
          />
        ) : null}
        {step === 'code' ? (
          <>
            <TextField
              label={t('auth.forgot.code')}
              placeholder="000000"
              value={code}
              onChangeText={setCode}
              autoComplete="one-time-code"
              keyboardType="number-pad"
              maxLength={6}
            />
            <TextField
              label={t('auth.forgot.newPassword')}
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={save}
            />
          </>
        ) : null}

        {step !== 'done' ? <Turnstile key={turnstileKey} onToken={setTurnstileToken} /> : null}
        {error ? (
          <AppText variant="footnote" color={colors.systemRed}>
            {error}
          </AppText>
        ) : null}

        {step === 'email' ? (
          <Button label={t('auth.forgot.send')} onPress={sendCode} loading={loading} />
        ) : null}
        {step === 'code' ? (
          <>
            <Button label={t('auth.forgot.save')} onPress={save} loading={loading} />
            <Button label={t('auth.forgot.resend')} variant="plain" size="md" onPress={sendCode} />
          </>
        ) : null}
        {step === 'done' ? (
          <Button label={t('auth.forgot.back')} onPress={() => navigation.goBack()} />
        ) : null}
      </View>
    </Screen>
  );
}

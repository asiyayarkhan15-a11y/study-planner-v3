// src/screens/AuthScreen.js
// Login / signup with "Continue as guest" option and an API-URL pill
// at the top that goes back to onboarding (escape hatch if URL is wrong).
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, Alert, ScrollView,
  KeyboardAvoidingView, Platform, TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { colors, fonts, radii } from '../lib/theme';
import { Field, PrimaryButton } from '../components/UI';
import * as api from '../lib/api';
import { IconLink, IconMail, IconEye, IconEyeOff, IconUser } from '../lib/icons';

export default function AuthScreen({ onBackToOnboarding }) {
  const { apiUrl, signIn, startGuest } = useAuth();
  const insets = useSafeAreaInsets();
  const [mode, setMode] = useState('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email.trim() || !password) {
      Alert.alert('Missing info', 'Please fill in email and password.');
      return;
    }
    if (mode === 'signup' && !name.trim()) {
      Alert.alert('Missing info', 'Please enter your name.');
      return;
    }
    setLoading(true);
    try {
      const result = mode === 'signin'
        ? await api.login(apiUrl, { email: email.trim(), password })
        : await api.signup(apiUrl, { name: name.trim(), email: email.trim(), password });
      await signIn(result.token, result.user);
    } catch (e) {
      Alert.alert(mode === 'signin' ? 'Sign in failed' : 'Sign up failed', e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGuest() {
    Alert.alert(
      'Use guest mode?',
      'All your data will be stored on this device only. You can sign up later to sync.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue', onPress: async () => { await startGuest(); } },
      ]
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1, paddingHorizontal: 28,
          paddingTop: insets.top + 16, paddingBottom: insets.bottom + 24,
        }}
        keyboardShouldPersistTaps="handled"
      >
        {/* URL pill — escape hatch back to onboarding */}
        <Pressable style={s.urlPill} onPress={onBackToOnboarding}>
          <IconLink size={11} color={colors.inkDim} />
          <Text style={s.urlPillText} numberOfLines={1}>
            {apiUrl || 'No backend URL set'}
          </Text>
          <Text style={s.urlPillChange}>Change</Text>
        </Pressable>

        <View style={s.titleBlock}>
          <Text style={s.eyebrow}>
            {mode === 'signin' ? 'Welcome back' : 'Get started'}
          </Text>
          <Text style={s.title}>
            {mode === 'signin' ? (
              <>Pick up where{'\n'}<Text style={s.italic}>you left off.</Text></>
            ) : (
              <>Make space for{'\n'}<Text style={s.italic}>your studies.</Text></>
            )}
          </Text>
        </View>

        {mode === 'signup' && (
          <Field
            label="Name"
            placeholder="Your name"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoCorrect={false}
          />
        )}

        <Field
          label="Email"
          placeholder="you@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
        />

        <View style={{ marginTop: 14 }}>
          <Text style={s.passLbl}>Password</Text>
          <View style={s.passRow}>
            <TextInput
              style={s.passInput}
              placeholder="At least 6 characters"
              placeholderTextColor={colors.inkFaded}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPw}
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Pressable onPress={() => setShowPw(!showPw)} hitSlop={10} style={s.eyeBtn}>
              {showPw ? <IconEyeOff size={16} color={colors.inkDim} />
                      : <IconEye size={16} color={colors.inkDim} />}
            </Pressable>
          </View>
        </View>

        <View style={{ marginTop: 24 }}>
          <PrimaryButton onPress={handleSubmit} loading={loading}>
            {mode === 'signin' ? 'Sign in' : 'Create account'}
          </PrimaryButton>
        </View>

        <Pressable
          style={{ alignSelf: 'center', padding: 10, marginTop: 6 }}
          onPress={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
        >
          <Text style={s.toggle}>
            {mode === 'signin'
              ? <>Don't have one? <Text style={s.toggleEm}>Sign up</Text></>
              : <>Have an account? <Text style={s.toggleEm}>Sign in</Text></>}
          </Text>
        </Pressable>

        {/* OR divider */}
        <View style={s.divider}>
          <View style={s.divLine} />
          <Text style={s.divText}>or</Text>
          <View style={s.divLine} />
        </View>

        {/* Guest mode shortcut */}
        <Pressable style={s.guestBtn} onPress={handleGuest}>
          <View style={s.guestIcon}>
            <IconUser size={14} color={colors.inkSoft} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.guestTitle}>Continue as guest</Text>
            <Text style={s.guestSub}>No backend needed · stored on this device</Text>
          </View>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  urlPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
    marginBottom: 30,
    alignSelf: 'flex-start',
    maxWidth: '100%',
  },
  urlPillText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.inkSoft,
    flex: 1,
  },
  urlPillChange: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.accent,
  },

  titleBlock: { marginBottom: 26 },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.accent,
    marginBottom: 10,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 34,
    color: colors.ink,
    letterSpacing: -0.8,
    lineHeight: 40,
    fontWeight: '300',
  },
  italic: { fontFamily: fonts.serifItalic, color: colors.accent },

  passLbl: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.inkDim,
    marginBottom: 8,
  },
  passRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.panel,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    paddingRight: 8,
  },
  passInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 14,
    color: colors.ink,
    fontFamily: fonts.sans,
    fontSize: 15,
  },
  eyeBtn: { padding: 8 },

  toggle: {
    fontFamily: fonts.serif,
    fontSize: 14,
    color: colors.inkDim,
    textAlign: 'center',
  },
  toggleEm: { fontFamily: fonts.serifItalic, color: colors.accent },

  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginVertical: 20,
  },
  divLine: { flex: 1, height: 1, backgroundColor: colors.line },
  divText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.inkDim,
  },

  guestBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.md,
    padding: 14,
  },
  guestIcon: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.bg2,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.line,
  },
  guestTitle: {
    fontFamily: fonts.serifMedium,
    fontSize: 15,
    color: colors.ink,
  },
  guestSub: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.inkDim,
    marginTop: 2,
  },
});

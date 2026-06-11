// src/screens/OnboardingScreen.js
// 4 slides: intro, intro, mode choice (guest vs backend), API URL setup.
import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { colors, fonts, radii } from '../lib/theme';
import { Field } from '../components/UI';
import { ping } from '../lib/api';

export default function OnboardingScreen({ onDone }) {
  const { setApiUrl, startGuest } = useAuth();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState(null); // 'guest' | 'backend'
  const [url, setUrl] = useState('http://');
  const [testing, setTesting] = useState(false);

  const SLIDES = [
    {
      eyebrow: 'Welcome',
      title: 'Your quiet',
      italic: 'study sanctuary.',
      body: 'A planner built for focus — beautiful, calm, and entirely yours.',
    },
    {
      eyebrow: 'How it works',
      title: 'Plan, focus,',
      italic: 'track progress.',
      body: 'Tasks, pomodoro timers, notes, mastery tracking, and insights.',
    },
    {
      eyebrow: 'Choose your mode',
      title: 'Online or',
      italic: 'on-device?',
      body: 'Sync with a backend, or use the app fully offline. You can switch later.',
    },
    {
      eyebrow: 'Connect',
      title: 'Your backend',
      italic: 'URL.',
      body: 'Run the backend locally, then enter your computer\'s IP and port. Find it with ipconfig.',
    },
  ];

  async function handleContinue() {
    // Step 2 (mode choice) — branch based on selection
    if (step === 2) {
      if (!mode) {
        Alert.alert('Pick a mode', 'Choose online or offline before continuing.');
        return;
      }
      if (mode === 'guest') {
        await startGuest();
        onDone();
        return;
      }
      // backend → go to step 3
      setStep(3);
      return;
    }

    // Step 3 (URL setup, only reached if mode = backend)
    if (step === 3) {
      const cleaned = url.trim().replace(/\/$/, '');
      if (!cleaned || !cleaned.startsWith('http')) {
        Alert.alert('Invalid URL', 'Please enter a URL starting with http://');
        return;
      }
      setTesting(true);
      try {
        await ping(cleaned);
        await setApiUrl(cleaned);
        onDone();
      } catch (e) {
        Alert.alert(
          'Could not connect',
          `${e.message}\n\nMake sure your backend is running and your phone is on the same Wi-Fi as your computer.`
        );
      } finally {
        setTesting(false);
      }
      return;
    }

    // Steps 0, 1 — just advance
    setStep(step + 1);
  }

  const slide = SLIDES[step];

  return (
    <View style={[s.screen, { paddingTop: insets.top }]}>
      <View style={s.decor}>
        <Svg width="200" height="200" viewBox="0 0 220 220">
          <Circle cx="110" cy="110" r="100" fill="none" stroke={colors.lineBright} strokeWidth="1" />
          <Circle cx="110" cy="110" r="70" fill="none" stroke={colors.accent} strokeWidth="1" strokeDasharray="3 6" opacity="0.5" />
          <Circle cx="110" cy="110" r="40" fill="none" stroke={colors.accent} strokeWidth="1.5" />
          <Path d="M 110 30 A 80 80 0 0 1 190 110" stroke={colors.accentHot} strokeWidth="2" fill="none" strokeLinecap="round" />
        </Svg>
      </View>

      <View style={s.content}>
        <Text style={s.eyebrow}>{slide.eyebrow}</Text>
        <Text style={s.title}>
          {slide.title}
          {'\n'}
          <Text style={s.italic}>{slide.italic}</Text>
        </Text>
        <Text style={s.body}>{slide.body}</Text>

        {/* Step 2 — mode selection */}
        {step === 2 && (
          <View style={s.modeCards}>
            <Pressable
              style={[s.modeCard, mode === 'guest' && s.modeCardActive]}
              onPress={() => setMode('guest')}
            >
              <Text style={[s.modeCardTitle, mode === 'guest' && s.modeCardTitleActive]}>
                Guest mode
              </Text>
              <Text style={s.modeCardBody}>
                Everything on device. No internet, no signup, no backend needed.
              </Text>
              <View style={s.modeCardTags}>
                <Text style={s.modeTag}>Offline</Text>
                <Text style={s.modeTag}>Private</Text>
              </View>
            </Pressable>

            <Pressable
              style={[s.modeCard, mode === 'backend' && s.modeCardActive]}
              onPress={() => setMode('backend')}
            >
              <Text style={[s.modeCardTitle, mode === 'backend' && s.modeCardTitleActive]}>
                Online sync
              </Text>
              <Text style={s.modeCardBody}>
                Run the backend on your computer. Sync data, multi-user, accessible across devices.
              </Text>
              <View style={s.modeCardTags}>
                <Text style={s.modeTag}>MongoDB</Text>
                <Text style={s.modeTag}>Sync</Text>
              </View>
            </Pressable>
          </View>
        )}

        {/* Step 3 — URL input */}
        {step === 3 && (
          <Field
            label="API URL"
            placeholder="http://192.168.1.23:4000"
            value={url}
            onChangeText={setUrl}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />
        )}
      </View>

      <View style={s.footer}>
        <View style={s.dots}>
          {SLIDES.slice(0, 3).map((_, i) => (
            <View
              key={i}
              style={[
                s.dot,
                (i === step || (step === 3 && i === 2)) && s.dotActive,
              ]}
            />
          ))}
        </View>
        <Pressable
          style={({ pressed }) => [s.primaryBtn, pressed && { opacity: 0.85 }, testing && { opacity: 0.6 }]}
          onPress={handleContinue}
          disabled={testing}
        >
          <Text style={s.primaryBtnText}>
            {testing ? 'Testing…' : step === 2 && mode === 'guest' ? 'Start as guest'
              : step === 3 ? 'Test & save' : 'Continue'}
          </Text>
        </Pressable>
        {step > 0 && (
          <Pressable onPress={() => setStep(step - 1)} style={{ alignSelf: 'center', padding: 8 }}>
            <Text style={s.back}>Back</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
    paddingHorizontal: 28,
    paddingBottom: 40,
  },
  decor: { alignItems: 'center', paddingTop: 30, paddingBottom: 20 },
  content: { flex: 1 },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: colors.accent,
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 40,
    color: colors.ink,
    letterSpacing: -1,
    lineHeight: 46,
    fontWeight: '300',
  },
  italic: { fontFamily: fonts.serifItalic, color: colors.accent },
  body: {
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.inkSoft,
    lineHeight: 24,
    marginTop: 16,
  },
  modeCards: { marginTop: 24, gap: 12 },
  modeCard: {
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.lg,
    padding: 16,
  },
  modeCardActive: {
    borderColor: colors.accent,
    backgroundColor: 'rgba(232, 185, 143, 0.06)',
  },
  modeCardTitle: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.ink,
    marginBottom: 4,
  },
  modeCardTitleActive: { color: colors.accent, fontFamily: fonts.serifMediumItalic },
  modeCardBody: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.inkDim,
    lineHeight: 18,
  },
  modeCardTags: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  modeTag: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.inkDim,
    backgroundColor: 'rgba(255,255,255,0.04)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
  },
  footer: { gap: 14, marginTop: 16 },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginBottom: 4 },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.line },
  dotActive: { backgroundColor: colors.accent, width: 20 },
  primaryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  primaryBtnText: {
    fontFamily: fonts.sansBold,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.bg,
  },
  back: { fontFamily: fonts.serifItalic, fontSize: 14, color: colors.inkDim },
});

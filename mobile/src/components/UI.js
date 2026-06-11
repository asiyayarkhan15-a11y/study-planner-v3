// src/components/UI.js — shared UI building blocks (v3 dark)
import React from 'react';
import {
  View, Text, StyleSheet, Pressable, TextInput,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radii } from '../lib/theme';

export function Screen({ children, scroll = false, contentContainerStyle, keyboardAware = false, edges = true }) {
  const insets = useSafeAreaInsets();
  const topPad = edges ? insets.top : 0;

  if (keyboardAware) {
    return (
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.bg }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        {scroll ? (
          <ScrollView
            style={{ flex: 1, backgroundColor: colors.bg }}
            contentContainerStyle={[{ paddingTop: topPad }, contentContainerStyle]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={{ flex: 1, paddingTop: topPad, backgroundColor: colors.bg }}>
            {children}
          </View>
        )}
      </KeyboardAvoidingView>
    );
  }

  if (scroll) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={[{ paddingTop: topPad }, contentContainerStyle]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <View style={{ flex: 1, paddingTop: topPad, backgroundColor: colors.bg }}>
      {children}
    </View>
  );
}

export function PageHeader({ eyebrow, title, italic, right, style }) {
  return (
    <View style={[uiStyles.header, style]}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={uiStyles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={uiStyles.headerTitle}>
          {title}
          {italic ? <Text style={uiStyles.headerTitleItalic}>{' '}{italic}</Text> : null}
        </Text>
      </View>
      {right}
    </View>
  );
}

export function SectionLabel({ children, badge, more, style }) {
  return (
    <View style={[uiStyles.sectionRow, style]}>
      <Text style={uiStyles.sectionText}>{children}</Text>
      {badge ? (
        <View style={uiStyles.badge}>
          <Text style={uiStyles.badgeText}>{badge}</Text>
        </View>
      ) : null}
      <View style={uiStyles.sectionLine} />
      {more ? <Text style={uiStyles.moreText}>{more}</Text> : null}
    </View>
  );
}

export function PrimaryButton({ children, onPress, disabled, style, icon, loading }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        uiStyles.primaryBtn,
        disabled && { opacity: 0.5 },
        pressed && { opacity: 0.85 },
        style,
      ]}
    >
      {icon}
      <Text style={uiStyles.primaryBtnText}>
        {loading ? 'Please wait...' : children}
      </Text>
    </Pressable>
  );
}

export function SecondaryButton({ children, onPress, style, icon }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        uiStyles.secondaryBtn,
        pressed && { opacity: 0.7 },
        style,
      ]}
    >
      {icon}
      <Text style={uiStyles.secondaryBtnText}>{children}</Text>
    </Pressable>
  );
}

export function Field({ label, ...inputProps }) {
  return (
    <View style={{ marginTop: 14 }}>
      {label ? <Text style={uiStyles.label}>{label}</Text> : null}
      <TextInput
        style={uiStyles.input}
        placeholderTextColor={colors.inkFaded}
        {...inputProps}
      />
    </View>
  );
}

export function Card({ children, style }) {
  return <View style={[uiStyles.card, style]}>{children}</View>;
}

export function IconButton({ icon, onPress, style }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [uiStyles.iconBtn, pressed && { opacity: 0.7 }, style]}
    >
      {icon}
    </Pressable>
  );
}

export function MonoText({ children, style }) {
  return <Text style={[uiStyles.mono, style]}>{children}</Text>;
}

const uiStyles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 22,
    paddingTop: 14,
    paddingBottom: 18,
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: colors.inkDim,
    marginBottom: 6,
  },
  headerTitle: {
    fontFamily: fonts.serif,
    fontSize: 30,
    color: colors.ink,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  headerTitleItalic: {
    fontFamily: fonts.serifItalic,
    color: colors.accent,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
    marginBottom: 12,
    paddingHorizontal: 22,
  },
  sectionText: {
    fontFamily: fonts.serifItalic,
    fontSize: 14,
    color: colors.ink,
  },
  badge: {
    backgroundColor: 'rgba(232, 185, 143, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.accent,
  },
  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.line,
  },
  moreText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1,
    color: colors.inkDim,
    textTransform: 'uppercase',
  },
  primaryBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: radii.md,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: colors.bg,
    fontFamily: fonts.sansBold,
    fontSize: 13,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  secondaryBtn: {
    backgroundColor: colors.panel,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: colors.ink,
    fontFamily: fonts.sansSemi,
    fontSize: 13,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.inkDim,
    marginBottom: 8,
  },
  input: {
    backgroundColor: colors.panel,
    color: colors.ink,
    fontFamily: fonts.sans,
    fontSize: 15,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: colors.line,
  },
  card: {
    backgroundColor: colors.panel,
    borderRadius: radii.lg,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.line,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mono: {
    fontFamily: fonts.mono,
    color: colors.inkDim,
    fontSize: 11,
    letterSpacing: 0.5,
  },
});

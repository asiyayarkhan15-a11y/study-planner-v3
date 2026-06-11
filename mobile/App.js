// App.js — root: fonts, routing, tab bar with center FAB
import React, { useState, useCallback, useEffect } from 'react';
import {
  View, Text, StyleSheet, Pressable, ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as SplashScreen from 'expo-splash-screen';

import {
  useFonts,
  Fraunces_300Light, Fraunces_300Light_Italic,
  Fraunces_500Medium, Fraunces_500Medium_Italic,
} from '@expo-google-fonts/fraunces';
import {
  Inter_400Regular, Inter_500Medium,
  Inter_600SemiBold, Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  JetBrainsMono_400Regular, JetBrainsMono_500Medium,
} from '@expo-google-fonts/jetbrains-mono';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { colors, fonts, radii } from './src/lib/theme';

import OnboardingScreen from './src/screens/OnboardingScreen';
import AuthScreen from './src/screens/AuthScreen';
import HomeScreen from './src/screens/HomeScreen';
import AgendaScreen from './src/screens/AgendaScreen';
import InsightsScreen from './src/screens/InsightsScreen';
import LibraryScreen from './src/screens/LibraryScreen';
import FocusScreen from './src/screens/FocusScreen';
import ProfileScreen from './src/screens/ProfileScreen';

import QuickCapture from './src/components/QuickCapture';
import {
  IconHome, IconCalendar, IconChart, IconLibrary,
  IconPlus, IconUser,
} from './src/lib/icons';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function App() {
  const [fontsLoaded] = useFonts({
    Fraunces_300Light, Fraunces_300Light_Italic,
    Fraunces_500Medium, Fraunces_500Medium_Italic,
    Inter_400Regular, Inter_500Medium,
    Inter_600SemiBold, Inter_700Bold,
    JetBrainsMono_400Regular, JetBrainsMono_500Medium,
  });

  const onReady = useCallback(async () => {
    if (fontsLoaded) await SplashScreen.hideAsync().catch(() => {});
  }, [fontsLoaded]);

  useEffect(() => {
    if (fontsLoaded) onReady();
  }, [fontsLoaded, onReady]);

  if (!fontsLoaded) return null;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      <AuthProvider>
        <RootRouter />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

function RootRouter() {
  const { loading, apiUrl, isAuthed, isGuest } = useAuth();
  const [forceOnboarding, setForceOnboarding] = useState(false);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.accent} />
      </View>
    );
  }

  // If forced back to onboarding (from Auth or Profile)
  if (forceOnboarding) {
    return <OnboardingScreen onDone={() => setForceOnboarding(false)} />;
  }

  // No API URL set AND not a guest → onboarding
  if (!apiUrl && !isGuest) {
    return <OnboardingScreen onDone={() => {}} />;
  }

  // Not signed in and not guest → auth screen
  if (!isAuthed) {
    return <AuthScreen onBackToOnboarding={() => setForceOnboarding(true)} />;
  }

  // Authed (guest or signed in)
  return <MainApp onBackToOnboarding={() => setForceOnboarding(true)} />;
}

const TABS = [
  { key: 'home', label: 'Home', Icon: IconHome },
  { key: 'agenda', label: 'Agenda', Icon: IconCalendar },
  // FAB in the middle
  { key: 'insights', label: 'Stats', Icon: IconChart },
  { key: 'library', label: 'Library', Icon: IconLibrary },
];

function MainApp({ onBackToOnboarding }) {
  const [tab, setTab] = useState('home');
  const [captureOpen, setCaptureOpen] = useState(false);
  const [focusSession, setFocusSession] = useState(null);
  const [showProfile, setShowProfile] = useState(false);
  const insets = useSafeAreaInsets();

  // Focus mode takes over the screen
  if (focusSession) {
    return (
      <FocusScreen
        initialSubjectId={focusSession.subjectId}
        taskTitle={focusSession.taskTitle}
        onExit={() => setFocusSession(null)}
      />
    );
  }

  if (showProfile) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <ProfileScreen
          onBackToOnboarding={onBackToOnboarding}
        />
        <TabBar
          activeTab={tab}
          onTabPress={(k) => { setShowProfile(false); setTab(k); }}
          onCapturePress={() => setCaptureOpen(true)}
          onProfilePress={() => setShowProfile(false)}
          profileActive={true}
          insets={insets}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ flex: 1 }}>
        {tab === 'home' && (
          <HomeScreen
            onOpenFocus={(payload) => setFocusSession(payload || {})}
            onOpenAgenda={() => setTab('agenda')}
          />
        )}
        {tab === 'agenda' && <AgendaScreen />}
        {tab === 'insights' && <InsightsScreen />}
        {tab === 'library' && <LibraryScreen />}
      </View>

      <TabBar
        activeTab={tab}
        onTabPress={setTab}
        onCapturePress={() => setCaptureOpen(true)}
        onProfilePress={() => setShowProfile(true)}
        profileActive={false}
        insets={insets}
      />

      <QuickCapture
        visible={captureOpen}
        onClose={() => setCaptureOpen(false)}
        onCreated={() => {}}
        onStartFocus={(payload) => setFocusSession(payload || {})}
      />
    </View>
  );
}

function TabBar({ activeTab, onTabPress, onCapturePress, onProfilePress, profileActive, insets }) {
  return (
    <View style={[tb.wrap, { paddingBottom: insets.bottom + 6 }]}>
      <LinearGradient
        colors={['rgba(14,12,10,0)', colors.bg]}
        style={tb.fade}
        pointerEvents="none"
      />
      <View style={tb.bar}>
        <TabBtn
          Icon={TABS[0].Icon}
          label={TABS[0].label}
          active={activeTab === TABS[0].key && !profileActive}
          onPress={() => onTabPress(TABS[0].key)}
        />
        <TabBtn
          Icon={TABS[1].Icon}
          label={TABS[1].label}
          active={activeTab === TABS[1].key && !profileActive}
          onPress={() => onTabPress(TABS[1].key)}
        />

        {/* Center FAB */}
        <Pressable
          style={({ pressed }) => [tb.fab, pressed && { opacity: 0.9, transform: [{ scale: 0.96 }] }]}
          onPress={onCapturePress}
        >
          <LinearGradient
            colors={[colors.accent, colors.accentHot]}
            style={tb.fabGrad}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <IconPlus size={24} color={colors.bg} strokeWidth={2.5} />
          </LinearGradient>
        </Pressable>

        <TabBtn
          Icon={TABS[2].Icon}
          label={TABS[2].label}
          active={activeTab === TABS[2].key && !profileActive}
          onPress={() => onTabPress(TABS[2].key)}
        />
        <TabBtn
          Icon={profileActive ? IconUser : TABS[3].Icon}
          label={profileActive ? 'You' : TABS[3].label}
          active={(activeTab === TABS[3].key && !profileActive) || profileActive}
          onPress={profileActive ? () => onTabPress(activeTab) : () => onTabPress(TABS[3].key)}
          onLongPress={onProfilePress}
        />
      </View>
      {/* Tiny profile indicator dot */}
      <Pressable onPress={onProfilePress} hitSlop={10} style={tb.profileChip}>
        <IconUser size={11} color={profileActive ? colors.accent : colors.inkDim} />
      </Pressable>
    </View>
  );
}

function TabBtn({ Icon, label, active, onPress, onLongPress }) {
  return (
    <Pressable style={tb.btn} onPress={onPress} onLongPress={onLongPress}>
      <Icon size={20} color={active ? colors.accent : colors.inkDim} />
      <Text style={[tb.lbl, active && { color: colors.accent }]}>{label}</Text>
    </Pressable>
  );
}

const tb = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 0, right: 0, bottom: 0,
  },
  fade: {
    position: 'absolute',
    left: 0, right: 0, top: -30,
    height: 30,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: colors.bg2,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingHorizontal: 6,
    paddingTop: 8,
    minHeight: 60,
  },
  btn: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 6,
  },
  lbl: {
    fontFamily: fonts.mono,
    fontSize: 8,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.inkDim,
  },
  fab: {
    width: 56, height: 56,
    borderRadius: 28,
    marginTop: -22,
    marginHorizontal: 4,
    shadowColor: colors.accentHot,
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  fabGrad: {
    flex: 1,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.bg,
  },
  profileChip: {
    position: 'absolute',
    top: -20,
    right: 22,
    width: 32, height: 32,
    borderRadius: 16,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

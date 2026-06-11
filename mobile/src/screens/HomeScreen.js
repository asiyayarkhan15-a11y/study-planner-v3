// src/screens/HomeScreen.js — dashboard
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, RefreshControl,
} from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { colors, fonts, radii } from '../lib/theme';
import { SectionLabel } from '../components/UI';
import { IconFlame, IconCheckSquare, IconTimer, IconPlay } from '../lib/icons';

export default function HomeScreen({ onOpenFocus, onOpenAgenda }) {
  const { storage, user, isGuest } = useAuth();
  const insets = useSafeAreaInsets();
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [streak, setStreak] = useState(0);
  const [activeDays, setActiveDays] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [t, s, sj, str] = await Promise.all([
        storage.listTasks(),
        storage.listSessions(),
        storage.listSubjects(),
        storage.getStreak(),
      ]);
      setTasks(t); setSessions(s); setSubjects(sj);
      setStreak(str.streak || 0);
      setActiveDays(str.activeDays || []);
    } catch (e) {}
  }, [storage]);

  useEffect(() => { refresh(); }, [refresh]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayTasks = tasks.filter((t) => t.dueDate && t.dueDate.slice(0, 10) === todayStr);
  const doneToday = tasks.filter((t) => t.done && t.completedAt && t.completedAt.slice(0, 10) === todayStr).length;
  const totalToday = todayTasks.length;
  const pendingToday = todayTasks.filter((t) => !t.done).length;
  const progress = totalToday === 0 ? 0 : Math.round((doneToday / totalToday) * 100);

  const focusToday = sessions
    .filter((s) => s.endedAt && s.endedAt.slice(0, 10) === todayStr)
    .reduce((sum, s) => sum + (s.minutes || 0), 0);
  const focusH = Math.floor(focusToday / 60);
  const focusM = focusToday % 60;

  const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const focusYesterday = sessions
    .filter((s) => s.endedAt && s.endedAt.slice(0, 10) === yesterday)
    .reduce((sum, s) => sum + (s.minutes || 0), 0);
  const focusDelta = focusYesterday === 0 ? null : Math.round(((focusToday - focusYesterday) / focusYesterday) * 100);

  const upcoming = [...tasks]
    .filter((t) => !t.done && t.dueDate && new Date(t.dueDate).getTime() > Date.now() - 3600000)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const upNext = upcoming[0];
  const upNextDue = upNext ? new Date(upNext.dueDate) : null;
  const upNextSubject = upNext ? subjects.find((s) => s._id === upNext.subjectId) : null;

  const weekAgo = Date.now() - 7 * 86400000;
  const bySubject = subjects.map((sj) => {
    const mins = sessions
      .filter((s) => s.subjectId === sj._id && new Date(s.endedAt).getTime() > weekAgo)
      .reduce((sum, s) => sum + (s.minutes || 0), 0);
    return { ...sj, mins };
  }).sort((a, b) => b.mins - a.mins).slice(0, 4);
  const maxPulse = Math.max(60, ...bySubject.map((s) => s.mins));

  const heatmapData = buildHeatmap(activeDays, sessions);

  const greeting = greetingForHour(new Date().getHours());
  const todayDate = new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 120 }}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => { setRefreshing(true); await refresh(); setRefreshing(false); }}
          tintColor={colors.accent}
        />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={s.top}>
        <View style={{ flex: 1 }}>
          <Text style={s.eyebrow}>{todayDate}</Text>
          <Text style={s.greet}>
            {greeting}, <Text style={s.greetEm}>{user?.name?.split(' ')[0] || 'friend'}</Text>
          </Text>
        </View>
        <View style={[s.avatar, { backgroundColor: user?.avatarColor || colors.accent }]}>
          <Text style={s.avatarText}>{(user?.name || 'A').charAt(0).toUpperCase()}</Text>
        </View>
      </View>

      {isGuest && (
        <View style={s.guestBanner}>
          <Text style={s.guestBannerText}>
            <Text style={s.guestBannerEm}>Guest mode</Text> — your data is stored on this device only.
          </Text>
        </View>
      )}

      <LinearGradient
        colors={[colors.bg2, '#2A2218']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.todayHero}
      >
        <View style={s.todayGlow} />
        <View style={s.todayMeta}>
          <Text style={s.todayDate}>Today's plan</Text>
          {streak > 0 && (
            <View style={s.streakBadge}>
              <IconFlame size={11} color={colors.rust} />
              <Text style={s.streakNum}>{streak}</Text>
              <Text style={s.streakLbl}>day{streak === 1 ? '' : 's'}</Text>
            </View>
          )}
        </View>

        <Text style={s.todayStatus}>
          {totalToday === 0 ? (
            <>Nothing on{'\n'}<Text style={s.todayStatusEm}>your plate.</Text></>
          ) : (
            <>{doneToday} done, <Text style={s.todayStatusEm}>{pendingToday} still pending</Text></>
          )}
        </Text>

        {totalToday > 0 && (
          <View style={s.progressBlock}>
            <View style={s.progressRow}>
              <Text style={s.progressLbl}>Progress</Text>
              <Text style={s.progressVal}>{progress}%</Text>
            </View>
            <View style={s.progressTrack}>
              <View style={[s.progressFill, { width: `${progress}%` }]} />
            </View>
          </View>
        )}
      </LinearGradient>

      <View style={s.qstatsRow}>
        <View style={s.qstat}>
          <View style={s.qstatHead}>
            <View style={[s.qstatIcon, { backgroundColor: 'rgba(232, 185, 143, 0.1)' }]}>
              <IconTimer size={14} color={colors.accent} />
            </View>
            {focusDelta !== null && focusDelta !== 0 && (
              <Text style={[s.qstatTrend, { color: focusDelta > 0 ? colors.sage : colors.rust }]}>
                {focusDelta > 0 ? '↑' : '↓'} {Math.abs(focusDelta)}%
              </Text>
            )}
          </View>
          <Text style={s.qstatNum}>
            {focusH}h <Text style={s.qstatNumEm}>{focusM}m</Text>
          </Text>
          <Text style={s.qstatLbl}>Focus today</Text>
        </View>

        <View style={s.qstat}>
          <View style={s.qstatHead}>
            <View style={[s.qstatIcon, { backgroundColor: 'rgba(168, 196, 144, 0.1)' }]}>
              <IconCheckSquare size={14} color={colors.sage} />
            </View>
          </View>
          <Text style={s.qstatNum}>
            {doneToday}<Text style={s.qstatNumEm}>/{totalToday || 0}</Text>
          </Text>
          <Text style={s.qstatLbl}>Done today</Text>
        </View>
      </View>

      {upNext && (
        <>
          <SectionLabel
            badge={timeUntil(upNextDue)}
            more={upcoming.length > 1 ? `${upcoming.length} total` : null}
          >
            Up next
          </SectionLabel>
          <View style={s.upNext}>
            <View style={s.upNextTimeRow}>
              <Text style={s.upNextTime}>
                {upNextDue.getHours() % 12 || 12}
                <Text style={s.upNextTimeEm}>:{upNextDue.getMinutes().toString().padStart(2, '0')}</Text>
              </Text>
              <View>
                <Text style={s.upNextWhen}>{relativeWhen(upNextDue)}</Text>
                {upNextSubject && (
                  <Text style={[s.upNextSubject, { color: upNextSubject.color }]}>
                    {upNextSubject.name}
                  </Text>
                )}
              </View>
            </View>
            <Text style={s.upNextTitle}>{upNext.title}</Text>

            <View style={s.upNextActions}>
              <Pressable
                style={s.upNextBtn}
                onPress={() => onOpenFocus && onOpenFocus({ subjectId: upNext.subjectId, taskTitle: upNext.title })}
              >
                <IconPlay size={11} color={colors.bg} />
                <Text style={s.upNextBtnText}>Start focus</Text>
              </Pressable>
              <Pressable
                style={[s.upNextBtn, s.upNextBtnGhost]}
                onPress={onOpenAgenda}
              >
                <Text style={[s.upNextBtnText, { color: colors.accent }]}>See agenda</Text>
              </Pressable>
            </View>
          </View>
        </>
      )}

      <SectionLabel>Last 90 days</SectionLabel>
      <View style={s.card}>
        <View style={s.cardHead}>
          <Text style={s.cardTitle}>Consistency</Text>
          <Text style={s.cardMeta}>{activeDays.length} active days</Text>
        </View>
        <View style={s.heatGrid}>
          {heatmapData.map((cell, i) => (
            <View
              key={i}
              style={[
                s.heatCell,
                cell.level === 0 && { backgroundColor: colors.line },
                cell.level === 1 && { backgroundColor: 'rgba(232, 185, 143, 0.25)' },
                cell.level === 2 && { backgroundColor: 'rgba(232, 185, 143, 0.5)' },
                cell.level === 3 && { backgroundColor: 'rgba(232, 185, 143, 0.75)' },
                cell.level === 4 && { backgroundColor: colors.accent },
                cell.level === 5 && { backgroundColor: colors.accentHot },
              ]}
            />
          ))}
        </View>
        <View style={s.heatLegend}>
          <Text style={s.heatLegendText}>less</Text>
          <View style={s.heatLegendDots}>
            <View style={[s.heatLegendDot, { backgroundColor: colors.line }]} />
            <View style={[s.heatLegendDot, { backgroundColor: 'rgba(232, 185, 143, 0.25)' }]} />
            <View style={[s.heatLegendDot, { backgroundColor: 'rgba(232, 185, 143, 0.5)' }]} />
            <View style={[s.heatLegendDot, { backgroundColor: colors.accent }]} />
            <View style={[s.heatLegendDot, { backgroundColor: colors.accentHot }]} />
          </View>
          <Text style={s.heatLegendText}>more</Text>
        </View>
      </View>

      {bySubject.length > 0 && (
        <>
          <SectionLabel>Subject pulse</SectionLabel>
          <View style={s.card}>
            <View style={s.pulseCard}>
              <View style={s.pulseRings}>
                <PulseRings data={bySubject} max={maxPulse} />
              </View>
              <View style={s.pulseLegend}>
                {bySubject.map((sj) => (
                  <View key={sj._id} style={s.pulseRow}>
                    <View style={[s.pulseDot, { backgroundColor: sj.color }]} />
                    <Text style={s.pulseName} numberOfLines={1}>{sj.name}</Text>
                    <Text style={s.pulseVal}>{(sj.mins / 60).toFixed(1)}h</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </>
      )}

      {tasks.length === 0 && subjects.length === 0 && (
        <View style={s.emptyHint}>
          <Text style={s.emptyHintText}>
            Tap the <Text style={{ color: colors.accent, fontFamily: fonts.serifItalic }}>+</Text> button below to add your first task, note, or subject.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function greetingForHour(h) {
  if (h < 5) return 'Late night';
  if (h < 12) return 'Morning';
  if (h < 18) return 'Afternoon';
  if (h < 22) return 'Evening';
  return 'Late night';
}

function timeUntil(date) {
  const ms = date.getTime() - Date.now();
  if (ms < 0) return 'now';
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `in ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `in ${hrs}h`;
  return `in ${Math.floor(hrs / 24)}d`;
}

function relativeWhen(date) {
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const d = new Date(date); d.setHours(0, 0, 0, 0);
  const diff = Math.round((d - today) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff < 7) return date.toLocaleDateString(undefined, { weekday: 'long' });
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
}

function buildHeatmap(activeDays, sessions) {
  const days = 91;
  const setActive = new Set(activeDays);
  const perDay = {};
  for (const s of sessions) {
    if (!s.endedAt) continue;
    const k = s.endedAt.slice(0, 10);
    perDay[k] = (perDay[k] || 0) + (s.minutes || 0);
  }
  const cells = [];
  const today = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    let level = 0;
    const m = perDay[key] || 0;
    if (m > 0) {
      if (m < 20) level = 1;
      else if (m < 45) level = 2;
      else if (m < 90) level = 3;
      else if (m < 150) level = 4;
      else level = 5;
    } else if (setActive.has(key)) {
      level = 1;
    }
    cells.push({ key, level, minutes: m });
  }
  return cells;
}

function PulseRings({ data, max }) {
  const SIZE = 120;
  const STROKE = 7;
  const center = SIZE / 2;
  const radii = [50, 40, 30, 20];
  return (
    <Svg width={SIZE} height={SIZE}>
      {data.slice(0, 4).map((sj, i) => {
        const r = radii[i];
        const circ = 2 * Math.PI * r;
        const ratio = Math.min(1, sj.mins / max);
        const offset = circ * (1 - ratio);
        return (
          <React.Fragment key={sj._id}>
            <Circle cx={center} cy={center} r={r} stroke={colors.line} strokeWidth={STROKE} fill="none" />
            <Circle
              cx={center} cy={center} r={r}
              stroke={sj.color} strokeWidth={STROKE} fill="none"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              strokeLinecap="round"
              transform={`rotate(-90 ${center} ${center})`}
            />
          </React.Fragment>
        );
      })}
    </Svg>
  );
}

const s = StyleSheet.create({
  top: { paddingHorizontal: 22, paddingTop: 14, paddingBottom: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.8, textTransform: 'uppercase', color: colors.inkDim, marginBottom: 4 },
  greet: { fontFamily: fonts.serif, fontSize: 28, color: colors.ink, letterSpacing: -0.5, lineHeight: 32 },
  greetEm: { fontFamily: fonts.serifItalic, color: colors.accent },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: colors.lineBright },
  avatarText: { fontFamily: fonts.serifItalic, fontSize: 18, color: colors.bg },

  guestBanner: {
    marginHorizontal: 22,
    marginBottom: 12,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(232, 185, 143, 0.2)',
    backgroundColor: 'rgba(232, 185, 143, 0.06)',
  },
  guestBannerText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.inkDim,
    textAlign: 'center',
  },
  guestBannerEm: {
    fontFamily: fonts.serifItalic,
    color: colors.accent,
  },

  todayHero: { marginHorizontal: 22, marginTop: 8, marginBottom: 14, borderRadius: radii.xl, padding: 20, borderWidth: 1, borderColor: colors.lineBright, overflow: 'hidden' },
  todayGlow: { position: 'absolute', top: -80, right: -80, width: 200, height: 200, borderRadius: 100, backgroundColor: colors.accentHot, opacity: 0.18 },
  todayMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14 },
  todayDate: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: colors.accent },
  streakBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255, 123, 95, 0.12)', borderWidth: 1, borderColor: 'rgba(255, 123, 95, 0.3)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  streakNum: { fontFamily: fonts.serifItalic, fontSize: 13, color: colors.rust },
  streakLbl: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', color: colors.rust },
  todayStatus: { fontFamily: fonts.serif, fontSize: 22, color: colors.ink, letterSpacing: -0.5, lineHeight: 28, marginBottom: 4 },
  todayStatusEm: { fontFamily: fonts.serifItalic, color: colors.accent },
  progressBlock: { marginTop: 14 },
  progressRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 },
  progressLbl: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.inkDim },
  progressVal: { fontFamily: fonts.serif, fontSize: 14, color: colors.accent },
  progressTrack: { height: 4, backgroundColor: 'rgba(255, 255, 255, 0.06)', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.accent, borderRadius: 2 },

  qstatsRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 22, marginBottom: 16 },
  qstat: { flex: 1, backgroundColor: colors.panel, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, padding: 14 },
  qstatHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  qstatIcon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  qstatTrend: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 0.5 },
  qstatNum: { fontFamily: fonts.serif, fontSize: 26, color: colors.ink, letterSpacing: -0.5, lineHeight: 28 },
  qstatNumEm: { fontFamily: fonts.serifItalic, fontSize: 14, color: colors.accent },
  qstatLbl: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.inkDim, marginTop: 4 },

  upNext: { marginHorizontal: 22, backgroundColor: 'rgba(232, 185, 143, 0.06)', borderWidth: 1, borderColor: 'rgba(232, 185, 143, 0.2)', borderRadius: radii.lg, padding: 16, marginBottom: 16 },
  upNextTimeRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  upNextTime: { fontFamily: fonts.serif, fontSize: 32, color: colors.accent, letterSpacing: -1, lineHeight: 32 },
  upNextTimeEm: { fontFamily: fonts.serifItalic },
  upNextWhen: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.inkDim },
  upNextSubject: { fontFamily: fonts.serifItalic, fontSize: 12, marginTop: 2 },
  upNextTitle: { fontFamily: fonts.serif, fontSize: 17, color: colors.ink, lineHeight: 22, marginBottom: 12 },
  upNextActions: { flexDirection: 'row', gap: 6 },
  upNextBtn: { flex: 1, backgroundColor: colors.accent, paddingVertical: 11, borderRadius: radii.md, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  upNextBtnGhost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(232, 185, 143, 0.3)' },
  upNextBtnText: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: colors.bg, fontWeight: '700' },

  card: { marginHorizontal: 22, marginBottom: 16, backgroundColor: colors.panel, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, padding: 16 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 },
  cardTitle: { fontFamily: fonts.serifItalic, fontSize: 15, color: colors.ink },
  cardMeta: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, color: colors.inkDim, textTransform: 'uppercase' },

  heatGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 3 },
  heatCell: { width: `${(100 / 13) - 0.55}%`, aspectRatio: 1, borderRadius: 3 },
  heatLegend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6, marginTop: 12 },
  heatLegendText: { fontFamily: fonts.mono, fontSize: 8, color: colors.inkFaded, letterSpacing: 1, textTransform: 'uppercase' },
  heatLegendDots: { flexDirection: 'row', gap: 2 },
  heatLegendDot: { width: 8, height: 8, borderRadius: 2 },

  pulseCard: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  pulseRings: { width: 120, height: 120 },
  pulseLegend: { flex: 1, gap: 7 },
  pulseRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  pulseDot: { width: 8, height: 8, borderRadius: 4 },
  pulseName: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 12, color: colors.inkSoft },
  pulseVal: { fontFamily: fonts.mono, fontSize: 10, color: colors.inkDim },

  emptyHint: { marginHorizontal: 22, marginTop: 20, padding: 20, alignItems: 'center' },
  emptyHintText: { fontFamily: fonts.serif, fontSize: 14, color: colors.inkDim, textAlign: 'center', lineHeight: 22 },
});

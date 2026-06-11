// src/screens/InsightsScreen.js — stats with patterns
import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import Svg, { Path, Defs, LinearGradient as SvgLG, Stop, Circle } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { colors, fonts, radii } from '../lib/theme';
import { PageHeader } from '../components/UI';

export default function InsightsScreen() {
  const { storage } = useAuth();
  const insets = useSafeAreaInsets();
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [streak, setStreak] = useState(0);
  const [hourPattern, setHourPattern] = useState(Array(24).fill(0));
  const [refreshing, setRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [t, s, sj, str, hours] = await Promise.all([
        storage.listTasks(),
        storage.listSessions(),
        storage.listSubjects(),
        storage.getStreak(),
        storage.getHourPattern(30),
      ]);
      setTasks(t); setSessions(s); setSubjects(sj);
      setStreak(str.streak || 0);
      setHourPattern(hours.hours || Array(24).fill(0));
    } catch {}
  }, [storage]);

  useEffect(() => { refresh(); }, [refresh]);

  const now = Date.now();
  const weekAgo = now - 7 * 86400000;
  const twoWeeksAgo = now - 14 * 86400000;

  const minutesThisWeek = sessions
    .filter((s) => s.endedAt && new Date(s.endedAt).getTime() > weekAgo)
    .reduce((sum, s) => sum + (s.minutes || 0), 0);
  const minutesLastWeek = sessions
    .filter((s) => {
      if (!s.endedAt) return false;
      const t = new Date(s.endedAt).getTime();
      return t > twoWeeksAgo && t <= weekAgo;
    })
    .reduce((sum, s) => sum + (s.minutes || 0), 0);
  const weekDelta = minutesThisWeek - minutesLastWeek;
  const totalHours = Math.floor(minutesThisWeek / 60);
  const totalMins = minutesThisWeek % 60;

  const dailyMins = Array(7).fill(0);
  for (const s of sessions) {
    if (!s.endedAt) continue;
    const t = new Date(s.endedAt).getTime();
    if (t < weekAgo) continue;
    const daysAgo = Math.floor((now - t) / 86400000);
    if (daysAgo >= 0 && daysAgo < 7) dailyMins[6 - daysAgo] += s.minutes || 0;
  }
  const maxDaily = Math.max(1, ...dailyMins);

  const tasksDone = tasks.filter((t) => t.done).length;
  const tasksTotal = tasks.length;
  const completion = tasksTotal === 0 ? 0 : Math.round((tasksDone / tasksTotal) * 100);
  const sessionsCount = sessions.length;
  const avgSession = sessionsCount === 0 ? 0
    : Math.round(sessions.reduce((sum, s) => sum + (s.minutes || 0), 0) / sessionsCount);

  const maxHour = Math.max(1, ...hourPattern);
  const peakIdx = hourPattern.indexOf(maxHour);
  const peakRange = `${formatHour(peakIdx)} – ${formatHour((peakIdx + 1) % 24)}`;
  const peakTotal = hourPattern.reduce((sum, m) => sum + m, 0);
  const peakPct = peakTotal === 0 ? 0 : Math.round((maxHour / peakTotal) * 100);

  const bySubject = subjects.map((sj) => {
    const mins = sessions
      .filter((s) => s.subjectId === sj._id && new Date(s.endedAt).getTime() > weekAgo)
      .reduce((sum, s) => sum + (s.minutes || 0), 0);
    return { ...sj, mins };
  }).sort((a, b) => b.mins - a.mins);
  const maxSub = Math.max(1, ...bySubject.map((s) => s.mins));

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
      <PageHeader eyebrow="Last 7 days" title="In" italic="sights" />

      <LinearGradient
        colors={['#1F1A16', '#2A1F18']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={s.hero}
      >
        <View style={s.heroGlow} />
        <Text style={s.heroLbl}>Total focus this week</Text>
        <Text style={s.heroBig}>
          {totalHours}h <Text style={s.heroBigEm}>{totalMins}m</Text>
        </Text>
        <Text style={s.heroSub}>
          {weekDelta === 0 ? 'same as last week' :
            weekDelta > 0
              ? `+ ${Math.floor(weekDelta / 60)}h ${Math.abs(weekDelta % 60)}m vs last week`
              : `− ${Math.floor(Math.abs(weekDelta) / 60)}h ${Math.abs(weekDelta % 60)}m vs last week`}
        </Text>
        <View style={s.spark}>
          <Sparkline values={dailyMins} max={maxDaily} />
        </View>
      </LinearGradient>

      <View style={s.kpiGrid}>
        <View style={s.kpi}>
          <Text style={s.kpiLbl}>Streak</Text>
          <Text style={s.kpiVal}>{streak} <Text style={s.kpiUnit}>days</Text></Text>
        </View>
        <View style={s.kpi}>
          <Text style={s.kpiLbl}>Avg session</Text>
          <Text style={s.kpiVal}>{avgSession} <Text style={s.kpiUnit}>min</Text></Text>
        </View>
        <View style={s.kpi}>
          <Text style={s.kpiLbl}>Completion</Text>
          <Text style={s.kpiVal}>{completion}<Text style={s.kpiUnit}>%</Text></Text>
        </View>
        <View style={s.kpi}>
          <Text style={s.kpiLbl}>Tasks done</Text>
          <Text style={s.kpiVal}>{tasksDone}</Text>
        </View>
      </View>

      <View style={s.card}>
        <View style={s.cardHead}>
          <Text style={s.cardTitle}>When you focus</Text>
          <Text style={s.cardMeta}>By hour · 30 days</Text>
        </View>
        <View style={s.hourStrip}>
          {hourPattern.map((m, i) => (
            <View
              key={i}
              style={[
                s.hourBar,
                { height: `${Math.max(4, (m / maxHour) * 100)}%`, backgroundColor: hourBarColor(m, maxHour) },
              ]}
            />
          ))}
        </View>
        <View style={s.hourLabels}>
          <Text style={s.hourLabel}>12a</Text>
          <Text style={s.hourLabel}>6a</Text>
          <Text style={s.hourLabel}>12p</Text>
          <Text style={s.hourLabel}>6p</Text>
          <Text style={s.hourLabel}>12a</Text>
        </View>
        {maxHour > 0 && peakTotal > 0 && (
          <View style={s.callout}>
            <Text style={s.calloutText}>
              You peak <Text style={s.calloutEm}>{peakRange}.</Text>{' '}
              {peakPct}% of your sessions happen in this window.
            </Text>
          </View>
        )}
      </View>

      {bySubject.length > 0 && (
        <View style={s.card}>
          <View style={s.cardHead}>
            <Text style={s.cardTitle}>Subject balance</Text>
            <Text style={s.cardMeta}>Hours / week</Text>
          </View>
          <View style={{ gap: 10 }}>
            {bySubject.map((sj) => (
              <View key={sj._id}>
                <View style={s.subRow}>
                  <Text style={s.subName}>{sj.name}</Text>
                  <Text style={[s.subVal, { color: sj.color }]}>
                    {(sj.mins / 60).toFixed(1)}h
                  </Text>
                </View>
                <View style={s.subTrack}>
                  <View style={[s.subFill, { width: `${(sj.mins / maxSub) * 100}%`, backgroundColor: sj.color }]} />
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {sessions.length === 0 && (
        <View style={s.emptyWrap}>
          <Text style={s.emptyTitle}>
            No data <Text style={s.emptyEm}>yet.</Text>
          </Text>
          <Text style={s.emptyBody}>
            Run a focus session to start seeing your patterns.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function Sparkline({ values, max }) {
  if (!values.length) return null;
  const W = 300, H = 36, pad = 2;
  const stepX = (W - pad * 2) / (values.length - 1);
  const path = values.map((v, i) => {
    const x = pad + i * stepX;
    const y = H - pad - ((v / max) * (H - pad * 2));
    return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join(' ');
  const lastX = pad + (values.length - 1) * stepX;
  const lastY = H - pad - ((values[values.length - 1] / max) * (H - pad * 2));

  return (
    <Svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <Defs>
        <SvgLG id="sparkFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <Stop offset="0%" stopColor={colors.accent} stopOpacity={0.3} />
          <Stop offset="100%" stopColor={colors.accent} stopOpacity={0} />
        </SvgLG>
      </Defs>
      <Path d={`${path} L ${lastX} ${H} L ${pad} ${H} Z`} fill="url(#sparkFill)" />
      <Path d={path} stroke={colors.accent} strokeWidth={2} fill="none" strokeLinecap="round" />
      <Circle cx={lastX} cy={lastY} r={3} fill={colors.accentHot} />
    </Svg>
  );
}

function hourBarColor(m, max) {
  if (m === 0) return colors.line;
  const ratio = m / max;
  if (ratio > 0.85) return colors.accentHot;
  if (ratio > 0.6) return colors.accent;
  if (ratio > 0.3) return 'rgba(232, 185, 143, 0.5)';
  return 'rgba(232, 185, 143, 0.25)';
}

function formatHour(h) {
  if (h === 0) return '12am';
  if (h === 12) return '12pm';
  if (h < 12) return `${h}am`;
  return `${h - 12}pm`;
}

const s = StyleSheet.create({
  hero: { marginHorizontal: 22, marginBottom: 14, borderRadius: radii.xl, padding: 22, borderWidth: 1, borderColor: colors.lineBright, overflow: 'hidden' },
  heroGlow: { position: 'absolute', bottom: -50, left: -30, width: 160, height: 160, borderRadius: 80, backgroundColor: colors.accentHot, opacity: 0.18 },
  heroLbl: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: colors.accent, marginBottom: 8 },
  heroBig: { fontFamily: fonts.serif, fontSize: 44, color: colors.ink, letterSpacing: -1.5, lineHeight: 46, fontWeight: '300' },
  heroBigEm: { fontFamily: fonts.serifItalic, color: colors.accent, fontSize: 26 },
  heroSub: { fontFamily: fonts.serifItalic, fontSize: 13, color: colors.inkSoft, marginTop: 6 },
  spark: { marginTop: 14, height: 36 },

  kpiGrid: { marginHorizontal: 22, flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  kpi: { flex: 1, minWidth: '46%', backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: 14 },
  kpiLbl: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.2, color: colors.inkDim, textTransform: 'uppercase', marginBottom: 6 },
  kpiVal: { fontFamily: fonts.serif, fontSize: 24, letterSpacing: -0.5, color: colors.ink, lineHeight: 26, fontWeight: '300' },
  kpiUnit: { fontFamily: fonts.serifItalic, fontSize: 13, color: colors.accent },

  card: { marginHorizontal: 22, marginBottom: 12, backgroundColor: colors.panel, borderWidth: 1, borderColor: colors.line, borderRadius: radii.lg, padding: 16 },
  cardHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 14 },
  cardTitle: { fontFamily: fonts.serifItalic, fontSize: 15, color: colors.ink },
  cardMeta: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, color: colors.inkDim, textTransform: 'uppercase' },

  hourStrip: { flexDirection: 'row', gap: 2, alignItems: 'flex-end', height: 60 },
  hourBar: { flex: 1, borderRadius: 2, minHeight: 3 },
  hourLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  hourLabel: { fontFamily: fonts.mono, fontSize: 8, color: colors.inkFaded, letterSpacing: 0.5 },
  callout: { marginTop: 12, padding: 10, backgroundColor: 'rgba(255, 140, 90, 0.06)', borderLeftWidth: 2, borderLeftColor: colors.accentHot, borderRadius: 8 },
  calloutText: { fontFamily: fonts.serifItalic, fontSize: 13, color: colors.inkSoft, lineHeight: 18 },
  calloutEm: { color: colors.accentHot, fontFamily: fonts.serifMediumItalic },

  subRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 4 },
  subName: { fontFamily: fonts.sansMedium, fontSize: 13, color: colors.ink },
  subVal: { fontFamily: fonts.mono, fontSize: 10 },
  subTrack: { height: 4, backgroundColor: colors.line, borderRadius: 2, overflow: 'hidden' },
  subFill: { height: '100%', borderRadius: 2 },

  emptyWrap: { padding: 60, alignItems: 'center' },
  emptyTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.ink, marginBottom: 8 },
  emptyEm: { fontFamily: fonts.serifItalic, color: colors.accent },
  emptyBody: { fontFamily: fonts.sans, fontSize: 13, color: colors.inkDim, textAlign: 'center' },
});

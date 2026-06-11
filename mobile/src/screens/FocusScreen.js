// src/screens/FocusScreen.js — distraction-free focus zone
import React, { useEffect, useRef, useState, useMemo } from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgLG, Stop } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { colors, fonts, radii, pickQuote } from '../lib/theme';
import {
  IconPlay, IconPause, IconReset, IconChevronLeft,
  IconVolumeOff, IconCloud, IconCoffee, IconLeaf, IconMusic,
} from '../lib/icons';

const AMBIENT = [
  { key: 'silent', label: 'Silent', Icon: IconVolumeOff },
  { key: 'rain', label: 'Rain', Icon: IconCloud },
  { key: 'cafe', label: 'Café', Icon: IconCoffee },
  { key: 'forest', label: 'Forest', Icon: IconLeaf },
  { key: 'lofi', label: 'Lo-fi', Icon: IconMusic },
];

export default function FocusScreen({ initialSubjectId, taskTitle, onExit }) {
  const { storage } = useAuth();
  const insets = useSafeAreaInsets();

  const [workMins] = useState(25);
  const [breakMins] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);
  const [mode, setMode] = useState('work');
  const [sessionCount, setSessionCount] = useState(1);
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState(initialSubjectId || null);
  const [ambient, setAmbient] = useState('silent');
  const tickRef = useRef(null);

  const quote = useMemo(() => pickQuote(Math.floor(Date.now() / 86400000)), []);

  useEffect(() => {
    storage.listSubjects().then(setSubjects).catch(() => {});
  }, [storage]);

  useEffect(() => {
    if (!running) return;
    tickRef.current = setInterval(() => {
      setSecondsLeft((sec) => {
        if (sec <= 1) {
          clearInterval(tickRef.current);
          handleSessionEnd();
          return 0;
        }
        return sec - 1;
      });
    }, 1000);
    return () => clearInterval(tickRef.current);
  }, [running]);

  async function handleSessionEnd() {
    setRunning(false);
    if (mode === 'work') {
      try {
        await storage.logSession({ minutes: workMins, subjectId });
      } catch (e) {
        console.warn('Session log failed', e.message);
      }
      Alert.alert('Session complete', 'Take a short break.');
      setMode('break');
      setSecondsLeft(breakMins * 60);
    } else {
      Alert.alert('Break over', 'Ready for another session?');
      setMode('work');
      setSecondsLeft(workMins * 60);
      setSessionCount((c) => c + 1);
    }
  }

  function fmt(s) {
    const m = Math.floor(s / 60).toString().padStart(2, '0');
    const sec = (s % 60).toString().padStart(2, '0');
    return `${m}:${sec}`;
  }

  function reset() {
    setRunning(false);
    setSecondsLeft((mode === 'work' ? workMins : breakMins) * 60);
  }

  const totalSecs = (mode === 'work' ? workMins : breakMins) * 60;
  const progress = 1 - secondsLeft / totalSecs;
  const pctText = Math.round(progress * 100);

  const SIZE = 280;
  const STROKE = 4;
  const RADIUS = (SIZE - STROKE * 2) / 2;
  const CIRC = 2 * Math.PI * RADIUS;
  const dashOffset = CIRC * (1 - progress);

  const subj = subjects.find((sj) => sj._id === subjectId);

  return (
    <LinearGradient
      colors={['#1A1814', '#0E0C0A']}
      style={{ flex: 1 }}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
    >
      <DecorativeStars />
      <View style={[s.root, { paddingTop: insets.top }]}>
        <View style={s.topRow}>
          <Pressable style={s.exitBtn} onPress={onExit} hitSlop={10}>
            <IconChevronLeft size={14} color={colors.inkDim} />
            <Text style={s.exitText}>Exit</Text>
          </Pressable>
          <Text style={s.sessionLabel}>Session {sessionCount} of 4</Text>
        </View>

        <View style={s.quoteWrap}>
          <Text style={s.quoteText}>"{quote.text}"</Text>
          <Text style={s.quoteAuthor}>— {quote.author}</Text>
        </View>

        <View style={s.ringWrap}>
          <View style={s.ringGlow} />
          <Svg width={SIZE} height={SIZE}>
            <Defs>
              <SvgLG id="focusGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={colors.accent} />
                <Stop offset="100%" stopColor={colors.accentHot} />
              </SvgLG>
              <SvgLG id="breakGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <Stop offset="0%" stopColor={colors.sage} />
                <Stop offset="100%" stopColor="#8FB078" />
              </SvgLG>
            </Defs>
            <Circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} stroke="rgba(255,255,255,0.06)" strokeWidth={2} fill="none" />
            <Circle
              cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
              stroke={mode === 'work' ? 'url(#focusGrad)' : 'url(#breakGrad)'}
              strokeWidth={STROKE}
              fill="none"
              strokeDasharray={CIRC}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
            />
          </Svg>
          <View style={s.ringContent}>
            <View style={[s.modePill, mode === 'break' && { borderColor: colors.sage, backgroundColor: 'rgba(168, 196, 144, 0.1)' }]}>
              <View style={[s.modePillDot, mode === 'break' && { backgroundColor: colors.sage }]} />
              <Text style={[s.modePillText, mode === 'break' && { color: colors.sage }]}>
                {mode === 'work' ? 'Deep work' : 'Break'}
              </Text>
            </View>
            <Text style={s.timer}>{fmt(secondsLeft)}</Text>
            {(subj || taskTitle) && (
              <Text style={s.subject}>— {taskTitle || subj?.name} —</Text>
            )}
            <Text style={s.progress}>{pctText}% complete</Text>
          </View>
        </View>

        <View style={s.ambientRow}>
          {AMBIENT.map((a) => {
            const active = ambient === a.key;
            return (
              <Pressable
                key={a.key}
                style={[s.ambientChip, active && s.ambientChipActive]}
                onPress={() => setAmbient(a.key)}
              >
                <a.Icon size={11} color={active ? colors.accent : colors.inkDim} />
                <Text style={[s.ambientText, active && { color: colors.accent }]}>{a.label}</Text>
              </Pressable>
            );
          })}
        </View>

        {mode === 'work' && subjects.length > 0 && !taskTitle && (
          <View style={s.subjRow}>
            {subjects.slice(0, 5).map((sj) => {
              const active = subjectId === sj._id;
              return (
                <Pressable
                  key={sj._id}
                  style={[s.subjChip, active && { backgroundColor: sj.color, borderColor: sj.color }]}
                  onPress={() => setSubjectId(active ? null : sj._id)}
                >
                  <Text style={[s.subjChipText, active && { color: colors.bg }]}>{sj.name}</Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={s.controls}>
          <Pressable style={s.ctrlSec} onPress={reset}>
            <IconReset size={14} color={colors.inkSoft} />
            <Text style={s.ctrlSecText}>Reset</Text>
          </Pressable>
          <Pressable
            style={[s.ctrlPri, mode === 'break' && { backgroundColor: colors.sage }]}
            onPress={() => setRunning(!running)}
          >
            {running ? <IconPause size={14} color={colors.bg} /> : <IconPlay size={14} color={colors.bg} />}
            <Text style={s.ctrlPriText}>{running ? 'Pause' : 'Start focus'}</Text>
          </Pressable>
        </View>
      </View>
    </LinearGradient>
  );
}

function DecorativeStars() {
  const dots = [
    { top: '15%', left: '20%', size: 2 }, { top: '8%', right: '30%', size: 1 },
    { top: '12%', right: '15%', size: 2 }, { top: '25%', left: '10%', size: 1 },
    { top: '70%', left: '15%', size: 1 }, { top: '78%', right: '20%', size: 2 },
    { top: '85%', left: '50%', size: 1 }, { top: '40%', right: '8%', size: 1 },
    { top: '55%', left: '92%', size: 2 },
  ];
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {dots.map((d, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            top: d.top, left: d.left, right: d.right,
            width: d.size, height: d.size, borderRadius: d.size / 2,
            backgroundColor: i % 3 === 0 ? colors.accentHot : colors.accent,
            opacity: 0.5,
          }}
        />
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: 24, paddingBottom: 30 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, paddingBottom: 10 },
  exitBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  exitText: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.inkDim },
  sessionLabel: { fontFamily: fonts.serifItalic, fontSize: 13, color: colors.accent },
  quoteWrap: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 4, alignItems: 'center' },
  quoteText: { fontFamily: fonts.serifItalic, fontSize: 15, color: colors.inkSoft, textAlign: 'center', lineHeight: 22 },
  quoteAuthor: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: colors.inkFaded, marginTop: 8 },
  ringWrap: { width: 280, height: 280, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', marginVertical: 24, position: 'relative' },
  ringGlow: { position: 'absolute', width: 280, height: 280, borderRadius: 140, backgroundColor: colors.accentHot, opacity: 0.08 },
  ringContent: { position: 'absolute', alignItems: 'center' },
  modePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: colors.accent, backgroundColor: 'rgba(232, 185, 143, 0.1)', marginBottom: 12 },
  modePillDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: colors.accent },
  modePillText: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.accent },
  timer: { fontFamily: fonts.serif, fontWeight: '300', fontSize: 68, letterSpacing: -3, color: colors.ink, lineHeight: 70 },
  subject: { fontFamily: fonts.serifItalic, fontSize: 14, color: colors.accent, marginTop: 8, textAlign: 'center', paddingHorizontal: 20 },
  progress: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: colors.inkDim, marginTop: 10 },
  ambientRow: { flexDirection: 'row', gap: 6, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 },
  ambientChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: 'rgba(255, 255, 255, 0.04)', borderWidth: 1, borderColor: colors.line, borderRadius: 999 },
  ambientChipActive: { backgroundColor: 'rgba(232, 185, 143, 0.1)', borderColor: colors.accent },
  ambientText: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', color: colors.inkDim },
  subjRow: { flexDirection: 'row', gap: 5, flexWrap: 'wrap', justifyContent: 'center', paddingHorizontal: 16, marginBottom: 18 },
  subjChip: { paddingHorizontal: 11, paddingVertical: 6, borderRadius: 999, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.panel },
  subjChipText: { fontFamily: fonts.sansMedium, fontSize: 11, color: colors.inkSoft },
  controls: { flexDirection: 'row', gap: 10, marginTop: 'auto' },
  ctrlSec: { flex: 1, paddingVertical: 16, borderRadius: radii.lg, backgroundColor: 'rgba(255, 255, 255, 0.05)', borderWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctrlSecText: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.inkSoft },
  ctrlPri: { flex: 1.5, paddingVertical: 16, borderRadius: radii.lg, backgroundColor: colors.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  ctrlPriText: { fontFamily: fonts.mono, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: '700', color: colors.bg },
});

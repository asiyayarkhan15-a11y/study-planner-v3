// src/screens/AgendaScreen.js — week strip + hour timeline
import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable, RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { colors, fonts, radii } from '../lib/theme';
import { PageHeader, IconButton } from '../components/UI';
import { IconSearch, IconChevronLeft, IconChevronRight } from '../lib/icons';

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 6am-11pm

export default function AgendaScreen() {
  const { storage } = useAuth();
  const insets = useSafeAreaInsets();
  const [tasks, setTasks] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [weekOffset, setWeekOffset] = useState(0);
  const scrollRef = useRef(null);

  const refresh = useCallback(async () => {
    try {
      const [t, s] = await Promise.all([storage.listTasks(), storage.listSubjects()]);
      setTasks(t); setSubjects(s);
    } catch (e) { console.warn(e.message); }
  }, [storage]);

  useEffect(() => { refresh(); }, [refresh]);

  useEffect(() => {
    const now = new Date();
    if (sameDay(now, selectedDate)) {
      setTimeout(() => {
        const idx = Math.max(0, HOURS.indexOf(now.getHours()) - 1);
        scrollRef.current?.scrollTo({ y: idx * 88, animated: true });
      }, 400);
    }
  }, []);

  const week = useMemo(() => buildWeek(weekOffset), [weekOffset]);

  const dayTasks = useMemo(() => {
    const key = selectedDate.toISOString().slice(0, 10);
    return tasks.filter((t) => t.dueDate && t.dueDate.slice(0, 10) === key);
  }, [tasks, selectedDate]);

  function subjectFor(id) { return subjects.find((s) => s._id === id); }
  function tasksForHour(hour) {
    return dayTasks.filter((t) => new Date(t.dueDate).getHours() === hour);
  }

  const currentHour = new Date().getHours();
  const isToday = sameDay(new Date(), selectedDate);
  const monthLabel = `${MONTHS[selectedDate.getMonth()]} · Week ${getWeekNumber(selectedDate)}`;

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: insets.top }}>
        <PageHeader
          eyebrow={monthLabel}
          title="Your"
          italic="agenda"
          right={<IconButton icon={<IconSearch size={16} color={colors.accent} />} onPress={() => {}} />}
        />

        <View style={s.weekStripRow}>
          <Pressable onPress={() => setWeekOffset(weekOffset - 1)} hitSlop={10} style={s.weekNav}>
            <IconChevronLeft size={14} color={colors.inkDim} />
          </Pressable>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.weekStrip}>
            {week.map((d) => {
              const today = isSameDay(d, new Date());
              const selected = isSameDay(d, selectedDate);
              const count = countTasksOn(tasks, d);
              return (
                <Pressable
                  key={d.toISOString()}
                  style={[
                    s.dayPill,
                    today && !selected && s.dayPillToday,
                    selected && s.dayPillSelected,
                  ]}
                  onPress={() => setSelectedDate(d)}
                >
                  <Text style={[s.dayPillName, selected && s.dayPillNameSelected]}>
                    {WEEKDAYS[d.getDay()]}
                  </Text>
                  <Text style={[s.dayPillDate, selected && s.dayPillDateSelected]}>
                    {d.getDate()}
                  </Text>
                  <View style={s.dayPillDots}>
                    {Array.from({ length: Math.min(count, 4) }).map((_, i) => (
                      <View key={i} style={[s.dayPillDot, selected && { backgroundColor: 'rgba(14,12,10,0.6)' }]} />
                    ))}
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
          <Pressable onPress={() => setWeekOffset(weekOffset + 1)} hitSlop={10} style={s.weekNav}>
            <IconChevronRight size={14} color={colors.inkDim} />
          </Pressable>
        </View>
      </View>

      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 120, paddingTop: 8 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => { setRefreshing(true); await refresh(); setRefreshing(false); }}
            tintColor={colors.accent}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {HOURS.map((hour) => (
          <TimeRow
            key={hour}
            hour={hour}
            events={tasksForHour(hour)}
            subjectFor={subjectFor}
            isNow={isToday && hour === currentHour}
          />
        ))}

        {dayTasks.length === 0 && (
          <View style={s.emptyDay}>
            <Text style={s.emptyDayTitle}>
              No plans <Text style={s.emptyDayTitleEm}>for this day.</Text>
            </Text>
            <Text style={s.emptyDayBody}>Tap the + button to schedule something.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function TimeRow({ hour, events, subjectFor, isNow }) {
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour % 12 || 12;

  return (
    <View style={s.timeRow}>
      <View style={s.timeLabelCol}>
        <Text style={s.timeLabel}>{displayHour}</Text>
        <Text style={s.timeAmpm}>{ampm}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={s.timeLine} />
        {events.length === 0 ? (
          <View style={s.emptySlot}>
            <Text style={s.emptySlotText}>—</Text>
          </View>
        ) : (
          events.map((t) => {
            const subj = subjectFor(t.subjectId);
            return (
              <View
                key={t._id}
                style={[
                  s.event,
                  isNow && s.eventNow,
                  { borderLeftColor: subj ? subj.color : colors.accent },
                ]}
              >
                {isNow && <Text style={s.nowTag}>NOW</Text>}
                <Text style={[s.eventTitle, t.done && s.eventTitleDone]}>{t.title}</Text>
                <View style={s.eventMeta}>
                  {subj && <Text style={[s.eventSubject, { color: subj.color }]}>{subj.name}</Text>}
                  {subj && <Text style={s.eventDot}>·</Text>}
                  <Text style={s.eventTime}>
                    {new Date(t.dueDate).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                  </Text>
                  {t.priority && (
                    <>
                      <Text style={s.eventDot}>·</Text>
                      <Text style={[s.eventTime, { color: colors.rust }]}>priority</Text>
                    </>
                  )}
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];

function buildWeek(offset) {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - today.getDay() + offset * 7);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}
function isSameDay(a, b) { return a.toDateString() === b.toDateString(); }
function sameDay(a, b) { return isSameDay(a, b); }
function countTasksOn(tasks, date) {
  const key = date.toISOString().slice(0, 10);
  return tasks.filter((t) => t.dueDate && t.dueDate.slice(0, 10) === key).length;
}
function getWeekNumber(d) {
  const date = new Date(d.valueOf());
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 3 - (date.getDay() + 6) % 7);
  const week1 = new Date(date.getFullYear(), 0, 4);
  return 1 + Math.round(((date - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
}

const s = StyleSheet.create({
  weekStripRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4, marginBottom: 12 },
  weekNav: { width: 28, alignItems: 'center' },
  weekStrip: { paddingHorizontal: 8, gap: 8 },
  dayPill: { backgroundColor: colors.panel, borderRadius: radii.lg, borderWidth: 1, borderColor: colors.line, paddingVertical: 12, paddingHorizontal: 14, minWidth: 64, alignItems: 'center' },
  dayPillToday: { borderColor: colors.accent },
  dayPillSelected: { backgroundColor: colors.accent, borderColor: colors.accent },
  dayPillName: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.inkDim },
  dayPillNameSelected: { color: 'rgba(14, 12, 10, 0.7)' },
  dayPillDate: { fontFamily: fonts.serif, fontSize: 22, color: colors.ink, marginTop: 2, lineHeight: 24 },
  dayPillDateSelected: { fontFamily: fonts.serifMediumItalic, color: colors.bg },
  dayPillDots: { flexDirection: 'row', gap: 2, marginTop: 4, height: 4 },
  dayPillDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.inkFaded },

  timeRow: { flexDirection: 'row', paddingHorizontal: 22, paddingVertical: 8, minHeight: 72 },
  timeLabelCol: { width: 50, paddingTop: 4, alignItems: 'flex-end', paddingRight: 12 },
  timeLabel: { fontFamily: fonts.mono, fontSize: 13, color: colors.inkDim },
  timeAmpm: { fontFamily: fonts.mono, fontSize: 8, color: colors.inkFaded, letterSpacing: 0.5 },
  timeLine: { position: 'absolute', left: 0, top: 12, bottom: 0, width: 1, backgroundColor: colors.line },
  emptySlot: { flex: 1, paddingLeft: 12, paddingTop: 6 },
  emptySlotText: { fontFamily: fonts.serif, color: colors.inkFaded, fontSize: 14 },
  event: {
    backgroundColor: colors.panel,
    borderWidth: 1, borderColor: colors.line,
    borderLeftWidth: 3,
    borderRadius: radii.md,
    padding: 12,
    marginLeft: 12,
    marginBottom: 6,
    position: 'relative',
  },
  eventNow: { backgroundColor: 'rgba(232, 185, 143, 0.06)', borderColor: colors.accent, borderLeftColor: colors.accent },
  nowTag: { position: 'absolute', top: 10, right: 12, fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.5, color: colors.accentHot, fontWeight: '700' },
  eventTitle: { fontFamily: fonts.serif, fontSize: 15, color: colors.ink, lineHeight: 20, marginBottom: 4 },
  eventTitleDone: { textDecorationLine: 'line-through', color: colors.inkDim },
  eventMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eventSubject: { fontFamily: fonts.serifItalic, fontSize: 11 },
  eventDot: { color: colors.inkFaded, fontSize: 11 },
  eventTime: { fontFamily: fonts.mono, fontSize: 9, color: colors.inkDim, letterSpacing: 0.5 },

  emptyDay: { padding: 50, alignItems: 'center' },
  emptyDayTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.ink, marginBottom: 8 },
  emptyDayTitleEm: { fontFamily: fonts.serifItalic, color: colors.accent },
  emptyDayBody: { fontFamily: fonts.sans, fontSize: 13, color: colors.inkDim, textAlign: 'center' },
});

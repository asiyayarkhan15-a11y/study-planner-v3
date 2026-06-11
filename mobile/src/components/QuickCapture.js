// src/components/QuickCapture.js
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, Modal, Pressable, TextInput,
  Alert, ScrollView, Platform, KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useAuth } from '../context/AuthContext';
import { scheduleTaskReminder } from '../lib/notifications';
import { colors, fonts, radii } from '../lib/theme';
import {
  IconCheckSquare, IconNote, IconCalendar, IconTimer,
  IconX, IconFlame,
} from '../lib/icons';

const TYPES = [
  { key: 'task', label: 'Task', Icon: IconCheckSquare, color: colors.accent },
  { key: 'note', label: 'Note', Icon: IconNote, color: colors.blue },
  { key: 'event', label: 'Event', Icon: IconCalendar, color: colors.rust },
  { key: 'focus', label: 'Focus', Icon: IconTimer, color: colors.sage },
];

export default function QuickCapture({ visible, onClose, onCreated, onStartFocus }) {
  const { storage } = useAuth();
  const [type, setType] = useState('task');
  const [text, setText] = useState('');
  const [subjects, setSubjects] = useState([]);
  const [subjectId, setSubjectId] = useState(null);
  const [priority, setPriority] = useState(false);
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 24 * 3600 * 1000));
  const [showDate, setShowDate] = useState(false);
  const [showTime, setShowTime] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setText(''); setSubjectId(null); setPriority(false); setType('task');
    storage.listSubjects().then(setSubjects).catch(() => {});
  }, [visible, storage]);

  async function handleSave() {
    if (type === 'focus') {
      onClose();
      onStartFocus && onStartFocus({ subjectId });
      return;
    }
    if (!text.trim()) {
      Alert.alert('Add a title', 'Type a few words first.');
      return;
    }
    setSaving(true);
    try {
      if (type === 'task' || type === 'event') {
        const task = await storage.createTask({
          title: text.trim(),
          subjectId,
          priority,
          dueDate: dueDate.toISOString(),
        });
        scheduleTaskReminder(task).catch(() => {});
      } else if (type === 'note') {
        await storage.createNote({ title: text.trim(), subjectId, body: '' });
      }
      onCreated && onCreated(type);
      onClose();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally {
      setSaving(false);
    }
  }

  const placeholder = {
    task: 'e.g. Finish calculus problem set',
    note: 'e.g. Wave-particle duality summary',
    event: 'e.g. Physics lecture',
    focus: 'Pick a subject below and tap Start',
  }[type];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={s.bg}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />

        <View style={s.sheet}>
          <View style={s.grip} />

          <View style={s.titleRow}>
            <View>
              <Text style={s.title}>What's <Text style={s.titleEm}>on your mind?</Text></Text>
              <Text style={s.sub}>Pick a type · type it · save</Text>
            </View>
            <Pressable onPress={onClose} hitSlop={10}>
              <IconX size={20} color={colors.inkDim} />
            </Pressable>
          </View>

          <View style={s.typeGrid}>
            {TYPES.map((t) => {
              const active = type === t.key;
              return (
                <Pressable
                  key={t.key}
                  style={[s.typeBtn, active && { borderColor: t.color, backgroundColor: t.color + '14' }]}
                  onPress={() => setType(t.key)}
                >
                  <View style={[s.typeIcon, { backgroundColor: t.color + '22' }]}>
                    <t.Icon size={16} color={t.color} />
                  </View>
                  <Text style={[s.typeLbl, active && { color: t.color }]}>{t.label}</Text>
                </Pressable>
              );
            })}
          </View>

          {type !== 'focus' ? (
            <TextInput
              style={s.input}
              value={text}
              onChangeText={setText}
              placeholder={placeholder}
              placeholderTextColor={colors.inkFaded}
              autoFocus
              multiline
            />
          ) : (
            <View style={s.focusBox}>
              <Text style={s.focusPrompt}>
                Start a <Text style={s.focusPromptEm}>25-minute</Text> focus session
              </Text>
            </View>
          )}

          {subjects.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chipsRow}>
              <Pressable
                style={[s.chip, !subjectId && s.chipActive]}
                onPress={() => setSubjectId(null)}
              >
                <Text style={[s.chipText, !subjectId && s.chipTextActive]}>None</Text>
              </Pressable>
              {subjects.map((sj) => {
                const active = subjectId === sj._id;
                return (
                  <Pressable
                    key={sj._id}
                    style={[s.chip, active && { backgroundColor: sj.color + '22', borderColor: sj.color }]}
                    onPress={() => setSubjectId(active ? null : sj._id)}
                  >
                    <View style={[s.chipDot, { backgroundColor: sj.color }]} />
                    <Text style={[s.chipText, active && { color: sj.color }]}>{sj.name}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}

          {(type === 'task' || type === 'event') && (
            <>
              <View style={s.dateRow}>
                <Pressable style={s.dateBtn} onPress={() => setShowDate(true)}>
                  <Text style={s.dateBtnLbl}>Date</Text>
                  <Text style={s.dateBtnVal}>{dueDate.toLocaleDateString()}</Text>
                </Pressable>
                <Pressable style={s.dateBtn} onPress={() => setShowTime(true)}>
                  <Text style={s.dateBtnLbl}>Time</Text>
                  <Text style={s.dateBtnVal}>
                    {dueDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                  </Text>
                </Pressable>
              </View>

              <Pressable
                style={[s.priorityBtn, priority && s.priorityBtnActive]}
                onPress={() => setPriority(!priority)}
              >
                <IconFlame size={14} color={priority ? colors.rust : colors.inkDim} />
                <Text style={[s.priorityText, priority && { color: colors.rust }]}>
                  {priority ? 'High priority' : 'Mark as priority'}
                </Text>
              </Pressable>

              {showDate && (
                <DateTimePicker
                  value={dueDate}
                  mode="date"
                  is24Hour={false}
                  onChange={(_, selected) => {
                    setShowDate(Platform.OS === 'ios');
                    if (selected) setDueDate(selected);
                  }}
                />
              )}
              {showTime && (
                <DateTimePicker
                  value={dueDate}
                  mode="time"
                  is24Hour={false}
                  onChange={(_, selected) => {
                    setShowTime(Platform.OS === 'ios');
                    if (selected) setDueDate(selected);
                  }}
                />
              )}
            </>
          )}

          <Pressable
            style={({ pressed }) => [s.saveBtn, pressed && { opacity: 0.85 }, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
          >
            <Text style={s.saveText}>
              {saving ? 'Saving...' : type === 'focus' ? 'Start focus' : 'Save'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  bg: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.6)', justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.bg2,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderTopWidth: 1,
    borderColor: colors.lineBright,
    padding: 22,
    paddingBottom: 36,
  },
  grip: { width: 40, height: 4, backgroundColor: colors.lineBright, borderRadius: 2, alignSelf: 'center', marginBottom: 18 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 },
  title: { fontFamily: fonts.serif, fontSize: 22, color: colors.ink, letterSpacing: -0.4 },
  titleEm: { fontFamily: fonts.serifItalic, color: colors.accent },
  sub: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.inkDim, marginTop: 4 },
  typeGrid: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  typeBtn: {
    flex: 1,
    backgroundColor: colors.panel,
    borderWidth: 1, borderColor: colors.line,
    borderRadius: radii.md,
    padding: 12,
    alignItems: 'center', gap: 6,
  },
  typeIcon: { width: 30, height: 30, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  typeLbl: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', color: colors.inkSoft },
  input: {
    backgroundColor: colors.panel,
    color: colors.ink,
    fontFamily: fonts.serif,
    fontSize: 16,
    lineHeight: 22,
    borderRadius: radii.md,
    borderWidth: 1, borderColor: colors.line,
    padding: 14,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  focusBox: {
    backgroundColor: colors.panel,
    borderRadius: radii.md,
    borderWidth: 1, borderColor: colors.line,
    padding: 24,
    alignItems: 'center',
  },
  focusPrompt: { fontFamily: fonts.serif, fontSize: 16, color: colors.inkSoft, textAlign: 'center' },
  focusPromptEm: { fontFamily: fonts.serifItalic, color: colors.sage },
  chipsRow: { paddingVertical: 12, gap: 6, flexDirection: 'row' },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 11, paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1, borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  chipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  chipDot: { width: 6, height: 6, borderRadius: 3 },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.inkSoft },
  chipTextActive: { color: colors.bg },
  dateRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  dateBtn: {
    flex: 1,
    backgroundColor: colors.panel,
    borderWidth: 1, borderColor: colors.line,
    borderRadius: radii.md,
    padding: 12,
  },
  dateBtnLbl: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.inkDim, marginBottom: 2 },
  dateBtnVal: { fontFamily: fonts.serif, fontSize: 15, color: colors.ink },
  priorityBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1, borderColor: colors.line,
    backgroundColor: colors.panel,
    marginTop: 10, alignSelf: 'flex-start',
  },
  priorityBtnActive: { borderColor: colors.rust, backgroundColor: 'rgba(255, 123, 95, 0.08)' },
  priorityText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.inkDim },
  saveBtn: {
    backgroundColor: colors.accent,
    borderRadius: radii.md,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 18,
  },
  saveText: { fontFamily: fonts.sansBold, fontSize: 13, letterSpacing: 1, textTransform: 'uppercase', color: colors.bg },
});

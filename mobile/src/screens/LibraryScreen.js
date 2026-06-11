// src/screens/LibraryScreen.js
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Pressable,
  RefreshControl, Alert, TextInput, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';

import { useAuth } from '../context/AuthContext';
import { colors, fonts, radii, SUBJECT_COLORS } from '../lib/theme';
import { PageHeader, IconButton } from '../components/UI';
import {
  IconSearch, IconPlus, IconBook, IconStar, IconTrash, IconCheck, IconX,
} from '../lib/icons';

const TABS = ['All', 'Notes', 'Subjects'];

export default function LibraryScreen() {
  const { storage } = useAuth();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('All');
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const [n, sj, tp, t, sn] = await Promise.all([
        storage.listNotes(),
        storage.listSubjects(),
        storage.listTopics(),
        storage.listTasks(),
        storage.listSessions(),
      ]);
      setNotes(n); setSubjects(sj); setTopics(tp); setTasks(t); setSessions(sn);
    } catch (e) { console.warn(e.message); }
  }, [storage]);

  useEffect(() => { refresh(); }, [refresh]);

  function subjectFor(id) { return subjects.find((x) => x._id === id); }

  function filteredNotes() {
    if (!search.trim()) return notes;
    const q = search.toLowerCase();
    return notes.filter((n) => n.title?.toLowerCase().includes(q) || n.body?.toLowerCase().includes(q));
  }

  const showNotes = tab === 'All' || tab === 'Notes';
  const showSubjects = tab === 'All' || tab === 'Subjects';

  return (
    <View style={{ flex: 1, backgroundColor: colors.bg }}>
      <View style={{ paddingTop: insets.top }}>
        <PageHeader
          eyebrow={`${notes.length} notes · ${subjects.length} subjects`}
          title="Your"
          italic="library"
          right={
            <IconButton
              icon={<IconPlus size={16} color={colors.accent} />}
              onPress={() => {
                if (tab === 'Subjects') { setEditingSubject(null); setSubjectModalOpen(true); }
                else { setEditingNote(null); setNoteModalOpen(true); }
              }}
            />
          }
        />

        <View style={s.searchWrap}>
          <IconSearch size={14} color={colors.inkDim} />
          <TextInput
            style={s.searchInput}
            placeholder="Search notes…"
            placeholderTextColor={colors.inkFaded}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <View style={s.tabs}>
          {TABS.map((t) => (
            <Pressable key={t} style={[s.tab, tab === t && s.tabActive]} onPress={() => setTab(t)}>
              <Text style={[s.tabText, tab === t && s.tabTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <ScrollView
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
        {showSubjects && subjects.length > 0 && (
          <>
            {tab === 'All' && <SectionHeader title="Subjects" count={subjects.length} />}
            <SubjectsGrid
              subjects={subjects} tasks={tasks} sessions={sessions} topics={topics}
              onEdit={(sj) => { setEditingSubject(sj); setSubjectModalOpen(true); }}
            />
          </>
        )}

        {showNotes && (
          <>
            {tab === 'All' && filteredNotes().length > 0 && (
              <SectionHeader title="Recent notes" count={filteredNotes().length} />
            )}
            {filteredNotes().length === 0 && tab !== 'Subjects' ? (
              <View style={s.empty}>
                <Text style={s.emptyTitle}>
                  {search ? <>No notes <Text style={s.emptyTitleEm}>match.</Text></>
                          : <>No notes <Text style={s.emptyTitleEm}>yet.</Text></>}
                </Text>
                <Text style={s.emptyBody}>
                  {search ? 'Try a different search term.' : 'Tap + to write your first note.'}
                </Text>
              </View>
            ) : (
              <View style={{ gap: 10, paddingHorizontal: 22 }}>
                {filteredNotes().map((note) => {
                  const subj = subjectFor(note.subjectId);
                  return (
                    <Pressable
                      key={note._id}
                      style={[s.note, { borderLeftColor: subj?.color || colors.accent }]}
                      onPress={() => { setEditingNote(note); setNoteModalOpen(true); }}
                    >
                      <View style={s.noteHead}>
                        {subj && (
                          <View style={s.noteSubj}>
                            <View style={[s.noteDot, { backgroundColor: subj.color }]} />
                            <Text style={[s.noteSubjText, { color: subj.color }]}>{subj.name}</Text>
                          </View>
                        )}
                        <Text style={s.noteDate}>{relTime(note.updatedAt)}</Text>
                      </View>
                      <Text style={s.noteTitle}>{note.title}</Text>
                      {note.body ? <Text style={s.notePreview} numberOfLines={2}>{note.body}</Text> : null}
                      {note.pinned && (
                        <View style={s.notePinRow}>
                          <View style={s.notePin}>
                            <IconStar size={9} color={colors.accent} filled />
                            <Text style={s.notePinText}>Pinned</Text>
                          </View>
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </>
        )}

        {showSubjects && subjects.length === 0 && tab === 'Subjects' && (
          <View style={s.empty}>
            <Text style={s.emptyTitle}>No subjects <Text style={s.emptyTitleEm}>yet.</Text></Text>
            <Text style={s.emptyBody}>Tap + to add your first subject.</Text>
          </View>
        )}
      </ScrollView>

      <NoteEditor
        visible={noteModalOpen}
        note={editingNote}
        subjects={subjects}
        onClose={() => setNoteModalOpen(false)}
        onSaved={() => { setNoteModalOpen(false); refresh(); }}
      />
      <SubjectEditor
        visible={subjectModalOpen}
        subject={editingSubject}
        topics={topics}
        onClose={() => setSubjectModalOpen(false)}
        onSaved={() => { setSubjectModalOpen(false); refresh(); }}
      />
    </View>
  );
}

function SectionHeader({ title, count }) {
  return (
    <View style={s.sectionHeader}>
      <Text style={s.sectionHeaderText}>{title}</Text>
      <View style={s.sectionHeaderLine} />
      <Text style={s.sectionHeaderCount}>{count}</Text>
    </View>
  );
}

function SubjectsGrid({ subjects, tasks, sessions, topics, onEdit }) {
  function statsFor(subjId) {
    const t = tasks.filter((x) => x.subjectId === subjId).length;
    const m = sessions.filter((x) => x.subjectId === subjId).reduce((sum, x) => sum + (x.minutes || 0), 0);
    const subjTopics = topics.filter((x) => x.subjectId === subjId);
    const mastered = subjTopics.filter((x) => x.status === 'mastered').length;
    return { tasks: t, hours: (m / 60).toFixed(1), mastered, total: subjTopics.length };
  }
  return (
    <View style={s.subjectsGrid}>
      {subjects.map((sj) => {
        const st = statsFor(sj._id);
        const pct = st.total === 0 ? 0 : Math.round((st.mastered / st.total) * 100);
        return (
          <Pressable key={sj._id} style={s.subjCard} onPress={() => onEdit(sj)}>
            <LinearGradient
              colors={[sj.color + '33', sj.color + '08']}
              style={s.subjCover}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            >
              <View style={[s.subjIcon, { backgroundColor: sj.color + '40' }]}>
                <IconBook size={14} color={sj.color} />
              </View>
              <Text style={s.subjName} numberOfLines={2}>{sj.name}</Text>
              {st.total > 0 && (
                <Text style={[s.subjMastery, { color: sj.color }]}>{pct}% mastered</Text>
              )}
            </LinearGradient>
            <View style={s.subjStats}>
              <View>
                <Text style={s.subjStatLbl}>Tasks</Text>
                <Text style={s.subjStatVal}>{st.tasks}</Text>
              </View>
              <View>
                <Text style={s.subjStatLbl}>Hours</Text>
                <Text style={s.subjStatVal}>{st.hours}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

function NoteEditor({ visible, note, subjects, onClose, onSaved }) {
  const { storage } = useAuth();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [subjectId, setSubjectId] = useState(null);
  const [pinned, setPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setTitle(note?.title || '');
    setBody(note?.body || '');
    setSubjectId(note?.subjectId || null);
    setPinned(!!note?.pinned);
  }, [visible, note]);

  async function handleSave() {
    if (!title.trim()) { Alert.alert('Title required'); return; }
    setSaving(true);
    try {
      if (note) await storage.updateNote(note._id, { title: title.trim(), body, subjectId, pinned });
      else await storage.createNote({ title: title.trim(), body, subjectId, pinned });
      onSaved();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally { setSaving(false); }
  }

  function handleDelete() {
    Alert.alert('Delete note?', note?.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => { await storage.deleteNote(note._id); onSaved(); },
      },
    ]);
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.bg }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={s.editorHeader}>
          <Pressable onPress={onClose} hitSlop={10}>
            <IconX size={20} color={colors.inkDim} />
          </Pressable>
          <Text style={s.editorTitle}>{note ? 'Edit note' : 'New note'}</Text>
          <Pressable onPress={handleSave} disabled={saving} hitSlop={10}>
            <Text style={[s.editorSave, saving && { opacity: 0.5 }]}>Save</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 60 }} keyboardShouldPersistTaps="handled">
          <TextInput
            style={s.titleInput}
            value={title} onChangeText={setTitle}
            placeholder="Note title"
            placeholderTextColor={colors.inkFaded}
            autoFocus={!note}
          />
          <TextInput
            style={s.bodyInput}
            value={body} onChangeText={setBody}
            placeholder="Start writing…"
            placeholderTextColor={colors.inkFaded}
            multiline textAlignVertical="top"
          />

          <Text style={s.editorLbl}>Subject</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingVertical: 4 }}>
            <Pressable
              style={[s.editorChip, !subjectId && s.editorChipActive]}
              onPress={() => setSubjectId(null)}
            >
              <Text style={[s.editorChipText, !subjectId && s.editorChipTextActive]}>None</Text>
            </Pressable>
            {subjects.map((sj) => {
              const active = subjectId === sj._id;
              return (
                <Pressable
                  key={sj._id}
                  style={[s.editorChip, active && { backgroundColor: sj.color + '22', borderColor: sj.color }]}
                  onPress={() => setSubjectId(active ? null : sj._id)}
                >
                  <Text style={[s.editorChipText, active && { color: sj.color }]}>{sj.name}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <Pressable style={[s.pinBtn, pinned && s.pinBtnActive]} onPress={() => setPinned(!pinned)}>
            <IconStar size={14} color={pinned ? colors.accent : colors.inkDim} filled={pinned} />
            <Text style={[s.pinText, pinned && { color: colors.accent }]}>
              {pinned ? 'Pinned' : 'Pin to top'}
            </Text>
          </Pressable>

          {note && (
            <Pressable style={s.deleteBtn} onPress={handleDelete}>
              <IconTrash size={14} color={colors.rust} />
              <Text style={s.deleteText}>Delete note</Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function SubjectEditor({ visible, subject, topics, onClose, onSaved }) {
  const { storage } = useAuth();
  const [name, setName] = useState('');
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [notes, setNotes] = useState('');
  const [localTopics, setLocalTopics] = useState([]);
  const [newTopic, setNewTopic] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName(subject?.name || '');
    setColor(subject?.color || SUBJECT_COLORS[0]);
    setNotes(subject?.notes || '');
    setLocalTopics(subject ? topics.filter((t) => t.subjectId === subject._id) : []);
    setNewTopic('');
  }, [visible, subject, topics]);

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Name required'); return; }
    setSaving(true);
    try {
      if (subject) await storage.updateSubject(subject._id, { name: name.trim(), color, notes });
      else await storage.createSubject({ name: name.trim(), color, notes });
      onSaved();
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally { setSaving(false); }
  }

  function handleDelete() {
    Alert.alert('Delete subject?', subject?.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => { await storage.deleteSubject(subject._id); onSaved(); },
      },
    ]);
  }

  async function addTopic() {
    if (!newTopic.trim() || !subject) {
      if (!subject) Alert.alert('Save subject first', 'Topics can be added after you create the subject.');
      return;
    }
    try {
      const created = await storage.createTopic({ name: newTopic.trim(), subjectId: subject._id });
      setLocalTopics([...localTopics, created]);
      setNewTopic('');
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function toggleTopic(topic) {
    const nextStatus = topic.status === 'mastered' ? 'not_started'
      : topic.status === 'in_progress' ? 'mastered' : 'in_progress';
    try {
      const updated = await storage.updateTopic(topic._id, { status: nextStatus });
      setLocalTopics(localTopics.map((t) => t._id === topic._id ? updated : t));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  async function removeTopic(topic) {
    try {
      await storage.deleteTopic(topic._id);
      setLocalTopics(localTopics.filter((t) => t._id !== topic._id));
    } catch (e) { Alert.alert('Error', e.message); }
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="formSheet" onRequestClose={onClose}>
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: colors.bg }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={s.editorHeader}>
          <Pressable onPress={onClose} hitSlop={10}>
            <IconX size={20} color={colors.inkDim} />
          </Pressable>
          <Text style={s.editorTitle}>{subject ? 'Edit subject' : 'New subject'}</Text>
          <Pressable onPress={handleSave} disabled={saving} hitSlop={10}>
            <Text style={[s.editorSave, saving && { opacity: 0.5 }]}>Save</Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={{ padding: 22, paddingBottom: 80 }} keyboardShouldPersistTaps="handled">
          <LinearGradient
            colors={[color, color + '40']}
            style={s.coverPreview}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <View style={[s.coverIcon, { backgroundColor: 'rgba(14, 12, 10, 0.2)' }]}>
              <IconBook size={20} color={colors.bg} />
            </View>
            <Text style={s.coverName}>{name || 'Subject name'}</Text>
          </LinearGradient>

          <Text style={s.editorLbl}>Name</Text>
          <TextInput
            style={s.editorInput}
            value={name} onChangeText={setName}
            placeholder="e.g. Mathematics"
            placeholderTextColor={colors.inkFaded}
          />

          <Text style={s.editorLbl}>Color</Text>
          <View style={s.colorRow}>
            {SUBJECT_COLORS.map((c) => (
              <Pressable
                key={c}
                style={[s.swatch, { backgroundColor: c }, color === c && s.swatchActive]}
                onPress={() => setColor(c)}
              />
            ))}
          </View>

          <Text style={s.editorLbl}>Notes</Text>
          <TextInput
            style={[s.editorInput, { minHeight: 80, textAlignVertical: 'top' }]}
            value={notes} onChangeText={setNotes}
            placeholder="Anything you'd like to remember…"
            placeholderTextColor={colors.inkFaded}
            multiline
          />

          {subject && (
            <>
              <Text style={s.editorLbl}>Mastery topics</Text>
              <View style={s.topicAdd}>
                <TextInput
                  style={[s.editorInput, { flex: 1 }]}
                  value={newTopic} onChangeText={setNewTopic}
                  placeholder="Add a topic…"
                  placeholderTextColor={colors.inkFaded}
                  returnKeyType="done"
                  onSubmitEditing={addTopic}
                />
                <Pressable style={s.addTopicBtn} onPress={addTopic}>
                  <IconPlus size={14} color={colors.bg} />
                </Pressable>
              </View>

              {localTopics.map((topic) => (
                <View key={topic._id} style={s.topicRow}>
                  <Pressable onPress={() => toggleTopic(topic)} hitSlop={6}>
                    <View style={[
                      s.topicCheckbox,
                      topic.status === 'in_progress' && { borderColor: colors.accent, backgroundColor: 'rgba(232,185,143,0.1)' },
                      topic.status === 'mastered' && { backgroundColor: colors.sage, borderColor: colors.sage },
                    ]}>
                      {topic.status === 'in_progress' && (
                        <View style={{ width: 6, height: 6, backgroundColor: colors.accent, borderRadius: 2 }} />
                      )}
                      {topic.status === 'mastered' && (
                        <IconCheck size={10} color={colors.bg} strokeWidth={3} />
                      )}
                    </View>
                  </Pressable>
                  <Text style={[
                    s.topicName,
                    topic.status === 'mastered' && { textDecorationLine: 'line-through', color: colors.inkDim },
                  ]}>
                    {topic.name}
                  </Text>
                  <Text style={[
                    s.topicStatus,
                    topic.status === 'in_progress' && { color: colors.accent },
                    topic.status === 'mastered' && { color: colors.sage },
                  ]}>
                    {topic.status === 'mastered' ? 'Mastered'
                      : topic.status === 'in_progress' ? 'In progress' : 'Not started'}
                  </Text>
                  <Pressable onPress={() => removeTopic(topic)} hitSlop={6}>
                    <IconX size={14} color={colors.inkFaded} />
                  </Pressable>
                </View>
              ))}
            </>
          )}

          {subject && (
            <Pressable style={s.deleteBtn} onPress={handleDelete}>
              <IconTrash size={14} color={colors.rust} />
              <Text style={s.deleteText}>Delete subject</Text>
            </Pressable>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function relTime(iso) {
  if (!iso) return '';
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.floor(ms / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

const s = StyleSheet.create({
  searchWrap: {
    marginHorizontal: 22,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: colors.panel,
    borderWidth: 1, borderColor: colors.line,
    borderRadius: radii.md,
    paddingHorizontal: 14,
    height: 40,
    marginBottom: 12,
  },
  searchInput: { flex: 1, fontFamily: fonts.sans, fontSize: 14, color: colors.ink },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.panel,
    marginHorizontal: 22,
    borderRadius: radii.md,
    padding: 4,
    marginBottom: 12,
    borderWidth: 1, borderColor: colors.line,
  },
  tab: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: radii.sm },
  tabActive: { backgroundColor: colors.bg2 },
  tabText: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1, textTransform: 'uppercase', color: colors.inkDim },
  tabTextActive: { color: colors.accent, fontWeight: '600' },

  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 22, marginTop: 8, marginBottom: 10 },
  sectionHeaderText: { fontFamily: fonts.serifItalic, fontSize: 14, color: colors.ink },
  sectionHeaderLine: { flex: 1, height: 1, backgroundColor: colors.line },
  sectionHeaderCount: { fontFamily: fonts.mono, fontSize: 9, color: colors.inkDim, letterSpacing: 1 },

  subjectsGrid: {
    paddingHorizontal: 22,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 14,
  },
  subjCard: {
    width: '47.5%',
    backgroundColor: colors.panel,
    borderRadius: radii.lg,
    borderWidth: 1, borderColor: colors.line,
    overflow: 'hidden',
  },
  subjCover: { padding: 14, minHeight: 100 },
  subjIcon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  subjName: { fontFamily: fonts.serif, fontSize: 16, color: colors.ink, letterSpacing: -0.3, lineHeight: 20 },
  subjMastery: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', marginTop: 6 },
  subjStats: { flexDirection: 'row', justifyContent: 'space-between', padding: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.line },
  subjStatLbl: { fontFamily: fonts.mono, fontSize: 8, letterSpacing: 1, textTransform: 'uppercase', color: colors.inkDim },
  subjStatVal: { fontFamily: fonts.serif, fontSize: 14, color: colors.ink, marginTop: 1, fontWeight: '500' },

  note: {
    backgroundColor: colors.panel,
    borderWidth: 1, borderColor: colors.line,
    borderLeftWidth: 3,
    borderRadius: radii.md,
    padding: 14,
  },
  noteHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  noteSubj: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  noteDot: { width: 6, height: 6, borderRadius: 3 },
  noteSubjText: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase' },
  noteDate: { fontFamily: fonts.mono, fontSize: 9, color: colors.inkFaded, letterSpacing: 0.5 },
  noteTitle: { fontFamily: fonts.serif, fontSize: 16, color: colors.ink, lineHeight: 20, marginBottom: 4 },
  notePreview: { fontFamily: fonts.serifItalic, fontSize: 13, color: colors.inkDim, lineHeight: 18 },
  notePinRow: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.line },
  notePin: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: 'rgba(232,185,143,0.1)', borderWidth: 1, borderColor: 'rgba(232,185,143,0.2)' },
  notePinText: { fontFamily: fonts.mono, fontSize: 8, color: colors.accent, letterSpacing: 0.5, textTransform: 'uppercase' },

  empty: { padding: 60, alignItems: 'center' },
  emptyTitle: { fontFamily: fonts.serif, fontSize: 22, color: colors.ink, marginBottom: 8 },
  emptyTitleEm: { fontFamily: fonts.serifItalic, color: colors.accent },
  emptyBody: { fontFamily: fonts.sans, fontSize: 13, color: colors.inkDim, textAlign: 'center' },

  editorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    paddingTop: 22,
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  editorTitle: { fontFamily: fonts.serif, fontSize: 18, color: colors.ink, fontWeight: '500' },
  editorSave: { fontFamily: fonts.mono, fontSize: 11, letterSpacing: 1.5, textTransform: 'uppercase', color: colors.accent, fontWeight: '700' },
  titleInput: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink,
    letterSpacing: -0.5,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    marginBottom: 14,
  },
  bodyInput: {
    fontFamily: fonts.sans,
    fontSize: 15,
    color: colors.inkSoft,
    minHeight: 200,
    lineHeight: 22,
    marginBottom: 14,
  },
  editorLbl: { fontFamily: fonts.mono, fontSize: 10, letterSpacing: 1.2, textTransform: 'uppercase', color: colors.inkDim, marginTop: 12, marginBottom: 8 },
  editorInput: {
    backgroundColor: colors.panel,
    color: colors.ink,
    fontFamily: fonts.sans,
    fontSize: 14,
    borderRadius: radii.md,
    borderWidth: 1, borderColor: colors.line,
    paddingHorizontal: 14, paddingVertical: 12,
  },
  editorChip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1, borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  editorChipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  editorChipText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.inkSoft },
  editorChipTextActive: { color: colors.bg },
  pinBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 10,
    borderRadius: radii.md,
    borderWidth: 1, borderColor: colors.line,
    backgroundColor: colors.panel,
    marginTop: 14, alignSelf: 'flex-start',
  },
  pinBtnActive: { borderColor: colors.accent, backgroundColor: 'rgba(232, 185, 143, 0.08)' },
  pinText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.inkDim },
  deleteBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 12, paddingVertical: 10,
    marginTop: 30, alignSelf: 'flex-start',
  },
  deleteText: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.rust },

  coverPreview: {
    height: 80,
    borderRadius: radii.md,
    padding: 14,
    justifyContent: 'flex-end',
    marginBottom: 4,
  },
  coverIcon: {
    width: 32, height: 32, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 6,
  },
  coverName: { fontFamily: fonts.serif, fontSize: 22, color: colors.bg, letterSpacing: -0.5, fontWeight: '500' },

  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  swatchActive: {
    borderColor: colors.bg,
    shadowColor: colors.ink,
    shadowOpacity: 0.5,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 0 },
    transform: [{ scale: 1.15 }],
  },

  topicAdd: { flexDirection: 'row', gap: 6, marginBottom: 8 },
  addTopicBtn: {
    width: 44, height: 44, borderRadius: radii.md,
    backgroundColor: colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  topicRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  topicCheckbox: {
    width: 18, height: 18, borderRadius: 5,
    borderWidth: 1.5, borderColor: colors.inkFaded,
    alignItems: 'center', justifyContent: 'center',
  },
  topicName: { flex: 1, fontFamily: fonts.sansMedium, fontSize: 13, color: colors.ink },
  topicStatus: { fontFamily: fonts.mono, fontSize: 9, letterSpacing: 1, textTransform: 'uppercase', color: colors.inkDim },
});

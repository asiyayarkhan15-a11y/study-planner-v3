// src/screens/ProfileScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, Pressable, ScrollView, Alert,
  Modal, TextInput, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../context/AuthContext';
import { colors, fonts, radii, SUBJECT_COLORS } from '../lib/theme';
import { PageHeader, SectionLabel } from '../components/UI';
import { updateMe } from '../lib/api';
import {
  IconUser, IconLogOut, IconMail, IconLink, IconEdit,
  IconCloud, IconCloudOff, IconChevronRight, IconX, IconTrash,
} from '../lib/icons';

export default function ProfileScreen({ onBackToOnboarding }) {
  const { user, apiUrl, token, signOut, isGuest, storage, updateUser } = useAuth();
  const insets = useSafeAreaInsets();
  const [editOpen, setEditOpen] = useState(false);

  function handleSignOut() {
    Alert.alert(
      isGuest ? 'Exit guest mode?' : 'Sign out?',
      isGuest
        ? 'Your local data stays on this device. You can come back to guest mode anytime.'
        : 'You\'ll need to sign in again to access your data.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: isGuest ? 'Exit' : 'Sign out', style: 'destructive', onPress: signOut },
      ]
    );
  }

  function handleWipeData() {
    Alert.alert(
      'Wipe local data?',
      'This will permanently delete all your tasks, notes, subjects, and sessions stored on this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Wipe everything',
          style: 'destructive',
          onPress: async () => {
            await storage.wipeGuestData();
            Alert.alert('Done', 'All local data wiped.');
          },
        },
      ]
    );
  }

  return (
    <>
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={{ paddingTop: insets.top, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <PageHeader eyebrow={isGuest ? 'Guest mode' : 'Your account'} title="Your" italic="profile" />

        {/* Avatar block */}
        <View style={s.avatarBlock}>
          <View style={[s.avatar, { backgroundColor: user?.avatarColor || colors.accent }]}>
            <Text style={s.avatarText}>{(user?.name || 'G').charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={s.userName}>{user?.name || 'Guest'}</Text>
          <Text style={s.userEmail}>{user?.email || 'guest@local'}</Text>

          {isGuest ? (
            <View style={s.modeChip}>
              <IconCloudOff size={11} color={colors.inkDim} />
              <Text style={s.modeChipText}>Local-only · No sync</Text>
            </View>
          ) : (
            <View style={[s.modeChip, { borderColor: 'rgba(168,196,144,0.3)', backgroundColor: 'rgba(168,196,144,0.06)' }]}>
              <IconCloud size={11} color={colors.sage} />
              <Text style={[s.modeChipText, { color: colors.sage }]}>Synced</Text>
            </View>
          )}
        </View>

        {/* Guest → sign up CTA */}
        {isGuest && (
          <View style={s.upgradeCard}>
            <Text style={s.upgradeTitle}>
              Want to <Text style={s.upgradeTitleEm}>sync your data?</Text>
            </Text>
            <Text style={s.upgradeBody}>
              Sign up and your tasks, notes, and progress will be saved to your account.
              Currently everything is on this device only.
            </Text>
            <Pressable style={s.upgradeBtn} onPress={signOut}>
              <Text style={s.upgradeBtnText}>Sign up or sign in</Text>
            </Pressable>
          </View>
        )}

        {/* Account section (only for signed-in users) */}
        {!isGuest && (
          <>
            <SectionLabel>Account</SectionLabel>
            <View style={s.group}>
              <Pressable style={s.row} onPress={() => setEditOpen(true)}>
                <View style={s.rowIcon}><IconEdit size={14} color={colors.accent} /></View>
                <View style={s.rowContent}>
                  <Text style={s.rowTitle}>Edit profile</Text>
                  <Text style={s.rowSub}>Name and avatar color</Text>
                </View>
                <IconChevronRight size={14} color={colors.inkFaded} />
              </Pressable>
              <View style={s.divider} />
              <View style={s.row}>
                <View style={s.rowIcon}><IconMail size={14} color={colors.inkDim} /></View>
                <View style={s.rowContent}>
                  <Text style={s.rowTitle}>Email</Text>
                  <Text style={s.rowSub}>{user?.email}</Text>
                </View>
              </View>
            </View>
          </>
        )}

        {/* Connection section */}
        <SectionLabel>Connection</SectionLabel>
        <View style={s.group}>
          <Pressable style={s.row} onPress={onBackToOnboarding}>
            <View style={s.rowIcon}><IconLink size={14} color={colors.accent} /></View>
            <View style={s.rowContent}>
              <Text style={s.rowTitle}>Backend URL</Text>
              <Text style={s.rowSub} numberOfLines={1}>
                {apiUrl || 'Not set'}
              </Text>
            </View>
            <IconChevronRight size={14} color={colors.inkFaded} />
          </Pressable>
        </View>

        {/* Danger zone (guest) */}
        {isGuest && (
          <>
            <SectionLabel>Danger zone</SectionLabel>
            <View style={s.group}>
              <Pressable style={s.row} onPress={handleWipeData}>
                <View style={[s.rowIcon, { backgroundColor: 'rgba(255,123,95,0.08)' }]}>
                  <IconTrash size={14} color={colors.rust} />
                </View>
                <View style={s.rowContent}>
                  <Text style={[s.rowTitle, { color: colors.rust }]}>Wipe local data</Text>
                  <Text style={s.rowSub}>Permanently delete everything on this device</Text>
                </View>
              </Pressable>
            </View>
          </>
        )}

        {/* Sign out */}
        <View style={{ paddingHorizontal: 22, marginTop: 20 }}>
          <Pressable style={s.signOut} onPress={handleSignOut}>
            <IconLogOut size={14} color={colors.rust} />
            <Text style={s.signOutText}>{isGuest ? 'Exit guest mode' : 'Sign out'}</Text>
          </Pressable>
        </View>

        <Text style={s.version}>Study Planner v3.0</Text>
      </ScrollView>

      <EditProfileModal
        visible={editOpen}
        onClose={() => setEditOpen(false)}
        user={user}
        apiUrl={apiUrl}
        token={token}
        onSaved={(next) => { updateUser(next); setEditOpen(false); }}
      />
    </>
  );
}

function EditProfileModal({ visible, onClose, user, apiUrl, token, onSaved }) {
  const [name, setName] = useState(user?.name || '');
  const [color, setColor] = useState(user?.avatarColor || colors.accent);
  const [saving, setSaving] = useState(false);

  React.useEffect(() => {
    if (visible) {
      setName(user?.name || '');
      setColor(user?.avatarColor || colors.accent);
    }
  }, [visible, user]);

  async function handleSave() {
    if (!name.trim()) { Alert.alert('Name required'); return; }
    setSaving(true);
    try {
      const updated = await updateMe(apiUrl, token, { name: name.trim(), avatarColor: color });
      onSaved(updated);
    } catch (e) {
      Alert.alert('Error', e.message);
    } finally { setSaving(false); }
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
          <Text style={s.editorTitle}>Edit profile</Text>
          <Pressable onPress={handleSave} disabled={saving} hitSlop={10}>
            <Text style={[s.editorSave, saving && { opacity: 0.5 }]}>Save</Text>
          </Pressable>
        </View>

        <View style={{ padding: 22 }}>
          <View style={s.editAvatar}>
            <View style={[s.avatar, { backgroundColor: color, width: 80, height: 80, borderRadius: 40 }]}>
              <Text style={[s.avatarText, { fontSize: 32 }]}>
                {(name || 'A').charAt(0).toUpperCase()}
              </Text>
            </View>
          </View>

          <Text style={s.editorLbl}>Name</Text>
          <TextInput
            style={s.editorInput}
            value={name}
            onChangeText={setName}
            placeholder="Your name"
            placeholderTextColor={colors.inkFaded}
            autoCapitalize="words"
          />

          <Text style={s.editorLbl}>Avatar color</Text>
          <View style={s.colorRow}>
            {SUBJECT_COLORS.map((c) => (
              <Pressable
                key={c}
                style={[s.swatch, { backgroundColor: c }, color === c && s.swatchActive]}
                onPress={() => setColor(c)}
              />
            ))}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const s = StyleSheet.create({
  avatarBlock: { alignItems: 'center', paddingTop: 10, paddingBottom: 24 },
  avatar: {
    width: 76, height: 76, borderRadius: 38,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: colors.lineBright,
  },
  avatarText: { fontFamily: fonts.serifItalic, fontSize: 30, color: colors.bg },
  userName: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink,
    marginTop: 14,
    letterSpacing: -0.5,
  },
  userEmail: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.inkDim,
    marginTop: 4,
  },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.panel,
  },
  modeChipText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.inkDim,
  },

  upgradeCard: {
    marginHorizontal: 22,
    marginBottom: 16,
    padding: 18,
    backgroundColor: 'rgba(232, 185, 143, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(232, 185, 143, 0.2)',
    borderRadius: radii.lg,
  },
  upgradeTitle: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.ink,
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  upgradeTitleEm: {
    fontFamily: fonts.serifItalic,
    color: colors.accent,
  },
  upgradeBody: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.inkSoft,
    lineHeight: 18,
    marginBottom: 14,
  },
  upgradeBtn: {
    backgroundColor: colors.accent,
    paddingVertical: 12,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  upgradeBtnText: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.bg,
  },

  group: {
    marginHorizontal: 22,
    marginBottom: 16,
    backgroundColor: colors.panel,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radii.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  rowIcon: {
    width: 32, height: 32, borderRadius: 8,
    backgroundColor: colors.bg2,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: colors.line,
  },
  rowContent: { flex: 1 },
  rowTitle: { fontFamily: fonts.sansMedium, fontSize: 14, color: colors.ink },
  rowSub: { fontFamily: fonts.sans, fontSize: 11, color: colors.inkDim, marginTop: 2 },
  divider: { height: 1, backgroundColor: colors.line, marginLeft: 60 },

  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: 'rgba(255, 123, 95, 0.3)',
    backgroundColor: 'rgba(255, 123, 95, 0.04)',
  },
  signOutText: {
    fontFamily: fonts.sansBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.rust,
  },

  version: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    color: colors.inkFaded,
    textAlign: 'center',
    marginTop: 30,
  },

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
  editAvatar: { alignItems: 'center', marginBottom: 20 },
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
  colorRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  swatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: 'transparent' },
  swatchActive: {
    borderColor: colors.bg,
    transform: [{ scale: 1.15 }],
  },
});

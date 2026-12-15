import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import type { WebsiteConfig } from '@cinematic/shared-types';

const API_BASE =
  (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.EXPO_PUBLIC_API_URL ||
  'http://10.0.2.2:3000';

export default function App() {
  const [tab, setTab] = useState<'create' | 'projects' | 'account'>('create');
  const [prompt, setPrompt] = useState('Make a cinematic for a luxury car showroom.');
  const [aiCommand, setAiCommand] = useState('');
  const [projects, setProjects] = useState<WebsiteConfig[]>([]);
  const [activeSite, setActiveSite] = useState<WebsiteConfig | null>(null);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [email, setEmail] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`${API_BASE}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });
      const data = await res.json();
      if (!res.ok || !data.config) throw new Error(data.error || 'Generation failed');
      const cfg = data.config as WebsiteConfig;
      setProjects((prev) => [cfg, ...prev]);
      setActiveSite(cfg);
      setStatusMsg(`Generated "${cfg.name}" (${cfg.styleId})`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Network error reaching studio backend');
    } finally {
      setLoading(false);
    }
  };

  const handleSendCommand = async () => {
    if (!activeSite || !aiCommand.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/ai-command`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: aiCommand.trim(), config: activeSite }),
      });
      const data = await res.json();
      if (res.ok && data.config) {
        const updated = data.config as WebsiteConfig;
        setActiveSite(updated);
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
        setAiCommand('');
        setStatusMsg(data.summary);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.brand}>CINEMATIC AI STUDIO</Text>
        <Text style={styles.subtitle}>Android Companion</Text>
      </View>

      <View style={styles.tabs}>
        {(['create', 'projects', 'account'] as const).map((t) => (
          <TouchableOpacity
            key={t}
            onPress={() => setTab(t)}
            style={[styles.tabBtn, tab === t && styles.tabBtnActive]}
          >
            <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>
              {t.toUpperCase()}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {tab === 'create' && (
          <View style={styles.card}>
            <Text style={styles.label}>MAKE A CINEMATIC FOR THIS</Text>
            <TextInput
              style={styles.input}
              multiline
              value={prompt}
              onChangeText={setPrompt}
              placeholder="Describe your business or brand..."
              placeholderTextColor="#71717a"
            />
            <TouchableOpacity style={styles.primaryBtn} onPress={handleGenerate} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#06070a" />
              ) : (
                <Text style={styles.primaryBtnText}>Generate Cinematic Website</Text>
              )}
            </TouchableOpacity>

            {statusMsg && <Text style={styles.status}>{statusMsg}</Text>}

            {activeSite && (
              <View style={styles.previewBox}>
                <Text style={styles.previewEyebrow}>{activeSite.styleId}</Text>
                <Text style={styles.previewTitle}>{activeSite.name}</Text>
                <Text style={styles.previewDesc}>{activeSite.seo.description}</Text>
                <Text style={styles.previewMeta}>
                  {activeSite.sections.length} cinematic sections · {activeSite.navigation.style}
                </Text>

                <TextInput
                  style={[styles.input, { marginTop: 14, minHeight: 44 }]}
                  value={aiCommand}
                  onChangeText={setAiCommand}
                  placeholder='AI Command: e.g. "Change theme to black and gold"'
                  placeholderTextColor="#71717a"
                />
                <TouchableOpacity style={styles.secondaryBtn} onPress={handleSendCommand}>
                  <Text style={styles.secondaryBtnText}>Apply AI Command</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        )}

        {tab === 'projects' && (
          <View style={styles.card}>
            <Text style={styles.label}>SAVED PROJECTS ({projects.length})</Text>
            {projects.length === 0 ? (
              <Text style={styles.muted}>No projects yet. Generate one in the Create tab.</Text>
            ) : (
              projects.map((p) => (
                <TouchableOpacity
                  key={p.id}
                  style={styles.projectRow}
                  onPress={() => {
                    setActiveSite(p);
                    setTab('create');
                  }}
                >
                  <Text style={styles.projectName}>{p.name}</Text>
                  <Text style={styles.projectStyle}>{p.styleId}</Text>
                </TouchableOpacity>
              ))
            )}
          </View>
        )}

        {tab === 'account' && (
          <View style={styles.card}>
            <Text style={styles.label}>STUDIO ACCOUNT</Text>
            <TextInput
              style={[styles.input, { minHeight: 44 }]}
              value={email}
              onChangeText={setEmail}
              placeholder="you@studio.com"
              placeholderTextColor="#71717a"
              autoCapitalize="none"
            />
            <Text style={styles.muted}>
              Connected to backend: {API_BASE}. Configure EXPO_PUBLIC_SUPABASE_URL for cloud sync.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#06070a' },
  header: { padding: 20, borderBottomWidth: 1, borderBottomColor: '#1e2029' },
  brand: { color: '#f4f4f6', fontSize: 16, fontWeight: '700', letterSpacing: 1.5 },
  subtitle: { color: '#d4af37', fontSize: 11, marginTop: 2 },
  tabs: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#1e2029' },
  tabBtn: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabBtnActive: { borderBottomWidth: 2, borderBottomColor: '#d4af37' },
  tabText: { color: '#71717a', fontSize: 12, fontWeight: '600' },
  tabTextActive: { color: '#d4af37' },
  body: { padding: 16 },
  card: { backgroundColor: '#0d1017', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#1e2029' },
  label: { color: '#d4af37', fontSize: 11, fontWeight: '700', letterSpacing: 1.4, marginBottom: 10 },
  input: {
    backgroundColor: '#06070a',
    color: '#f4f4f6',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#272935',
    padding: 12,
    minHeight: 88,
    textAlignVertical: 'top',
    fontSize: 14,
  },
  primaryBtn: {
    marginTop: 14,
    backgroundColor: '#d4af37',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#06070a', fontWeight: '700', fontSize: 14 },
  secondaryBtn: {
    marginTop: 10,
    borderColor: '#d4af37',
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryBtnText: { color: '#d4af37', fontWeight: '600', fontSize: 13 },
  status: { color: '#34d399', fontSize: 12, marginTop: 12 },
  previewBox: { marginTop: 18, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#1e2029' },
  previewEyebrow: { color: '#d4af37', fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.4 },
  previewTitle: { color: '#ffffff', fontSize: 20, fontWeight: '700', marginTop: 4 },
  previewDesc: { color: '#a1a1aa', fontSize: 13, marginTop: 6, lineHeight: 18 },
  previewMeta: { color: '#71717a', fontSize: 11, marginTop: 8 },
  muted: { color: '#71717a', fontSize: 12, marginTop: 10 },
  projectRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1e2029',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  projectName: { color: '#f4f4f6', fontSize: 14, fontWeight: '600' },
  projectStyle: { color: '#d4af37', fontSize: 11 },
});

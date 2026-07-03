import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Lock, LogOut, Save, CheckCircle, Clock, CheckCircle2, XCircle, Upload, Trash2, Video, Settings, ImageIcon } from 'lucide-react';

const BASE = import.meta.env.BASE_URL;

type EventRow = { id: number; eventType: string; label: string; time: string; sortOrder: number };
type Donation = { id: number; name: string; amount: number; message?: string | null; status: string; createdAt: string };
type GalleryItem = { id: number; filename: string; originalName: string; mimeType: string };

const EVENT_LABELS: Record<string, string> = {
  pooja: '🪔 Pooja Timing',
  annadanam: '🍛 Annadanam',
  nimarjanam: '🌊 Nimarjanam',
};

function groupBy(rows: EventRow[]) {
  const order = ['pooja', 'annadanam', 'nimarjanam'];
  const map: Record<string, EventRow[]> = {};
  for (const row of rows) {
    if (!map[row.eventType]) map[row.eventType] = [];
    map[row.eventType].push(row);
  }
  return order.filter((k) => map[k]).map((k) => ({ type: k, rows: map[k] }));
}

export default function Admin() {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [activeTab, setActiveTab] = useState<'donations' | 'timings' | 'gallery' | 'settings'>('donations');

  // Timings
  const [events, setEvents] = useState<EventRow[]>([]);
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Donations
  const [donations, setDonations] = useState<Donation[]>([]);
  const [donationsLoading, setDonationsLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  // Gallery
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Settings
  const [orgName, setOrgName] = useState('');
  const [ladduWeight, setLadduWeight] = useState('');
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [logoSaved, setLogoSaved] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch(`${BASE}api/admin/me`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setIsAdmin(d.isAdmin));
  }, []);

  useEffect(() => {
    if (!isAdmin) return;
    fetch(`${BASE}api/events`, { credentials: 'include' })
      .then((r) => r.json())
      .then((rows: EventRow[]) => {
        setEvents(rows);
        const init: Record<number, string> = {};
        rows.forEach((r) => (init[r.id] = r.time));
        setEdits(init);
      });
    loadDonations();
    loadGallery();
    loadSettings();
  }, [isAdmin]);

  const loadDonations = () => {
    setDonationsLoading(true);
    fetch(`${BASE}api/donations`, { credentials: 'include' })
      .then((r) => r.json())
      .then((rows: Donation[]) => setDonations(rows.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())))
      .finally(() => setDonationsLoading(false));
  };

  const loadGallery = () => {
    fetch(`${BASE}api/gallery`, { credentials: 'include' })
      .then((r) => r.json())
      .then(setGallery);
  };

  const loadSettings = () => {
    fetch(`${BASE}api/config`)
      .then((r) => r.json())
      .then((cfg: Record<string, string>) => {
        if (cfg['orgName']) setOrgName(cfg['orgName']);
        if (cfg['ladduWeight']) setLadduWeight(cfg['ladduWeight']);
        if (cfg['logo']) setLogoPreview(`${BASE}api/uploads/${cfg['logo']}`);
      });
  };

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    const res = await fetch(`${BASE}api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ password }),
    });
    if (res.ok) setIsAdmin(true);
    else setLoginError('Wrong password. Try again.');
  }

  async function handleLogout() {
    await fetch(`${BASE}api/admin/logout`, { method: 'POST', credentials: 'include' });
    setIsAdmin(false);
    setPassword('');
  }

  async function handleSaveTimings() {
    setSaving(true); setSaved(false);
    const updates = Object.entries(edits).map(([id, time]) => ({ id: Number(id), time }));
    const res = await fetch(`${BASE}api/admin/events`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(updates),
    });
    if (res.ok) { setSaved(true); setTimeout(() => setSaved(false), 3000); }
    setSaving(false);
  }

  async function handleDonationStatus(id: number, status: 'approved' | 'rejected') {
    setActionLoading(id);
    await fetch(`${BASE}api/admin/donations/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ status }),
    });
    setDonations((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
    setActionLoading(null);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    await fetch(`${BASE}api/admin/gallery/upload`, { method: 'POST', credentials: 'include', body: form });
    await loadGallery();
    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  async function handleDeleteGallery(id: number) {
    await fetch(`${BASE}api/admin/gallery/${id}`, { method: 'DELETE', credentials: 'include' });
    setGallery((prev) => prev.filter((g) => g.id !== id));
  }

  async function handleSaveSettings() {
    setSettingsSaving(true); setSettingsSaved(false);
    await Promise.all([
      fetch(`${BASE}api/admin/config`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ key: 'orgName', value: orgName }),
      }),
      fetch(`${BASE}api/admin/config`, {
        method: 'PUT', headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ key: 'ladduWeight', value: ladduWeight }),
      }),
    ]);
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 3000);
    setSettingsSaving(false);
  }

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoUploading(true); setLogoSaved(false);
    const form = new FormData();
    form.append('logo', file);
    const res = await fetch(`${BASE}api/admin/config/logo`, { method: 'POST', credentials: 'include', body: form });
    if (res.ok) {
      const data = await res.json();
      setLogoPreview(`${BASE}api/uploads/${data.filename}`);
      setLogoSaved(true);
      setTimeout(() => setLogoSaved(false), 3000);
    }
    setLogoUploading(false);
    if (logoInputRef.current) logoInputRef.current.value = '';
  }

  if (isAdmin === null) {
    return <div className="min-h-screen bg-background flex items-center justify-center"><div className="text-muted-foreground font-serif text-lg">Loading…</div></div>;
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
          <div className="bg-card border-2 border-secondary/30 rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-secondary flex items-center justify-center mx-auto mb-4">
              <Lock size={28} className="text-primary" />
            </div>
            <h1 className="text-2xl font-serif text-accent mb-1">Host Access</h1>
            <p className="text-sm text-muted-foreground mb-6">Jai Shree Ram Friends Youth Association</p>
            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-sm font-sans text-muted-foreground mb-1">Admin Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground font-sans focus:outline-none focus:ring-2 focus:ring-secondary"
                  autoFocus
                />
              </div>
              {loginError && <p className="text-sm text-destructive font-sans">{loginError}</p>}
              <button type="submit" className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-serif text-base font-semibold hover:opacity-90 transition-opacity">
                Login
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  const pending = donations.filter((d) => d.status === 'pending');
  const groups = groupBy(events);

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-3xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-serif text-accent">Host Panel</h1>
            <p className="text-sm text-muted-foreground font-sans">Manage donations, timings, gallery & settings</p>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground text-sm font-sans transition-colors">
            <LogOut size={15} /> Logout
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-secondary/20 overflow-x-auto">
          {(['donations', 'timings', 'gallery', 'settings'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 font-serif text-sm capitalize border-b-2 transition-colors whitespace-nowrap ${activeTab === tab ? 'border-primary text-accent font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              {tab === 'donations' && (
                <span className="flex items-center gap-1.5">
                  Donations
                  {pending.length > 0 && <span className="bg-primary text-primary-foreground text-xs rounded-full px-1.5 py-0.5 font-sans">{pending.length}</span>}
                </span>
              )}
              {tab === 'timings' && 'Event Timings'}
              {tab === 'gallery' && 'Gallery'}
              {tab === 'settings' && <span className="flex items-center gap-1.5"><Settings size={13} /> Settings</span>}
            </button>
          ))}
        </div>

        {/* ── DONATIONS TAB ── */}
        {activeTab === 'donations' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-serif text-lg text-accent">Donation Approvals</h2>
              <button onClick={loadDonations} className="text-xs text-muted-foreground hover:text-foreground font-sans underline">Refresh</button>
            </div>
            {donationsLoading ? (
              <p className="text-muted-foreground font-sans text-sm">Loading…</p>
            ) : donations.length === 0 ? (
              <p className="text-muted-foreground font-sans text-sm italic">No donations yet.</p>
            ) : (
              donations.map((d) => (
                <div key={d.id} className="bg-card border-2 border-secondary/20 rounded-xl px-5 py-4 flex items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-serif text-base text-foreground font-bold">{d.name}</span>
                      <span className="font-mono text-xs text-muted-foreground">#{String(d.id).padStart(6, '0')}</span>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full font-sans ${d.status === 'approved' ? 'bg-green-100 text-green-800' : d.status === 'rejected' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'}`}>
                        {d.status === 'approved' ? '✓ Approved' : d.status === 'rejected' ? '✗ Rejected' : '⏳ Pending'}
                      </span>
                    </div>
                    <p className="text-sm text-primary font-serif font-bold">₹{d.amount}</p>
                    {d.message && <p className="text-xs text-muted-foreground italic truncate">"{d.message}"</p>}
                    <p className="text-xs text-muted-foreground font-sans mt-0.5">{new Date(d.createdAt).toLocaleString('en-IN')}</p>
                  </div>
                  {d.status === 'pending' && (
                    <div className="flex gap-2 flex-shrink-0">
                      <button onClick={() => handleDonationStatus(d.id, 'approved')} disabled={actionLoading === d.id} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-green-600 text-white text-xs font-semibold hover:bg-green-700 transition-colors disabled:opacity-60">
                        <CheckCircle2 size={13} /> Approve
                      </button>
                      <button onClick={() => handleDonationStatus(d.id, 'rejected')} disabled={actionLoading === d.id} className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500 text-white text-xs font-semibold hover:bg-red-600 transition-colors disabled:opacity-60">
                        <XCircle size={13} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* ── TIMINGS TAB ── */}
        {activeTab === 'timings' && (
          <div className="space-y-6">
            {groups.map(({ type, rows }) => (
              <div key={type} className="bg-card border-2 border-secondary/20 rounded-xl overflow-hidden">
                <div className="bg-primary/10 border-b border-secondary/20 px-5 py-3">
                  <h2 className="font-serif text-lg text-accent">{EVENT_LABELS[type] ?? type}</h2>
                  <p className="text-xs text-muted-foreground font-sans">Leave blank to show "TBA" on website</p>
                </div>
                <div className="px-5 py-4 space-y-3">
                  {rows.map((row) => (
                    <div key={row.id} className="flex items-center gap-3">
                      <label className="text-sm font-sans text-foreground/80 w-48 flex-shrink-0">{row.label}</label>
                      <input
                        type="text"
                        value={edits[row.id] ?? ''}
                        onChange={(e) => setEdits((prev) => ({ ...prev, [row.id]: e.target.value }))}
                        placeholder="e.g. 6:00 AM"
                        className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-foreground font-sans text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
            <div className="flex items-center gap-4 mt-2">
              <button onClick={handleSaveTimings} disabled={saving} className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-serif text-base font-semibold hover:opacity-90 transition-opacity disabled:opacity-60">
                <Save size={18} /> {saving ? 'Saving…' : 'Save Changes'}
              </button>
              {saved && (
                <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-green-700 font-sans text-sm">
                  <CheckCircle size={18} /> Saved! Website updated.
                </motion.div>
              )}
            </div>
          </div>
        )}

        {/* ── GALLERY TAB ── */}
        {activeTab === 'gallery' && (
          <div>
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-secondary/50 rounded-xl p-10 text-center cursor-pointer hover:border-secondary hover:bg-primary/5 transition-colors mb-8"
            >
              <Upload size={36} className="text-secondary mx-auto mb-3" />
              <p className="font-serif text-accent text-lg mb-1">{uploading ? 'Uploading…' : 'Upload Photo or Video'}</p>
              <p className="text-sm text-muted-foreground font-sans">Click to select · JPG, PNG, MP4, MOV, WEBM · Max 50 MB</p>
              <input ref={fileInputRef} type="file" accept="image/*,video/*" className="hidden" onChange={handleUpload} />
            </div>

            {gallery.length === 0 ? (
              <p className="text-muted-foreground font-sans text-sm italic text-center">No uploaded media yet. Upload photos or videos above.</p>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {gallery.map((item) => (
                  <div key={item.id} className="relative rounded-xl overflow-hidden border-2 border-secondary/30 aspect-square group">
                    {item.mimeType.startsWith('video/') ? (
                      <video
                        src={`${BASE}api/uploads/${item.filename}`}
                        className="w-full h-full object-cover"
                        muted
                        preload="metadata"
                      />
                    ) : (
                      <img src={`${BASE}api/uploads/${item.filename}`} alt={item.originalName} className="w-full h-full object-cover" />
                    )}
                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <button
                        onClick={() => handleDeleteGallery(item.id)}
                        className="bg-red-600 text-white rounded-full w-10 h-10 flex items-center justify-center hover:bg-red-700 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    {item.mimeType.startsWith('video/') && (
                      <div className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded-full font-sans flex items-center gap-1">
                        <Video size={11} /> Video
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── SETTINGS TAB ── */}
        {activeTab === 'settings' && (
          <div className="space-y-8">

            {/* Logo Upload */}
            <div className="bg-card border-2 border-secondary/20 rounded-xl overflow-hidden">
              <div className="bg-primary/10 border-b border-secondary/20 px-5 py-3">
                <h2 className="font-serif text-lg text-accent flex items-center gap-2"><ImageIcon size={18} /> Association Logo</h2>
                <p className="text-xs text-muted-foreground font-sans">Upload a new logo — it replaces the one shown on the website</p>
              </div>
              <div className="px-5 py-5 flex items-center gap-6">
                {logoPreview && (
                  <div className="w-20 h-20 rounded-full border-2 border-secondary flex-shrink-0 overflow-hidden bg-background">
                    <img src={logoPreview} alt="Current logo" className="w-full h-full object-contain" />
                  </div>
                )}
                <div className="flex-1">
                  <button
                    onClick={() => logoInputRef.current?.click()}
                    disabled={logoUploading}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-lg border-2 border-dashed border-secondary/50 hover:border-secondary hover:bg-primary/5 text-sm font-serif text-accent transition-colors disabled:opacity-60"
                  >
                    <Upload size={16} /> {logoUploading ? 'Uploading…' : 'Choose New Logo'}
                  </button>
                  <p className="text-xs text-muted-foreground font-sans mt-2">JPG, PNG, WEBP · Max 10 MB</p>
                  {logoSaved && <p className="text-green-700 text-xs font-sans mt-1 flex items-center gap-1"><CheckCircle size={13} /> Logo updated on website!</p>}
                  <input ref={logoInputRef} type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                </div>
              </div>
            </div>

            {/* Association Name */}
            <div className="bg-card border-2 border-secondary/20 rounded-xl overflow-hidden">
              <div className="bg-primary/10 border-b border-secondary/20 px-5 py-3">
                <h2 className="font-serif text-lg text-accent">Association Name</h2>
                <p className="text-xs text-muted-foreground font-sans">Two lines shown on homepage — line 1 (large) and line 2 (subtitle)</p>
              </div>
              <div className="px-5 py-5 space-y-3">
                <div>
                  <label className="text-xs text-muted-foreground font-sans uppercase tracking-wider mb-1 block">Line 1 — Main title (large text)</label>
                  <input
                    type="text"
                    value={orgName.split('\n')[0] ?? ''}
                    onChange={(e) => {
                      const lines = orgName.split('\n');
                      lines[0] = e.target.value;
                      setOrgName(lines.join('\n'));
                    }}
                    placeholder="Jai Shree Ram"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground font-sans text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
                <div>
                  <label className="text-xs text-muted-foreground font-sans uppercase tracking-wider mb-1 block">Line 2 — Subtitle</label>
                  <input
                    type="text"
                    value={orgName.split('\n')[1] ?? ''}
                    onChange={(e) => {
                      const lines = orgName.split('\n');
                      lines[1] = e.target.value;
                      setOrgName(lines.join('\n'));
                    }}
                    placeholder="Friends Youth Association"
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground font-sans text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                  />
                </div>
              </div>
            </div>

            {/* Laddu Weight */}
            <div className="bg-card border-2 border-secondary/20 rounded-xl overflow-hidden">
              <div className="bg-primary/10 border-b border-secondary/20 px-5 py-3">
                <h2 className="font-serif text-lg text-accent">🟡 Modak / Laddu Weight</h2>
                <p className="text-xs text-muted-foreground font-sans">Shown in the Modak Prasad section on the homepage. Leave blank to show "To be announced".</p>
              </div>
              <div className="px-5 py-5">
                <input
                  type="text"
                  value={ladduWeight}
                  onChange={(e) => setLadduWeight(e.target.value)}
                  placeholder="e.g. 25 kg  or  108 laddus"
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background text-foreground font-sans text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                />
              </div>
            </div>

            {/* Save Button */}
            <div className="flex items-center gap-4">
              <button
                onClick={handleSaveSettings}
                disabled={settingsSaving}
                className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-serif text-base font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
              >
                <Save size={18} /> {settingsSaving ? 'Saving…' : 'Save Settings'}
              </button>
              {settingsSaved && (
                <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-center gap-2 text-green-700 font-sans text-sm">
                  <CheckCircle size={18} /> Settings saved!
                </motion.div>
              )}
            </div>
          </div>
        )}

        <p className="mt-8 text-xs text-muted-foreground font-sans">
          View public website: <a href="/" className="underline text-accent">Go to homepage</a>
        </p>
      </div>
    </div>
  );
}

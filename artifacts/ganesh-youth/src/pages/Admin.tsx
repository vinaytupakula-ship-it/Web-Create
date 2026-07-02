import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Lock, LogOut, Save, CheckCircle } from 'lucide-react';

const BASE = import.meta.env.BASE_URL;

type EventRow = { id: number; eventType: string; label: string; time: string; sortOrder: number };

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
  const [events, setEvents] = useState<EventRow[]>([]);
  const [edits, setEdits] = useState<Record<number, string>>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Check session on load
  useEffect(() => {
    fetch(`${BASE}api/admin/me`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => setIsAdmin(d.isAdmin));
  }, []);

  // Load events when logged in
  useEffect(() => {
    if (!isAdmin) return;
    fetch(`${BASE}api/events`, { credentials: 'include' })
      .then((r) => r.json())
      .then((rows: EventRow[]) => {
        setEvents(rows);
        const initial: Record<number, string> = {};
        rows.forEach((r) => (initial[r.id] = r.time));
        setEdits(initial);
      });
  }, [isAdmin]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    const res = await fetch(`${BASE}api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ password }),
    });
    if (res.ok) {
      setIsAdmin(true);
    } else {
      setLoginError('Wrong password. Try again.');
    }
  }

  async function handleLogout() {
    await fetch(`${BASE}api/admin/logout`, { method: 'POST', credentials: 'include' });
    setIsAdmin(false);
    setPassword('');
    setEvents([]);
    setEdits({});
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    const updates = Object.entries(edits).map(([id, time]) => ({ id: Number(id), time }));
    const res = await fetch(`${BASE}api/admin/events`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(updates),
    });
    if (res.ok) {
      const rows: EventRow[] = await res.json();
      setEvents(rows);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
    setSaving(false);
  }

  // Loading
  if (isAdmin === null) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground font-serif text-lg">Loading…</div>
      </div>
    );
  }

  // Login screen
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="bg-card border-2 border-secondary/30 rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 border-2 border-secondary flex items-center justify-center mx-auto mb-4">
              <Lock size={28} className="text-primary" />
            </div>
            <h1 className="text-2xl font-serif text-accent mb-1">Host Access</h1>
            <p className="text-sm text-muted-foreground mb-6">
              Jai Shree Ram Friends Youth Association
            </p>

            <form onSubmit={handleLogin} className="space-y-4 text-left">
              <div>
                <label className="block text-sm font-sans text-muted-foreground mb-1">
                  Admin Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full px-4 py-2.5 rounded-lg border border-border bg-background text-foreground font-sans focus:outline-none focus:ring-2 focus:ring-secondary"
                  autoFocus
                />
              </div>
              {loginError && (
                <p className="text-sm text-destructive font-sans">{loginError}</p>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-serif text-base font-semibold hover:opacity-90 transition-opacity"
              >
                Login
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  // Admin dashboard
  const groups = groupBy(events);

  return (
    <div className="min-h-screen bg-background py-10 px-4">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-serif text-accent">Host Panel</h1>
            <p className="text-sm text-muted-foreground font-sans">Update event timings</p>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border text-muted-foreground hover:text-foreground text-sm font-sans transition-colors"
          >
            <LogOut size={15} />
            Logout
          </button>
        </div>

        {/* Event cards */}
        <div className="space-y-6">
          {groups.map(({ type, rows }) => (
            <div key={type} className="bg-card border-2 border-secondary/20 rounded-xl overflow-hidden">
              <div className="bg-primary/10 border-b border-secondary/20 px-5 py-3">
                <h2 className="font-serif text-lg text-accent">{EVENT_LABELS[type] ?? type}</h2>
                <p className="text-xs text-muted-foreground font-sans">Leave blank to hide timing on website</p>
              </div>
              <div className="px-5 py-4 space-y-3">
                {rows.map((row) => (
                  <div key={row.id} className="flex items-center gap-3">
                    <label className="text-sm font-sans text-foreground/80 w-48 flex-shrink-0">
                      {row.label}
                    </label>
                    <input
                      type="text"
                      value={edits[row.id] ?? ''}
                      onChange={(e) =>
                        setEdits((prev) => ({ ...prev, [row.id]: e.target.value }))
                      }
                      placeholder="e.g. 6:00 AM"
                      className="flex-1 px-3 py-2 rounded-lg border border-border bg-background text-foreground font-sans text-sm focus:outline-none focus:ring-2 focus:ring-secondary"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Save button */}
        <div className="mt-8 flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-8 py-3 rounded-xl bg-primary text-primary-foreground font-serif text-base font-semibold hover:opacity-90 transition-opacity disabled:opacity-60"
          >
            <Save size={18} />
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          {saved && (
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2 text-green-700 font-sans text-sm"
            >
              <CheckCircle size={18} />
              Saved! Website updated.
            </motion.div>
          )}
        </div>

        <p className="mt-6 text-xs text-muted-foreground font-sans">
          Changes go live immediately on the public website. Go to <a href="/" className="underline text-accent">homepage</a> to see them.
        </p>
      </div>
    </div>
  );
}

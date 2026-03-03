import { useState, useEffect } from 'react';
import { SYLLABUS_DATA, TRACKING_COLS } from '../data/syllabus';

export interface Learning {
  id: string;
  date: string;
  subject: string;
  chapter: string;
  task: string;
  completed: boolean;
}

export interface AppData {
  progress: Record<string, Record<string, Record<string, boolean>>>;
  tests: Array<{ id: number; name: string; date: string; p: number | string; c: number | string; m: number | string; total: number }>;
  events: Record<string, Array<{ title: string }>>;
  theme: 'light' | 'dark' | 'system';
  targetDate: string;
  syllabus: Record<string, Array<{ name: string; chapters: string[] }>>;
  trackingCols: Record<string, string[]>;
  learnings: Learning[];
}

const DEFAULT_DATA: AppData = {
  progress: {},
  tests: [],
  events: {},
  theme: 'system',
  targetDate: '2026-01-20',
  syllabus: SYLLABUS_DATA,
  trackingCols: TRACKING_COLS,
  learnings: []
};

export function useAppData() {
  const [user, setUser] = useState<{ id: number; username: string } | null>(null);
  const [data, setData] = useState<AppData>(DEFAULT_DATA);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Check auth status on mount
  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => {
        if (res.ok) return res.json();
        throw new Error('Not logged in');
      })
      .then(res => {
        setUser(res.user);
        fetchData();
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch('/api/data');
      if (res.ok) {
        const { data: serverData } = await res.json();
        // Merge with default to ensure structure exists
        setData({ 
          ...DEFAULT_DATA, 
          ...serverData,
          syllabus: serverData.syllabus || DEFAULT_DATA.syllabus,
          trackingCols: serverData.trackingCols || DEFAULT_DATA.trackingCols,
          learnings: serverData.learnings || DEFAULT_DATA.learnings
        });
      }
    } catch (err) {
      console.error('Failed to fetch data', err);
    } finally {
      setLoading(false);
    }
  };

  const saveData = async (newData: AppData) => {
    setData(newData);
    if (user) {
      setSyncing(true);
      try {
        await fetch('/api/data', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ data: newData })
        });
      } catch (err) {
        console.error('Failed to sync', err);
      } finally {
        setSyncing(false);
      }
    }
  };

  const login = async (u: { id: number; username: string }) => {
    setUser(u);
    await fetchData();
  };

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setData(DEFAULT_DATA);
  };

  return { user, data, loading, syncing, updateData: saveData, login, logout };
}

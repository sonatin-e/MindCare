import type { CreateMoodInput, MoodEntry, MoodOption, MoodSummary } from '../types/wellness';

export interface MoodRepository {
  listEntries(): Promise<MoodEntry[]>;
  createEntry(input: CreateMoodInput): Promise<MoodEntry>;
  deleteEntry(id: string): Promise<void>;
}

class ExpressMoodRepository implements MoodRepository {
  async listEntries(): Promise<MoodEntry[]> {
    const res = await fetch('/api/moods');
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Unable to load mood entries.');
    }
    return Array.isArray(data.entries) ? data.entries : [];
  }

  async createEntry(input: CreateMoodInput): Promise<MoodEntry> {
    const res = await fetch('/api/moods', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Unable to save mood entry.');
    }
    return data.entry as MoodEntry;
  }

  async deleteEntry(id: string): Promise<void> {
    const res = await fetch(`/api/moods/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || 'Unable to delete mood entry.');
    }
  }
}

export const moodRepository: MoodRepository = new ExpressMoodRepository();

export function computeMoodSummary(entries: MoodEntry[]): MoodSummary {
  if (entries.length === 0) {
    return {
      totalEntries: 0,
      averageStress: null,
      latestEntry: null,
      topMood: null,
      activeDaysCount: 0,
    };
  }

  const now = Date.now();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
  const recentEntries = entries.filter(
    (e) => now - new Date(e.createdAt).getTime() <= sevenDaysMs
  );
  const pool = recentEntries.length > 0 ? recentEntries : entries;
  const avg =
    pool.reduce((sum, item) => sum + item.stressLevel, 0) / pool.length;

  const moodCounts = new Map<MoodOption, number>();
  const uniqueDays = new Set<string>();

  for (const entry of entries) {
    moodCounts.set(entry.mood, (moodCounts.get(entry.mood) ?? 0) + 1);
    const dayKey = new Date(entry.createdAt).toLocaleDateString('en-CA');
    uniqueDays.add(dayKey);
  }

  let topMood: MoodOption | null = null;
  let maxCount = 0;
  for (const [mood, count] of moodCounts.entries()) {
    if (count > maxCount) {
      maxCount = count;
      topMood = mood;
    }
  }

  return {
    totalEntries: entries.length,
    averageStress: Number(avg.toFixed(1)),
    latestEntry: entries[0],
    topMood,
    activeDaysCount: uniqueDays.size,
  };
}

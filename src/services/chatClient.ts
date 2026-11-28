import type { ChatMessage, MoodSummary } from '../types/wellness';

export interface SendChatResponse {
  reply: string;
  crisisFlag: boolean;
}

export async function sendWellnessMessage(
  message: string,
  history: ChatMessage[],
  summary?: MoodSummary
): Promise<SendChatResponse> {
  const payload = {
    message,
    history: history.map((item) => ({
      role: item.role,
      content: item.content,
    })),
    context: summary?.latestEntry
      ? {
          latestMood: summary.latestEntry.mood,
          latestStressLevel: summary.latestEntry.stressLevel,
          recentAverageStress: summary.averageStress,
        }
      : undefined,
  };

  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || 'Unable to get a response from the AI Wellness Companion.');
  }

  return {
    reply: String(data.reply ?? ''),
    crisisFlag: Boolean(data.crisisFlag),
  };
}

import { collection, doc, setDoc, getDocs, query, orderBy, limit, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';

const SESSION_STORAGE = 'great_tiebreaker_session_id_v1';

export function getOrCreateSessionId(): string {
  try {
    let sid = localStorage.getItem(SESSION_STORAGE);
    if (!sid || !/^[a-zA-Z0-9_-]{1,128}$/.test(sid)) {
      sid = 'session_' + Math.random().toString(36).substring(2) + Date.now().toString(36);
      localStorage.setItem(SESSION_STORAGE, sid);
    }
    return sid;
  } catch (e) {
    return 'session_default';
  }
}

export async function logVisitEvent(sessionId: string) {
  try {
    const visitLoggedKey = `visit_logged_${sessionId}`;
    if (sessionStorage.getItem(visitLoggedKey)) return;

    const eventId = `visit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    await setDoc(doc(db, 'analytics_events', eventId), {
      id: eventId,
      eventType: 'visit',
      sessionId: sessionId.slice(0, 128),
      timestamp: serverTimestamp(),
    });
    sessionStorage.setItem(visitLoggedKey, 'true');
  } catch (err) {
    console.warn('Failed to log visit telemetry:', err);
  }
}

export async function logDecisionRunEvent(
  sessionId: string,
  modelUsed: string,
  isCustomKey: boolean,
  titleSnippet: string
) {
  try {
    const eventId = `run_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    await setDoc(doc(db, 'analytics_events', eventId), {
      id: eventId,
      eventType: 'decision_run',
      sessionId: sessionId.slice(0, 128),
      modelUsed: (modelUsed || 'gemini-3.1-flash-lite').slice(0, 64),
      isCustomKey: Boolean(isCustomKey),
      timestamp: serverTimestamp(),
      titleSnippet: (titleSnippet || '').slice(0, 80),
    });
  } catch (err) {
    console.warn('Failed to log decision run telemetry:', err);
  }
}

export interface AnalyticsSummary {
  totalVisits: number;
  totalDecisionRuns: number;
  uniqueVisitors: number;
  freeRuns: number;
  byokRuns: number;
  modelBreakdown: Record<string, number>;
  recentRuns: Array<{
    id: string;
    timestamp: string;
    modelUsed: string;
    isCustomKey: boolean;
    titleSnippet: string;
  }>;
}

export async function fetchAnalyticsSummary(): Promise<AnalyticsSummary> {
  try {
    const q = query(collection(db, 'analytics_events'), orderBy('timestamp', 'desc'), limit(500));
    const snapshot = await getDocs(q);

    let totalVisits = 0;
    let totalDecisionRuns = 0;
    const sessionSet = new Set<string>();
    let freeRuns = 0;
    let byokRuns = 0;
    const modelBreakdown: Record<string, number> = {};
    const recentRuns: AnalyticsSummary['recentRuns'] = [];

    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      if (data.sessionId) {
        sessionSet.add(data.sessionId);
      }

      if (data.eventType === 'visit') {
        totalVisits++;
      } else if (data.eventType === 'decision_run') {
        totalDecisionRuns++;
        if (data.isCustomKey) {
          byokRuns++;
        } else {
          freeRuns++;
        }

        const model = data.modelUsed || 'gemini-3.1-flash-lite';
        modelBreakdown[model] = (modelBreakdown[model] || 0) + 1;

        if (recentRuns.length < 15) {
          const ts =
            data.timestamp && typeof data.timestamp.toDate === 'function'
              ? data.timestamp.toDate().toISOString()
              : typeof data.timestamp === 'string'
              ? data.timestamp
              : new Date().toISOString();

          recentRuns.push({
            id: data.id,
            timestamp: ts,
            modelUsed: model,
            isCustomKey: Boolean(data.isCustomKey),
            titleSnippet: data.titleSnippet || 'Untitled Dilemma',
          });
        }
      }
    });

    return {
      totalVisits: Math.max(totalVisits, sessionSet.size),
      totalDecisionRuns,
      uniqueVisitors: sessionSet.size,
      freeRuns,
      byokRuns,
      modelBreakdown,
      recentRuns,
    };
  } catch (err: any) {
    const code = String(err?.code || '').toLowerCase();
    const msg = String(err?.message || '').toLowerCase();
    if (
      code.includes('permission-denied') ||
      msg.includes('missing or insufficient permissions') ||
      msg.includes('permission-denied')
    ) {
      const deniedErr = new Error('ACCESS_DENIED');
      (deniedErr as any).code = 'permission-denied';
      throw deniedErr;
    }
    console.warn('Failed to fetch analytics summary:', err);
    return {
      totalVisits: 0,
      totalDecisionRuns: 0,
      uniqueVisitors: 0,
      freeRuns: 0,
      byokRuns: 0,
      modelBreakdown: {},
      recentRuns: [],
    };
  }
}

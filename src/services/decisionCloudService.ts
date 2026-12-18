import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  limit,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { DecisionAnalysisResponse, SavedDecision } from '../types/decision';

const MAX_FIRESTORE_DOC_BYTES = 800 * 1024; // Safety margin below Firestore's 1 MiB hard cap

function normalizeId(rawId: string): string {
  const cleaned = (rawId || `decision-${Date.now()}`)
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 128);
  return cleaned.length > 0 ? cleaned : `decision-${Date.now()}`;
}

function stripUndefinedDeep<T>(val: T): T {
  if (Array.isArray(val)) {
    return val.map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (val && typeof val === 'object') {
    const out: Record<string, any> = {};
    for (const [k, v] of Object.entries(val as Record<string, any>)) {
      if (v !== undefined) {
        out[k] = stripUndefinedDeep(v);
      }
    }
    return out as T;
  }
  return val;
}

export function sanitizeAnalysisForFirestore(
  analysis: DecisionAnalysisResponse
): DecisionAnalysisResponse {
  const safeOptionsAnalysis = Array.isArray(analysis?.optionsAnalysis)
    ? analysis.optionsAnalysis.slice(0, 5).map((opt) =>
        stripUndefinedDeep({
          optionName: String(opt?.optionName || 'Option').slice(0, 200),
          shortDescription: String(opt?.shortDescription || '').slice(0, 1000),
          pros: Array.isArray(opt?.pros) ? opt.pros.slice(0, 12) : [],
          cons: Array.isArray(opt?.cons) ? opt.cons.slice(0, 12) : [],
          swot: opt?.swot || {
            strengths: [],
            weaknesses: [],
            opportunities: [],
            threats: [],
            strategicAdvice: '',
          },
          ...(Array.isArray(opt?.customPros) ? { customPros: opt.customPros.slice(0, 20) } : {}),
          ...(Array.isArray(opt?.customCons) ? { customCons: opt.customCons.slice(0, 20) } : {}),
        })
      )
    : [];

  const safeCriteria = Array.isArray(analysis?.comparisonCriteria)
    ? analysis.comparisonCriteria.slice(0, 15).map((c) => stripUndefinedDeep(c))
    : [];

  const rawPct = Number(analysis?.tiebreakerVerdict?.confidencePercentage);
  const clampedPct = Number.isFinite(rawPct) ? Math.max(0, Math.min(100, Math.round(rawPct))) : 50;

  const safeVerdict = stripUndefinedDeep({
    recommendedOption: String(analysis?.tiebreakerVerdict?.recommendedOption || 'Option A').slice(0, 300),
    confidenceLevel: String(analysis?.tiebreakerVerdict?.confidenceLevel || 'Moderate').slice(0, 64),
    confidencePercentage: clampedPct,
    theCrucialTippingPoint: String(analysis?.tiebreakerVerdict?.theCrucialTippingPoint || '').slice(0, 1500),
    whatWouldFlipTheDecision: String(analysis?.tiebreakerVerdict?.whatWouldFlipTheDecision || '').slice(0, 1500),
    devilsAdvocateCounterpoint: String(analysis?.tiebreakerVerdict?.devilsAdvocateCounterpoint || '').slice(0, 1500),
    immediateNextStep24Hours: String(analysis?.tiebreakerVerdict?.immediateNextStep24Hours || '').slice(0, 1500),
    stressTestScenarios: Array.isArray(analysis?.tiebreakerVerdict?.stressTestScenarios)
      ? analysis.tiebreakerVerdict.stressTestScenarios.slice(0, 8)
      : [],
  });

  const payload: DecisionAnalysisResponse = {
    dilemmaSummary: String(analysis?.dilemmaSummary || '').slice(0, 4000),
    optionsAnalysis:
      safeOptionsAnalysis.length > 0
        ? safeOptionsAnalysis
        : [
            {
              optionName: 'Option A',
              shortDescription: '',
              pros: [],
              cons: [],
              swot: {
                strengths: [],
                weaknesses: [],
                opportunities: [],
                threats: [],
                strategicAdvice: '',
              },
            },
          ],
    comparisonCriteria: safeCriteria,
    tiebreakerVerdict: safeVerdict,
    gutCheckPrompt: String(analysis?.gutCheckPrompt || '').slice(0, 1500),
  };

  if (analysis?.modelUsed) {
    payload.modelUsed = String(analysis.modelUsed).slice(0, 64);
  }

  return payload;
}

function buildCloudDecisionPayload(uid: string, decision: SavedDecision) {
  const safeId = normalizeId(decision.id);
  const safeAnalysis = sanitizeAnalysisForFirestore(decision.analysis);

  let safeOptions = Array.isArray(decision.options)
    ? decision.options
        .map((o) => String(o || '').trim().slice(0, 150))
        .filter(Boolean)
        .slice(0, 5)
    : [];

  if (safeOptions.length === 0) {
    safeOptions = safeAnalysis.optionsAnalysis.map((o) => o.optionName.slice(0, 150)).slice(0, 5);
  }
  if (safeOptions.length === 0) {
    safeOptions = ['Option A'];
  }

  const safeStatus =
    decision.status === 'Decided' || decision.status === 'Archived' ? decision.status : 'Pending';

  const docData: Record<string, any> = {
    id: safeId,
    ownerId: uid,
    title: String(decision.title || 'Untitled Decision').trim().slice(0, 300) || 'Untitled Decision',
    options: safeOptions,
    status: safeStatus,
    analysis: safeAnalysis,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (decision.context) {
    docData.context = String(decision.context).slice(0, 2000);
  }
  if (decision.userPriorities) {
    docData.userPriorities = String(decision.userPriorities).slice(0, 600);
  }
  if (decision.chosenOption) {
    docData.chosenOption = String(decision.chosenOption).slice(0, 200);
  }
  if (decision.decisionNotes) {
    docData.decisionNotes = String(decision.decisionNotes).slice(0, 2000);
  }

  const approxBytes = new Blob([JSON.stringify(docData)]).size;
  if (approxBytes > MAX_FIRESTORE_DOC_BYTES) {
    throw new Error('Decision record exceeds the maximum allowed cloud storage size.');
  }

  return { safeId, docData };
}

function parseTimestampToIso(ts: any): string {
  if (ts && typeof ts.toDate === 'function') {
    return ts.toDate().toISOString();
  }
  if (typeof ts === 'string' && ts) {
    return ts;
  }
  return new Date().toISOString();
}

export function subscribeUserDecisions(
  uid: string,
  onDecisions: (decisions: SavedDecision[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  const colPath = `users/${uid}/decisions`;
  const q = query(collection(db, 'users', uid, 'decisions'), where('ownerId', '==', uid), limit(100));

  return onSnapshot(
    q,
    (snapshot) => {
      const list: SavedDecision[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        list.push({
          id: d.id || docSnap.id,
          createdAt: parseTimestampToIso(d.createdAt),
          updatedAt: parseTimestampToIso(d.updatedAt),
          title: d.title || 'Untitled Decision',
          options: Array.isArray(d.options) ? d.options : [],
          context: d.context || '',
          userPriorities: d.userPriorities || '',
          status: d.status || 'Pending',
          chosenOption: d.chosenOption,
          decisionNotes: d.decisionNotes,
          analysis: d.analysis,
        });
      });
      list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
      onDecisions(list);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.LIST, colPath);
      } catch (wrapped: any) {
        onError?.(wrapped);
      }
    }
  );
}

export async function saveDecisionToCloud(uid: string, decision: SavedDecision): Promise<string> {
  const { safeId, docData } = buildCloudDecisionPayload(uid, decision);
  const path = `users/${uid}/decisions/${safeId}`;
  try {
    await setDoc(doc(db, 'users', uid, 'decisions', safeId), docData);
    return safeId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDecisionInCloud(
  uid: string,
  decisionId: string,
  updates: {
    status?: 'Pending' | 'Decided' | 'Archived';
    chosenOption?: string;
    decisionNotes?: string;
    analysis?: DecisionAnalysisResponse;
  }
): Promise<void> {
  const safeId = normalizeId(decisionId);
  const path = `users/${uid}/decisions/${safeId}`;
  const payload: Record<string, any> = {
    updatedAt: serverTimestamp(),
  };

  if (updates.status !== undefined) {
    payload.status =
      updates.status === 'Decided' || updates.status === 'Archived' ? updates.status : 'Pending';
  }
  if (updates.chosenOption !== undefined) {
    payload.chosenOption = String(updates.chosenOption).slice(0, 200);
  }
  if (updates.decisionNotes !== undefined) {
    payload.decisionNotes = String(updates.decisionNotes).slice(0, 2000);
  }
  if (updates.analysis !== undefined) {
    payload.analysis = sanitizeAnalysisForFirestore(updates.analysis);
  }

  try {
    await updateDoc(doc(db, 'users', uid, 'decisions', safeId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDecisionFromCloud(uid: string, decisionId: string): Promise<void> {
  const safeId = normalizeId(decisionId);
  const path = `users/${uid}/decisions/${safeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'decisions', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function transferLocalDecisionsToCloud(
  uid: string,
  localDecisions: SavedDecision[],
  existingCloudIds: Set<string>
): Promise<number> {
  const toTransfer = localDecisions.filter((d) => !existingCloudIds.has(normalizeId(d.id)));
  if (toTransfer.length === 0) return 0;

  const colPath = `users/${uid}/decisions`;
  try {
    let transferred = 0;
    // Commit in batches of up to 250 to stay well below Firestore batch limits
    for (let i = 0; i < toTransfer.length; i += 250) {
      const chunk = toTransfer.slice(i, i + 250);
      const batch = writeBatch(db);
      for (const decision of chunk) {
        const { safeId, docData } = buildCloudDecisionPayload(uid, decision);
        batch.set(doc(db, 'users', uid, 'decisions', safeId), docData);
        transferred++;
      }
      await batch.commit();
    }
    return transferred;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, colPath);
  }
}

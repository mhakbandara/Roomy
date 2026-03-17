import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { firestoreDb } from "./config";

function assertFirestoreConfigured() {
  if (!firestoreDb) {
    throw new Error(
      "Firebase is not configured. Set VITE_FIREBASE_* env vars and restart the dev server.",
    );
  }
}

export async function createRoomDesign({ userId, design }) {
  assertFirestoreConfigured();
  const ref = await addDoc(collection(firestoreDb, "roomDesigns"), {
    ...design,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateRoomDesign({ designId, design }) {
  assertFirestoreConfigured();
  await updateDoc(doc(firestoreDb, "roomDesigns", designId), {
    ...design,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteRoomDesign({ designId }) {
  assertFirestoreConfigured();
  await deleteDoc(doc(firestoreDb, "roomDesigns", designId));
}

export async function getRoomDesign({ designId }) {
  assertFirestoreConfigured();
  const snapshot = await getDoc(doc(firestoreDb, "roomDesigns", designId));
  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() };
}

export async function listRoomDesignsForUser({ userId, limitCount = 50 }) {
  assertFirestoreConfigured();
  try {
    const q = query(
      collection(firestoreDb, "roomDesigns"),
      where("userId", "==", userId),
      orderBy("updatedAt", "desc"),
    );
    const snapshot = await getDocs(q);
    return snapshot.docs
      .slice(0, limitCount)
      .map((d) => ({ id: d.id, ...d.data() }));
  } catch (e) {
    const code = e?.code ?? "";
    const message = `${e?.message ?? ""}`;
    const needsIndex =
      code === "failed-precondition" &&
      (message.includes("requires an index") ||
        message.includes("create it here"));

    if (!needsIndex) throw e;

    const fallbackQuery = query(
      collection(firestoreDb, "roomDesigns"),
      where("userId", "==", userId),
    );
    const snapshot = await getDocs(fallbackQuery);

    const docs = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
    const score = (ts) => {
      if (!ts) return 0;
      if (typeof ts?.toMillis === "function") return ts.toMillis();
      if (typeof ts?.seconds === "number") return ts.seconds * 1000;
      const n = Number(ts);
      return Number.isFinite(n) ? n : 0;
    };

    return docs
      .sort((a, b) => score(b.updatedAt) - score(a.updatedAt))
      .slice(0, limitCount);
  }
}

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAStD_QfWhPN3iPCyGQ9Gh5gGwR0grlpkM",
  authDomain: "https://firebaseapp.com",
  projectId: "ajenda-app-74b1b",
  storageBucket: "ajenda-app-74b1b.firebasestorage.app",
  messagingSenderId: "588641705624",
  appId: "1:588641705624:web:e14471df2873a2ca463aed",
  measurementId: "G-JDNZH4FQDE"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let unsub: (() => void) | null = null;
let lastHash = '';

const IGNORED = ['ajenda_sync_code', 'ajenda_gemini_key', 'ajenda_key', 'ajenda_contacts'];

const getLocalData = () => {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && !IGNORED.includes(k)) {
      data[k] = localStorage.getItem(k) || '';
    }
  }
  return data;
};

export async function syncNow(forcePull = false): Promise<string> {
  const code = (localStorage.getItem('ajenda_sync_code') || '').trim();
  if (code.length < 12) return 'أدخل كوداً من 12 حرفاً أولاً';

  const ref = doc(db, 'offices', code);
  const local = getLocalData();

  if (forcePull || Object.keys(local).length === 0) {
    const snap = await getDoc(ref);
    if (snap.exists() && snap.data()?.store) {
      const remote = snap.data().store;
      Object.keys(remote).forEach((k) => localStorage.setItem(k, remote[k]));
      lastHash = JSON.stringify(remote);
      window.location.reload();
      return 'تم جلب البيانات من السحابة';
    }
  }

  if (Object.keys(local).length > 0) {
    lastHash = JSON.stringify(local);
    await setDoc(ref, { store: local, updatedAt: Date.now() }, { merge: true });
    return 'تم رفع البيانات للسحابة بنجاح';
  }
  return 'لا توجد بيانات محلية لرفعها بعد';
}

export function initCloudSync() {
  const code = (localStorage.getItem('ajenda_sync_code') || '').trim();
  if (code.length < 12) return;

  if (unsub) unsub();
  const ref = doc(db, 'offices', code);

  unsub = onSnapshot(ref, (snap) => {
    if (!snap.exists() || !snap.data()?.store) return;
    const remote = snap.data().store;
    const remoteStr = JSON.stringify(remote);
    if (remoteStr !== lastHash && remoteStr !== JSON.stringify(getLocalData())) {
      lastHash = remoteStr;
      Object.keys(remote).forEach((k) => localStorage.setItem(k, remote[k]));
      window.location.reload();
    }
  });

  setInterval(async () => {
    if (!navigator.onLine) return;
    const current = getLocalData();
    const currentStr = JSON.stringify(current);
    if (currentStr !== lastHash && Object.keys(current).length > 0) {
      lastHash = currentStr;
      try {
        await setDoc(ref, { store: current, updatedAt: Date.now() }, { merge: true });
      } catch {}
    }
  }, 4000);
}

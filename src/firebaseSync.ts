import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, onSnapshot } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAStD_QfWhPN3iPCyGQ9Gh5gGwR0grlpkM",
  authDomain: "ajenda-app-74b1b.firebaseapp.com",
  projectId: "ajenda-app-74b1b",
  storageBucket: "ajenda-app-74b1b.firebasestorage.app",
  messagingSenderId: "588641705624",
  appId: "1:588641705624:web:e14471df2873a2ca463aed",
  measurementId: "G-JDNZH4FQDE"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let isApplyingRemote = false;
let lastHash = '';

const getLocalData = () => {
  const data: Record<string, string> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k !== 'ajenda_sync_code' && k !== 'ajenda_gemini_key' && k !== 'ajenda_key') {
      data[k] = localStorage.getItem(k) || '';
    }
  }
  return data;
};

export function initCloudSync() {
  const code = (localStorage.getItem('ajenda_sync_code') || '').trim();
  if (code.length < 12) return;

  const ref = doc(db, 'offices', code);

  onSnapshot(ref, (snap) => {
    if (!snap.exists()) return;
    const remote = snap.data()?.store || {};
    const remoteStr = JSON.stringify(remote);
    if (remoteStr === lastHash) return;

    isApplyingRemote = true;
    lastHash = remoteStr;
    Object.keys(remote).forEach((k) => {
      if (localStorage.getItem(k) !== remote[k]) {
        localStorage.setItem(k, remote[k]);
      }
    });
    isApplyingRemote = false;
    window.dispatchEvent(new Event('storage'));
  });

  setInterval(async () => {
    if (isApplyingRemote || !navigator.onLine) return;
    const current = getLocalData();
    const currentStr = JSON.stringify(current);
    if (currentStr !== lastHash && Object.keys(current).length > 0) {
      lastHash = currentStr;
      try {
        await setDoc(ref, { store: current, updatedAt: Date.now() }, { merge: true });
      } catch {}
    }
  }, 3000);
}

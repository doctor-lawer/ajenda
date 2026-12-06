const DB_NAME = 'ajenda_legal_files_db';
const DB_VERSION = 1;
const STORE_NAME = 'files';

interface StoredBinaryFile {
  id: string;
  blob: Blob;
  name: string;
  type: string;
  size: number;
  updatedAt: string;
}

function openFilesDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('المتصفح الحالي لا يدعم قاعدة البيانات المحلية للملفات الكبيرة (IndexedDB).'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error || new Error('تعذر فتح قاعدة بيانات الملفات المحلية.'));
  });
}

export async function saveLibraryBinaryFile(
  id: string,
  file: Blob,
  name: string
): Promise<void> {
  const db = await openFilesDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record: StoredBinaryFile = {
      id,
      blob: file,
      name,
      type: file.type || 'application/pdf',
      size: file.size,
      updatedAt: new Date().toISOString(),
    };
    const req = store.put(record);
    req.onerror = () => reject(req.error || new Error('فشل حفظ ملف PDF في الذاكرة المحلية.'));
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('تعذر إتمام حفظ الملف الكبير.'));
    };
  });
}

export async function getLibraryBinaryFile(
  id: string
): Promise<StoredBinaryFile | null> {
  const db = await openFilesDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const req = store.get(id);
    req.onsuccess = () => {
      db.close();
      resolve((req.result as StoredBinaryFile | undefined) || null);
    };
    req.onerror = () => {
      db.close();
      reject(req.error || new Error('تعذر استرجاع الملف من الذاكرة المحلية.'));
    };
  });
}

export async function deleteLibraryBinaryFile(id: string): Promise<void> {
  const db = await openFilesDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('تعذر حذف الملف من الذاكرة المحلية.'));
    };
  });
}

export function formatFileSize(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

const DB_NAME = 'richa_portfolio_media_v1';
const STORE_NAME = 'media_blobs';

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = window.indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveMediaBlob(key: string, file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put({ blob: file, name: file.name, type: file.type }, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback gracefully to session Object URL if IndexedDB is blocked
  }
  return objectUrl;
}

export async function loadMediaBlobUrl(
  key: string
): Promise<{ url: string; name: string; type: string } | null> {
  try {
    const db = await openDb();
    const record = await new Promise<{ blob: Blob; name: string; type: string } | undefined>(
      (resolve, reject) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = () => resolve(req.result as { blob: Blob; name: string; type: string } | undefined);
        req.onerror = () => reject(req.error);
      }
    );
    db.close();
    if (!record?.blob) return null;
    return {
      url: URL.createObjectURL(record.blob),
      name: record.name,
      type: record.type,
    };
  } catch {
    return null;
  }
}

export async function clearMediaBlobs(): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

// =========================================================
// Saarthy — Local IndexedDB Database (SaarthyLocalDB)
// Ensures every record is always persisted locally & offline
// =========================================================

const DB_NAME = 'SaarthyDB_v1';
const DB_VERSION = 1;
const STORES = ['medicines', 'routines', 'appointments', 'contacts', 'vitals', 'profile'];

let dbPromise = null;

function openLocalDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = (e) => {
      const database = e.target.result;
      STORES.forEach((storeName) => {
        if (!database.objectStoreNames.contains(storeName)) {
          const store = database.createObjectStore(storeName, { keyPath: '_key' });
          store.createIndex('by_uid', 'uid', { unique: false });
        }
      });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function makeKey(uid, id) {
  return `${uid}::${id}`;
}

export const SaarthyLocalDB = {
  async listByUid(storeName, uid) {
    const db = await openLocalDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const index = tx.objectStore(storeName).index('by_uid');
      const req = index.getAll(uid);
      req.onsuccess = () => {
        const items = (req.result || []).map(({ _key, uid: _u, ...rest }) => rest);
        resolve(items);
      };
      req.onerror = () => reject(req.error);
    });
  },

  async replaceAllForUid(storeName, uid, items) {
    const db = await openLocalDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const index = store.index('by_uid');
      const keysReq = index.getAllKeys(uid);
      keysReq.onsuccess = () => {
        (keysReq.result || []).forEach((k) => store.delete(k));
        (items || []).forEach((item) => {
          store.put({ ...item, uid, _key: makeKey(uid, item.id) });
        });
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async putItem(storeName, uid, id, data) {
    const db = await openLocalDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put({ ...data, id, uid, _key: makeKey(uid, id) });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  },

  async getItem(storeName, uid, id) {
    const db = await openLocalDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(makeKey(uid, id));
      req.onsuccess = () => {
        if (!req.result) return resolve(null);
        const { _key, uid: _u, id: _id, ...rest } = req.result;
        resolve(rest);
      };
      req.onerror = () => reject(req.error);
    });
  },

  async deleteItem(storeName, uid, id) {
    const db = await openLocalDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(makeKey(uid, id));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
};

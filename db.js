/* 데이터 저장 — 폰 브라우저 안의 IndexedDB.
   구조: books / sessions / quotes (안드로이드 Room DB로 그대로 옮길 수 있게 평평하게 유지) */
const DB = (() => {
  const NAME = 'reading-log';
  const VERSION = 1;
  const STORES = ['books', 'sessions', 'quotes'];
  let dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(NAME, VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        for (const s of STORES) {
          if (!db.objectStoreNames.contains(s)) {
            const os = db.createObjectStore(s, { keyPath: 'id' });
            if (s !== 'books') os.createIndex('bookId', 'bookId');
          }
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  }

  async function tx(store, mode, fn) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const t = db.transaction(store, mode);
      const os = t.objectStore(store);
      let result;
      Promise.resolve(fn(os)).then((r) => { result = r; });
      t.oncomplete = () => resolve(result);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error);
    });
  }

  const reqP = (r) => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });

  return {
    STORES,
    async all(store) {
      return tx(store, 'readonly', (os) => reqP(os.getAll()));
    },
    async put(store, obj) {
      obj.updatedAt = new Date().toISOString();
      await tx(store, 'readwrite', (os) => { os.put(obj); });
      return obj;
    },
    async del(store, id) {
      await tx(store, 'readwrite', (os) => { os.delete(id); });
    },
    async clear(store) {
      await tx(store, 'readwrite', (os) => { os.clear(); });
    },
    async bulkPut(store, list) {
      await tx(store, 'readwrite', (os) => { for (const o of list) os.put(o); });
    }
  };
})();

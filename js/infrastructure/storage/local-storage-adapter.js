/** Browser-only persistence adapter. Swap this adapter for an API client without changing repositories. */
export class LocalStorageAdapter {
  constructor(storage = window.localStorage) { this.storage = storage; }
  read(key) { try { const value=this.storage.getItem(key); return value ? JSON.parse(value) : null; } catch { return null; } }
  write(key, value) { try { this.storage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } }
}

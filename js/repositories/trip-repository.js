import { LocalStorageAdapter } from '../infrastructure/storage/local-storage-adapter.js';

/** Data access boundary for the frontend prototype; future API repository keeps this contract. */
export class TripRepository {
  constructor({key, adapter = new LocalStorageAdapter()} = {}) { this.key=key; this.adapter=adapter; }
  load() { return this.adapter.read(this.key); }
  save(state) { return this.adapter.write(this.key,state); }
}

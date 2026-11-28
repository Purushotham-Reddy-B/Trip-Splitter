import type { StorageLike } from './ExpenseRepository';

export const TRIP_NAME_STORAGE_KEY = 'trip-splitter:trip-name:v1';

/** Reads and writes the user's ledger name to a StorageLike backend. */
export class TripNameRepository {
  private readonly storage: StorageLike;
  private readonly key: string;

  constructor(storage: StorageLike, key: string = TRIP_NAME_STORAGE_KEY) {
    this.storage = storage;
    this.key = key;
  }

  load(fallback: string = ''): string {
    try {
      const saved = this.storage.getItem(this.key);
      if (saved === null) {
        return fallback;
      }
      const parsed: unknown = JSON.parse(saved);
      return typeof parsed === 'string' ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  save(tripName: string): boolean {
    try {
      this.storage.setItem(this.key, JSON.stringify(tripName));
      return true;
    } catch {
      return false;
    }
  }
}

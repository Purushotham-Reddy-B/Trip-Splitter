import type { StorageLike } from '../logic/storage/ExpenseRepository';

/** Safely resolves `window.localStorage` when running in a browser context. */
export class BrowserStorageProvider {
  getStorage(): StorageLike | undefined {
    if (typeof window === 'undefined') {
      return undefined;
    }
    try {
      return window.localStorage;
    } catch {
      return undefined;
    }
  }
}

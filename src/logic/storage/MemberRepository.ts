import type { Member } from '../../models/member';
import { TypeGuards } from '../guards/TypeGuards';
import type { StorageLike } from './ExpenseRepository';

export const MEMBERS_STORAGE_KEY = 'trip-splitter:members:v1';

/** Reads and writes validated member lists to a StorageLike backend. */
export class MemberRepository {
  private readonly storage: StorageLike;
  private readonly guards: TypeGuards;
  private readonly key: string;

  constructor(storage: StorageLike, key: string = MEMBERS_STORAGE_KEY, guards: TypeGuards = new TypeGuards()) {
    this.storage = storage;
    this.key = key;
    this.guards = guards;
  }

  load(fallback: readonly Member[]): Member[] {
    try {
      const saved = this.storage.getItem(this.key);
      if (saved === null) {
        return [...fallback];
      }
      const parsed: unknown = JSON.parse(saved);
      return this.guards.isMemberList(parsed) ? parsed : [...fallback];
    } catch {
      return [...fallback];
    }
  }

  save(members: readonly Member[]): boolean {
    try {
      this.storage.setItem(this.key, JSON.stringify(members));
      return true;
    } catch {
      return false;
    }
  }
}

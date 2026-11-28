import { describe, expect, it } from 'vitest';
import { SAMPLE_EXPENSES, SAMPLE_MEMBERS } from '../data/sampleData';
import { MemberManager } from '../logic/members/MemberManager';
import type { StorageLike } from '../logic/storage/ExpenseRepository';
import { MEMBERS_STORAGE_KEY, MemberRepository } from '../logic/storage/MemberRepository';

function memoryStorage(initial: Record<string, string> = {}): StorageLike {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => {
      data.set(key, value);
    },
  };
}

describe('MemberManager', () => {
  const manager = new MemberManager();

  it('rejects empty, overly long, or duplicate friend names', () => {
    expect(manager.validateNewName('   ', SAMPLE_MEMBERS)).toEqual({
      ok: false,
      error: 'Enter a friend name',
    });
    expect(manager.validateNewName('x'.repeat(31), SAMPLE_MEMBERS)).toEqual({
      ok: false,
      error: 'Name must be at most 30 characters',
    });
    expect(manager.validateNewName(' aarav ', SAMPLE_MEMBERS)).toEqual({
      ok: false,
      error: 'aarav is already in the trip',
    });
  });

  it('trims valid new friend names', () => {
    expect(manager.validateNewName('  Neha  ', SAMPLE_MEMBERS)).toEqual({
      ok: true,
      name: 'Neha',
    });
  });

  it('blocks removing a friend referenced by an expense and allows removing unused ones', () => {
    expect(manager.canRemove('m1', SAMPLE_EXPENSES)).toBe(false);
    expect(manager.canRemove('m5', SAMPLE_EXPENSES)).toBe(false);
    expect(manager.canRemove('m6', SAMPLE_EXPENSES)).toBe(true);
    expect(manager.canRemove('m1', [])).toBe(true);
  });
});

describe('MemberRepository', () => {
  it('falls back to sample members when nothing or invalid data is saved', () => {
    expect(new MemberRepository(memoryStorage()).load(SAMPLE_MEMBERS)).toEqual(SAMPLE_MEMBERS);
    expect(
      new MemberRepository(memoryStorage({ [MEMBERS_STORAGE_KEY]: '{bad' })).load(SAMPLE_MEMBERS),
    ).toEqual(SAMPLE_MEMBERS);
  });

  it('saves and loads custom member lists', () => {
    const repo = new MemberRepository(memoryStorage());
    const custom = [
      { id: 'u1', name: 'Neha' },
      { id: 'u2', name: 'Vikram' },
    ];
    expect(repo.save(custom)).toBe(true);
    expect(repo.load(SAMPLE_MEMBERS)).toEqual(custom);
  });
});

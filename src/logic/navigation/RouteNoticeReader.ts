import { TypeGuards } from '../guards/TypeGuards';

/** Extracts a non-empty notice string from React Router navigation state. */
export class RouteNoticeReader {
  private readonly guards: TypeGuards;

  constructor(guards: TypeGuards = new TypeGuards()) {
    this.guards = guards;
  }

  read(state: unknown): string | null {
    if (this.guards.isRecord(state) && typeof state.notice === 'string' && state.notice.trim() !== '') {
      return state.notice;
    }
    return null;
  }
}

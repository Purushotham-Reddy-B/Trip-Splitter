export type TripNameCheck = { ok: true; name: string } | { ok: false; error: string };

const MAX_TRIP_NAME_LENGTH = 40;

/** Validates a user-entered trip/ledger name. */
export class TripNameValidator {
  validate(rawName: string): TripNameCheck {
    const trimmed = rawName.trim();
    if (trimmed === '') {
      return { ok: false, error: 'Enter a ledger name' };
    }
    if (trimmed.length > MAX_TRIP_NAME_LENGTH) {
      return { ok: false, error: `Ledger name must be at most ${MAX_TRIP_NAME_LENGTH} characters` };
    }
    return { ok: true, name: trimmed };
  }
}

import { IsoDateHelper } from './dates/IsoDateHelper';

export { IsoDateHelper };

const dateHelper = new IsoDateHelper();

export function toIsoDate(date: Date): string {
  return dateHelper.toIsoDate(date);
}

export function isValidIsoDate(text: string): boolean {
  return dateHelper.isValidIsoDate(text);
}

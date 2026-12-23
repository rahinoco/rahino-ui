import { createContext, useContext, type ReactNode } from 'react';
import { normalizeDigits, type DateTimeNumerals } from '../../utils/dateTime';

const Numerals = createContext<DateTimeNumerals>('arabext');

export function NumeralsProvider({ numerals, children }: { numerals: DateTimeNumerals; children: ReactNode }) {
  return <Numerals.Provider value={numerals}>{children}</Numerals.Provider>;
}

export function useNumerals(numerals?: DateTimeNumerals, script?: 'fa' | 'latin') {
  const inherited = useContext(Numerals);
  return numerals ?? (script === 'latin' ? 'latn' : script === 'fa' ? 'arabext' : inherited);
}

export function normalizeDecimal(value: string) {
  return normalizeDigits(value).replaceAll('٫', '.').replaceAll('−', '-');
}

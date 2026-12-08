import { KEYS, type MsgKey } from "./keys";
import { MSG_A } from "./messages-a";
import { MSG_B } from "./messages-b";

const ALL = { ...MSG_A, ...MSG_B };

export type Catalog = Record<MsgKey, string>;
const cache: Record<string, Catalog> = {};

/** Build (and cache) the key→string map for a language; missing slots fall back to Hindi then English. */
export function getCatalog(code: string): Catalog {
  if (cache[code]) return cache[code];
  const arr = ALL[code] ?? [];
  const hi = ALL.hi, en = ALL.en;
  const out = {} as Catalog;
  KEYS.forEach((k, i) => {
    out[k] = arr[i] || hi[i] || en[i] || k;
  });
  return (cache[code] = out);
}

export const CATALOG_SIZES = Object.fromEntries(Object.entries(ALL).map(([k, v]) => [k, v.length]));
export const EXPECTED = KEYS.length;

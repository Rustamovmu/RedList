/**
 * Population counts are stored as bigint. JSON has no bigint, so they are serialized as strings
 * to avoid silent precision loss. Clients must treat them as strings.
 */
export function installBigIntJson() {
  (BigInt.prototype as unknown as { toJSON: () => string }).toJSON = function (this: bigint) {
    return this.toString();
  };
}

/** Canonical JSON for comparisons: object keys sorted, null/undefined dropped. Arrays keep their order. */
export function canon(v: unknown): unknown {
  if (Array.isArray(v)) return v.map(canon);
  if (v && typeof v === 'object') {
    const out: Record<string, unknown> = {};
    for (const k of Object.keys(v as Record<string, unknown>).sort()) {
      const x = (v as Record<string, unknown>)[k];
      if (x !== null && x !== undefined) out[k] = canon(x);
    }
    return out;
  }
  return v;
}

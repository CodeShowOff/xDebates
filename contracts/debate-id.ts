import Hashids from "hashids";

const DEBATE_ID_SALT = "xdebates-debate-id-salt";
const DEBATE_ID_MIN_LENGTH = 8;

const hashids = new Hashids(DEBATE_ID_SALT, DEBATE_ID_MIN_LENGTH);

/**
 * Encode a numeric debate ID into an opaque URL-safe string.
 */
export function encodeDebateId(id: number): string {
  return hashids.encode(id);
}

/**
 * Decode an opaque debate key back into the original numeric debate ID.
 */
export function decodeDebateId(value: string): number | null {
  if (!value) return null;
  let result: ReturnType<typeof hashids.decode>;
  try {
    result = hashids.decode(value);
  } catch {
    return null;
  }
  if (result.length !== 1) return null;
  const id = Number(result[0]);
  if (!Number.isSafeInteger(id) || id <= 0) return null;
  return id;
}

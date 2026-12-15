type PgLikeError = { code?: string; message?: string; details?: string };

const UNIQUE_MESSAGES: Record<string, string> = {
  vehicles_plate_number_key: "A vehicle with this plate number is already registered.",
  vehicles_chassis_number_key: "A vehicle with this chassis number is already registered.",
};

// Turns Postgres/PostgREST errors into messages an officer can act on.
export function friendlyDbError(e: unknown, fallback: string): string {
  const err = (e ?? {}) as PgLikeError;
  if (err.code === "23505") {
    const text = `${err.message ?? ""} ${err.details ?? ""}`;
    const hit = Object.keys(UNIQUE_MESSAGES).find((k) => text.includes(k));
    return hit ? UNIQUE_MESSAGES[hit] : "This record already exists.";
  }
  if (err.code === "42501") return "You do not have permission to do this.";
  return err.message || fallback;
}

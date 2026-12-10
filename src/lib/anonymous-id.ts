const STORAGE_KEY = "scl90_anonymous_id_v1";

export function getOrCreateAnonymousId(): string {
  if (typeof window === "undefined") {
    return "server-render";
  }

  let existing = window.localStorage.getItem(STORAGE_KEY);
  if (!existing) {
    const randomPart =
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    existing = `anon_${randomPart}`;
    window.localStorage.setItem(STORAGE_KEY, existing);
  }
  return existing;
}

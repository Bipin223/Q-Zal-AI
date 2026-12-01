// Browser/profile-scoped onboarding only; not a server identity or synced account.
const KEY = "qzal-beginner-guide-v1";
export const GUIDE_STEPS = 5;
const identity = (user) =>
  String(user?.id || user?.email || "learner")
    .trim()
    .toLowerCase();
export function guideProgress(user) {
  try {
    const row = JSON.parse(localStorage.getItem(KEY) || "{}")[identity(user)];
    return {
      step: Number.isInteger(row?.step)
        ? Math.min(GUIDE_STEPS - 1, Math.max(0, row.step))
        : 0,
      status: ["completed", "skipped", "in-progress"].includes(row?.status)
        ? row.status
        : "in-progress",
    };
  } catch {
    return { step: 0, status: "in-progress" };
  }
}
export function saveGuideProgress(user, step, status = "in-progress") {
  try {
    let rows = JSON.parse(localStorage.getItem(KEY) || "{}");
    if (!rows || typeof rows !== "object" || Array.isArray(rows)) rows = {};
    rows[identity(user)] = {
      step: Math.min(GUIDE_STEPS - 1, Math.max(0, step)),
      status,
      updatedAt: Date.now(),
    };
    localStorage.setItem(KEY, JSON.stringify(rows));
  } catch {
    /* Guide remains usable when progress cannot be remembered. */
  }
}
export function afterLoginPath(user) {
  return ["completed", "skipped"].includes(guideProgress(user).status)
    ? "/dashboard"
    : "/getting-started";
}

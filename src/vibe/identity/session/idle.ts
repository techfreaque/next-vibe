// Only newly issued interactive sessions get an activity timestamp. The
// initial rollout observes a full idle interval before any cohort can expire.
export const SESSION_IDLE_MS = 90 * 24 * 60 * 60 * 1000;
export const SESSION_TOUCH_INTERVAL_MS = 24 * 60 * 60 * 1000;
export const SESSION_IDLE_HEADER = "x-vibe-session-idle";
export const SESSION_IDLE_LOGIN_PARAM = "sessionExpired";
export const SESSION_IDLE_LOGIN_VALUE = "idle";

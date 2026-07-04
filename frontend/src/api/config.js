export function resolveApiBase(env = {}, windowObject = typeof window !== "undefined" ? window : {}) {
  const configuredUrl = env?.VITE_API_URL?.trim();
  if (configuredUrl) {
    return configuredUrl.replace(/\/$/, "");
  }

  const runtimeUrl = windowObject?.__MINUTEMIND_API_URL?.trim();
  if (runtimeUrl) {
    return runtimeUrl.replace(/\/$/, "");
  }

  return "/api";
}

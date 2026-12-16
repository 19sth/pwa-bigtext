export function register() {
  if (process.env.NODE_ENV !== "production") {
    return;
  }
  if (!("serviceWorker" in navigator)) {
    return;
  }

  window.addEventListener("load", () => {
    const publicUrl = process.env.PUBLIC_URL || "";
    const swUrl = `${publicUrl}/service-worker.js`;
    navigator.serviceWorker.register(swUrl).catch(() => {
      // The app still runs online when registration is blocked.
    });
  });
}

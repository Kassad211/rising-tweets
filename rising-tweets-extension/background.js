let lastNotification = 0;
const NOTIFY_COOLDOWN_MS = 10000;

browser.runtime.onMessage.addListener((msg) => {
  if (msg.type === "rising") {
    browser.storage.local.get({ count: 0, notify: true }).then((s) => {
      const count = s.count + 1;
      browser.storage.local.set({ count });
      browser.action.setBadgeText({ text: String(count) });
      browser.action.setBadgeBackgroundColor({ color: "#ff4500" });
      const now = Date.now();
      if (s.notify && now - lastNotification > NOTIFY_COOLDOWN_MS) {
        lastNotification = now;
        browser.notifications.create({
          type: "basic",
          iconUrl: "icon.svg",
          title: "Tweet « rising » détecté",
          message: msg.text || msg.url
        });
      }
    });
  } else if (msg.type === "reset") {
    browser.storage.local.set({ count: 0 });
    browser.action.setBadgeText({ text: "" });
  }
});

const countEl = document.getElementById("count");
const toggle = document.getElementById("enabled");

browser.storage.local.get({ count: 0, enabled: true }).then((s) => {
  countEl.textContent = String(s.count);
  toggle.checked = s.enabled;
});

toggle.addEventListener("change", () => {
  browser.storage.local.set({ enabled: toggle.checked });
});

document.getElementById("reset").addEventListener("click", async () => {
  await browser.runtime.sendMessage({ type: "reset" });
  countEl.textContent = "0";
});

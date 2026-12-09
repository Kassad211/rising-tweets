const fields = ["enabled", "highlight", "notify", "viewsThreshold"];
const status = document.getElementById("status");

const els = Object.fromEntries(fields.map((f) => [f, document.getElementById(f)]));

browser.storage.local
  .get({ enabled: true, highlight: true, notify: true, viewsThreshold: 0 })
  .then((s) => {
    for (const f of fields) {
      if (els[f].type === "checkbox") els[f].checked = s[f];
      else els[f].value = s[f];
    }
  });

for (const f of fields) {
  els[f].addEventListener("change", () => {
    const value =
      els[f].type === "checkbox" ? els[f].checked : Number(els[f].value) || 0;
    browser.storage.local.set({ [f]: value }).then(() => {
      status.textContent = "Enregistré.";
      setTimeout(() => (status.textContent = ""), 1500);
    });
  });
}

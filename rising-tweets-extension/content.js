const RISING_WORDS = /\b(trending|rising|populaire|tendance|viral)\b/i;
const VIEWS_RE = /([\d][\d.,]*)\s*(K|M)?\s*(views?|vues?)/i;

const state = {
  enabled: true,
  highlight: true,
  viewsThreshold: 0
};

browser.storage.local
  .get({ enabled: true, highlight: true, viewsThreshold: 0 })
  .then((saved) => {
    Object.assign(state, saved);
    if (state.enabled) start();
  });

browser.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;
  for (const [key, change] of Object.entries(changes)) {
    state[key] = change.newValue;
  }
});

function start() {
  scan(document);
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;
        if (node.matches?.('article[data-testid="tweet"]')) process(node);
        else node.querySelectorAll?.('article[data-testid="tweet"]').forEach(process);
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}

function scan(root) {
  root.querySelectorAll('article[data-testid="tweet"]').forEach(process);
}

function process(article) {
  if (article.dataset.rtDone) return;
  article.dataset.rtDone = "1";
  if (detectBadge(article) || detectViews(article)) {
    if (state.highlight) mark(article);
    notify(article);
  }
}

function detectBadge(article) {
  const els = article.querySelectorAll("span, a, div[aria-label]");
  for (const el of els) {
    if (el.closest('[data-testid="tweetText"]')) continue;
    const txt = (el.textContent || "").trim();
    if (txt && txt.length <= 40 && RISING_WORDS.test(txt)) return true;
    const aria = el.getAttribute("aria-label") || "";
    if (aria.length <= 60 && RISING_WORDS.test(aria)) return true;
  }
  return false;
}

function detectViews(article) {
  if (!state.viewsThreshold) return false;
  for (const el of article.querySelectorAll("[aria-label]")) {
    const m = (el.getAttribute("aria-label") || "").match(VIEWS_RE);
    if (!m) continue;
    let n = parseFloat(m[1].replace(",", "."));
    if (m[2] === "K") n *= 1e3;
    if (m[2] === "M") n *= 1e6;
    if (n >= state.viewsThreshold) return true;
  }
  return false;
}

function mark(article) {
  article.classList.add("rt-rising");
  if (!article.querySelector(".rt-badge")) {
    const badge = document.createElement("div");
    badge.className = "rt-badge";
    badge.textContent = "🔥 Rising";
    article.appendChild(badge);
  }
}

function notify(article) {
  const text = (
    article.querySelector('[data-testid="tweetText"]')?.textContent || ""
  ).slice(0, 140);
  const url =
    article.querySelector('a[href*="/status/"]')?.href || location.href;
  browser.runtime.sendMessage({ type: "rising", text, url }).catch(() => {});
}

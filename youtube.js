const DEFAULT_SETTINGS = {
  youtubeEnabled: true
};

let enabled = DEFAULT_SETTINGS.youtubeEnabled;
let lastUrl = location.href;

const overlay = document.createElement("div");
overlay.id = "focusfeed-overlay";
overlay.innerHTML = `
  <div class="focusfeed-card">
    <div class="focusfeed-logo">ScrollCut</div>
    <h2>Shorts are blocked.</h2>
    <p>Stay focused. Your regular YouTube is still available.</p>
    <span>Take back your scrolling time.</span>
  </div>
`;

function isShortsPage() {
  const path = location.pathname;
  return path === "/shorts" || path.startsWith("/shorts/");
}

function pauseShortsVideos() {
  document.querySelectorAll("video").forEach(video => {
    if (!video.paused) {
      video.pause();
    }
  });
}

function hideShortsTabsAndChips() {
  const candidates = document.querySelectorAll(
    "tp-yt-paper-tab, yt-tab-shape, yt-chip-cloud-chip-renderer, ytm-chip-cloud-chip-renderer"
  );

  candidates.forEach(el => {
    const label = (el.getAttribute("tab-title") || el.textContent || "").trim();
    if (label === "Shorts") {
      el.classList.add("focusfeed-shorts-hidden");
    }
  });
}

function clearJsHiddenElements() {
  document.querySelectorAll(".focusfeed-shorts-hidden").forEach(el => {
    el.classList.remove("focusfeed-shorts-hidden");
  });
}

function updatePage() {
  document.documentElement.classList.toggle("focusfeed-yt-enabled", enabled);

  const blocked = enabled && isShortsPage();
  document.documentElement.classList.toggle("focusfeed-blocked", blocked);

  if (blocked) {
    pauseShortsVideos();
    if (!overlay.isConnected && document.body) {
      document.body.appendChild(overlay);
    }
  } else {
    overlay.remove();
  }
}

function run() {
  updatePage();

  if (enabled) {
    hideShortsTabsAndChips();
  } else {
    clearJsHiddenElements();
  }
}

// Prevent Shorts audio/video from playing behind the overlay
document.addEventListener(
  "play",
  event => {
    if (enabled && isShortsPage() && event.target instanceof HTMLMediaElement) {
      event.target.pause();
    }
  },
  true
);

// Read saved settings
chrome.storage.local.get(DEFAULT_SETTINGS, settings => {
  enabled = settings.youtubeEnabled;
  run();
});

// Listen for popup changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.youtubeEnabled) {
    enabled = changes.youtubeEnabled.newValue;
    run();
  }
});

// Watch YouTube's dynamic interface
const observer = new MutationObserver(() => {
  run();
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true
});

// Detect YouTube SPA navigation
window.addEventListener("yt-navigate-finish", run);
window.addEventListener("popstate", run);

setInterval(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    run();
  }
}, 500);

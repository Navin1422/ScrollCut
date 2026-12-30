
const DEFAULT_SETTINGS = {
  instagramEnabled: true
};

let enabled = DEFAULT_SETTINGS.instagramEnabled;
let lastUrl = location.href;

const overlay = document.createElement("div");
overlay.id = "focusfeed-overlay";
overlay.innerHTML = `
  <div class="focusfeed-card">
    <div class="focusfeed-logo">FocusFeed</div>
    <h2>Reels are blocked.</h2>
    <p>Stay focused. Your regular Instagram is still available.</p>
    <span>Take back your scrolling time.</span>
  </div>
`;

function isReelsPage() {
  const path = location.pathname;

  return (
    path === "/reels" ||
    path.startsWith("/reels/") ||
    path === "/reel" ||
    path.startsWith("/reel/")
  );
}

function updatePage() {
  const blocked = enabled && isReelsPage();

  document.documentElement.classList.toggle(
    "focusfeed-blocked",
    blocked
  );

  if (blocked) {
    if (!overlay.isConnected) {
      document.body.appendChild(overlay);
    }
  } else {
    overlay.remove();
  }
}

function hideReelLinks() {
  if (!enabled || isReelsPage()) return;

  document.querySelectorAll('a[href*="/reel/"], a[href*="/reels/"]')
    .forEach(anchor => {
      anchor.classList.add("focusfeed-hidden");
    });
}

function run() {
  updatePage();
  hideReelLinks();
}

// Read saved settings
chrome.storage.local.get(DEFAULT_SETTINGS, settings => {
  enabled = settings.instagramEnabled;
  run();
});

// Listen for popup changes
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.instagramEnabled) {
    enabled = changes.instagramEnabled.newValue;
    run();
    hideReelLinks();
  }
});

// Watch Instagram's dynamic interface
const observer = new MutationObserver(() => {
  run();
});

observer.observe(document.documentElement, {
  childList: true,
  subtree: true
});

// Detect SPA navigation
setInterval(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    run();
  }
}, 500);

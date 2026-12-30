
const settings = {
  instagramEnabled: document.getElementById("instagramEnabled"),
  youtubeEnabled: document.getElementById("youtubeEnabled"),
  allowSharedReels: document.getElementById("allowSharedReels"),
  //filterExploreReels: document.getElementById("filterExploreReels")
};

const status = document.getElementById("status");
const statusDot = document.querySelector(".status-dot");

const DEFAULT_SETTINGS = {
  instagramEnabled: true,
  youtubeEnabled: true,
  allowSharedReels: true,
  //filterExploreReels: true
};

// Load saved settingss
async function loadSettings() {
  const saved = await chrome.storage.local.get(DEFAULT_SETTINGS);

  for (const key in settings) {
    settings[key].checked = saved[key];
  }

  updateStatus();
}

// Save individual setting changes
for (const key in settings) {
  settings[key].addEventListener("change", async () => {
    await chrome.storage.local.set({
      [key]: settings[key].checked
    });

    updateStatus();
  });
}

// Update popup status
function updateStatus() {
  const igEnabled = settings.instagramEnabled.checked;
  const ytEnabled = settings.youtubeEnabled.checked;
  const anyEnabled = igEnabled || ytEnabled;

  statusDot.classList.toggle("paused", !anyEnabled);

  if (igEnabled && ytEnabled) {
    status.textContent = "ScrollCut protection is active";
  } else if (igEnabled) {
    status.textContent = "Instagram Reels blocking is active";
  } else if (ytEnabled) {
    status.textContent = "YouTube Shorts blocking is active";
  } else {
    status.textContent = "ScrollCut protection is paused";
  }
}

loadSettings().catch(error => {
  console.error("ScrollCut settings error:", error);
  status.textContent = "Unable to load settings";
});

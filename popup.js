
const settings = {
  instagramEnabled: document.getElementById("instagramEnabled"),
  allowSharedReels: document.getElementById("allowSharedReels"),
  filterExploreReels: document.getElementById("filterExploreReels")
};

const status = document.getElementById("status");

const DEFAULT_SETTINGS = {
  instagramEnabled: true,
  allowSharedReels: true,
  filterExploreReels: true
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
  const enabled = settings.instagramEnabled.checked;

  status.textContent = enabled
    ? "ScrollCut protection is active"
    : "ScrollCut protection is paused";
}

loadSettings().catch(error => {
  console.error("ScrollCut settings error:", error);
  status.textContent = "Unable to load settings";
});

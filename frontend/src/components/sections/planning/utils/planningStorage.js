
const STORAGE_KEYS = {
  annual: "h2m-2027-annual-planning",
  monthly: "h2m-2027-monthly-planning",
  weekly: "h2m-2027-weekly-planning",
  daily: "h2m-2027-daily-planning",
};

export function loadPlanning(type, fallback) {
  const key = STORAGE_KEYS[type];

  if (!key) {
    throw new Error(`Unknown planning type: ${type}`);
  }

  try {
    const savedData = localStorage.getItem(key);
    return savedData ? JSON.parse(savedData) : fallback;
  } catch (error) {
    console.error("Unable to load planning data:", error);
    return fallback;
  }
}

export function savePlanning(type, data) {
  const key = STORAGE_KEYS[type];

  if (!key) {
    throw new Error(`Unknown planning type: ${type}`);
  }

  try {
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(
      new CustomEvent("h2m-planning-updated", {
        detail: { type },
      })
    );
  } catch (error) {
    console.error("Unable to save planning data:", error);
  }
}


const REVIEW_STORAGE_KEYS = {
  weekly: "lifeos-2027-weekly-reviews",
  monthly: "lifeos-2027-monthly-reviews",
  quarterly: "lifeos-2027-quarterly-reviews",
  annual: "lifeos-2027-end-of-year-review",
};

const REVIEW_UPDATE_EVENT = "lifeos-review-data-updated";

export function saveReviewData(type, data) {
  const key = REVIEW_STORAGE_KEYS[type];

  if (!key) {
    throw new Error(`Unknown review type: ${type}`);
  }

  localStorage.setItem(key, JSON.stringify(data));

  window.dispatchEvent(
    new CustomEvent(REVIEW_UPDATE_EVENT, {
      detail: { type },
    })
  );
}

export function getReviewData(type, fallback = []) {
  const key = REVIEW_STORAGE_KEYS[type];

  if (!key) {
    throw new Error(`Unknown review type: ${type}`);
  }

  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (error) {
    console.error(`Unable to read ${type} reviews:`, error);
    return fallback;
  }
}

export function subscribeToReviewUpdates(callback) {
  window.addEventListener(REVIEW_UPDATE_EVENT, callback);

  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(REVIEW_UPDATE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

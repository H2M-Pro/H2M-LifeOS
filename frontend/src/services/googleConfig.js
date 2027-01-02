
// ==========================================
// GOOGLE SHEETS CONFIGURATION
// H2M LIFEOS - BIBLE TRACKER
// ==========================================

// Bible Tracker Google Spreadsheet ID
export const BIBLE_SPREADSHEET_ID =
  import.meta.env.VITE_BIBLE_SPREADSHEET_ID || "";

// Google Sheets API base URL
export const GOOGLE_SHEETS_API =
  "https://sheets.googleapis.com/v4/spreadsheets";

// Bible Tracker worksheet names
export const BIBLE_SHEETS = Object.freeze({
  DASHBOARD: "DASHBOARD",
  DAILY_PLAN: "DAILY PLAN",
  READING_LOG: "READING LOG",
  CHAPTER_TRACKER: "CHAPTER TRACKER",
  BIBLE_LIBRARY: "BIBLE LIBRARY",
});

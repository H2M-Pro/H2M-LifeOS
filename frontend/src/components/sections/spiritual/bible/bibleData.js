
export const BIBLE_BOOKS = [
  // =========================================
  // OLD TESTAMENT — 39 BOOKS
  // =========================================

  { id: 1, apiId: "GEN", name: "Genesis", testament: "Old Testament", chapters: 50 },
  { id: 2, apiId: "EXO", name: "Exodus", testament: "Old Testament", chapters: 40 },
  { id: 3, apiId: "LEV", name: "Leviticus", testament: "Old Testament", chapters: 27 },
  { id: 4, apiId: "NUM", name: "Numbers", testament: "Old Testament", chapters: 36 },
  { id: 5, apiId: "DEU", name: "Deuteronomy", testament: "Old Testament", chapters: 34 },
  { id: 6, apiId: "JOS", name: "Joshua", testament: "Old Testament", chapters: 24 },
  { id: 7, apiId: "JDG", name: "Judges", testament: "Old Testament", chapters: 21 },
  { id: 8, apiId: "RUT", name: "Ruth", testament: "Old Testament", chapters: 4 },
  { id: 9, apiId: "1SA", name: "1 Samuel", testament: "Old Testament", chapters: 31 },
  { id: 10, apiId: "2SA", name: "2 Samuel", testament: "Old Testament", chapters: 24 },
  { id: 11, apiId: "1KI", name: "1 Kings", testament: "Old Testament", chapters: 22 },
  { id: 12, apiId: "2KI", name: "2 Kings", testament: "Old Testament", chapters: 25 },
  { id: 13, apiId: "1CH", name: "1 Chronicles", testament: "Old Testament", chapters: 29 },
  { id: 14, apiId: "2CH", name: "2 Chronicles", testament: "Old Testament", chapters: 36 },
  { id: 15, apiId: "EZR", name: "Ezra", testament: "Old Testament", chapters: 10 },
  { id: 16, apiId: "NEH", name: "Nehemiah", testament: "Old Testament", chapters: 13 },
  { id: 17, apiId: "EST", name: "Esther", testament: "Old Testament", chapters: 10 },
  { id: 18, apiId: "JOB", name: "Job", testament: "Old Testament", chapters: 42 },
  { id: 19, apiId: "PSA", name: "Psalms", testament: "Old Testament", chapters: 150 },
  { id: 20, apiId: "PRO", name: "Proverbs", testament: "Old Testament", chapters: 31 },
  { id: 21, apiId: "ECC", name: "Ecclesiastes", testament: "Old Testament", chapters: 12 },
  { id: 22, apiId: "SNG", name: "Song of Solomon", testament: "Old Testament", chapters: 8 },
  { id: 23, apiId: "ISA", name: "Isaiah", testament: "Old Testament", chapters: 66 },
  { id: 24, apiId: "JER", name: "Jeremiah", testament: "Old Testament", chapters: 52 },
  { id: 25, apiId: "LAM", name: "Lamentations", testament: "Old Testament", chapters: 5 },
  { id: 26, apiId: "EZK", name: "Ezekiel", testament: "Old Testament", chapters: 48 },
  { id: 27, apiId: "DAN", name: "Daniel", testament: "Old Testament", chapters: 12 },
  { id: 28, apiId: "HOS", name: "Hosea", testament: "Old Testament", chapters: 14 },
  { id: 29, apiId: "JOL", name: "Joel", testament: "Old Testament", chapters: 3 },
  { id: 30, apiId: "AMO", name: "Amos", testament: "Old Testament", chapters: 9 },
  { id: 31, apiId: "OBA", name: "Obadiah", testament: "Old Testament", chapters: 1 },
  { id: 32, apiId: "JON", name: "Jonah", testament: "Old Testament", chapters: 4 },
  { id: 33, apiId: "MIC", name: "Micah", testament: "Old Testament", chapters: 7 },
  { id: 34, apiId: "NAM", name: "Nahum", testament: "Old Testament", chapters: 3 },
  { id: 35, apiId: "HAB", name: "Habakkuk", testament: "Old Testament", chapters: 3 },
  { id: 36, apiId: "ZEP", name: "Zephaniah", testament: "Old Testament", chapters: 3 },
  { id: 37, apiId: "HAG", name: "Haggai", testament: "Old Testament", chapters: 2 },
  { id: 38, apiId: "ZEC", name: "Zechariah", testament: "Old Testament", chapters: 14 },
  { id: 39, apiId: "MAL", name: "Malachi", testament: "Old Testament", chapters: 4 },

  // =========================================
  // NEW TESTAMENT — 27 BOOKS
  // =========================================

  { id: 40, apiId: "MAT", name: "Matthew", testament: "New Testament", chapters: 28 },
  { id: 41, apiId: "MRK", name: "Mark", testament: "New Testament", chapters: 16 },
  { id: 42, apiId: "LUK", name: "Luke", testament: "New Testament", chapters: 24 },
  { id: 43, apiId: "JHN", name: "John", testament: "New Testament", chapters: 21 },
  { id: 44, apiId: "ACT", name: "Acts", testament: "New Testament", chapters: 28 },
  { id: 45, apiId: "ROM", name: "Romans", testament: "New Testament", chapters: 16 },
  { id: 46, apiId: "1CO", name: "1 Corinthians", testament: "New Testament", chapters: 16 },
  { id: 47, apiId: "2CO", name: "2 Corinthians", testament: "New Testament", chapters: 13 },
  { id: 48, apiId: "GAL", name: "Galatians", testament: "New Testament", chapters: 6 },
  { id: 49, apiId: "EPH", name: "Ephesians", testament: "New Testament", chapters: 6 },
  { id: 50, apiId: "PHP", name: "Philippians", testament: "New Testament", chapters: 4 },
  { id: 51, apiId: "COL", name: "Colossians", testament: "New Testament", chapters: 4 },
  { id: 52, apiId: "1TH", name: "1 Thessalonians", testament: "New Testament", chapters: 5 },
  { id: 53, apiId: "2TH", name: "2 Thessalonians", testament: "New Testament", chapters: 3 },
  { id: 54, apiId: "1TI", name: "1 Timothy", testament: "New Testament", chapters: 6 },
  { id: 55, apiId: "2TI", name: "2 Timothy", testament: "New Testament", chapters: 4 },
  { id: 56, apiId: "TIT", name: "Titus", testament: "New Testament", chapters: 3 },
  { id: 57, apiId: "PHM", name: "Philemon", testament: "New Testament", chapters: 1 },
  { id: 58, apiId: "HEB", name: "Hebrews", testament: "New Testament", chapters: 13 },
  { id: 59, apiId: "JAS", name: "James", testament: "New Testament", chapters: 5 },
  { id: 60, apiId: "1PE", name: "1 Peter", testament: "New Testament", chapters: 5 },
  { id: 61, apiId: "2PE", name: "2 Peter", testament: "New Testament", chapters: 3 },
  { id: 62, apiId: "1JN", name: "1 John", testament: "New Testament", chapters: 5 },
  { id: 63, apiId: "2JN", name: "2 John", testament: "New Testament", chapters: 1 },
  { id: 64, apiId: "3JN", name: "3 John", testament: "New Testament", chapters: 1 },
  { id: 65, apiId: "JUD", name: "Jude", testament: "New Testament", chapters: 1 },
  { id: 66, apiId: "REV", name: "Revelation", testament: "New Testament", chapters: 22 },
];

// =========================================
// BIBLE STATISTICS
// =========================================

export const TOTAL_BIBLE_BOOKS = BIBLE_BOOKS.length;

export const TOTAL_BIBLE_CHAPTERS = BIBLE_BOOKS.reduce(
  (total, book) => total + book.chapters,
  0
);

export const OLD_TESTAMENT_BOOKS = BIBLE_BOOKS.filter(
  (book) => book.testament === "Old Testament"
);

export const NEW_TESTAMENT_BOOKS = BIBLE_BOOKS.filter(
  (book) => book.testament === "New Testament"
);

// =========================================
// API.BIBLE CONFIGURATION
// =========================================

export const NKJV_BIBLE_ID = "63097d2a0a2f7db3-01";

export const DEFAULT_BIBLE_VERSION = "NKJV";

// =========================================
// DEVELOPMENT VALIDATION
// =========================================

console.log("Bible books:", TOTAL_BIBLE_BOOKS);
console.log("Bible chapters:", TOTAL_BIBLE_CHAPTERS);
console.log("Old Testament books:", OLD_TESTAMENT_BOOKS.length);
console.log("New Testament books:", NEW_TESTAMENT_BOOKS.length);
console.log(
  "Books with API IDs:",
  BIBLE_BOOKS.filter((book) => book.apiId).length
);

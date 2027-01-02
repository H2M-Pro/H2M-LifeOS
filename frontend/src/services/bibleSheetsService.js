
import { getGoogleAccessToken } from "./googleAuthService";

import {
  BIBLE_SPREADSHEET_ID,
  GOOGLE_SHEETS_API,
  BIBLE_SHEETS,
} from "./googleConfig";

const TOTAL_BIBLE_CHAPTERS = 1189;
const MAX_READING_NOTES_LENGTH = 2000;

// ==========================================
// 1. AUTHENTICATION
// ==========================================

async function getAuthorizedHeaders() {
  if (!BIBLE_SPREADSHEET_ID) {
    throw new Error(
      "Bible Tracker spreadsheet ID is missing. Check your .env file."
    );
  }

  if (!GOOGLE_SHEETS_API) {
    throw new Error("Google Sheets API URL is missing.");
  }

  const accessToken = await getGoogleAccessToken();

  if (!accessToken) {
    throw new Error(
      "Google authentication failed. Please reconnect your Google account."
    );
  }

  return {
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };
}

// ==========================================
// 2. WORKSHEET RANGE HELPERS
// ==========================================

function worksheetA1Range(sheetName, range) {
  const escapedName = String(sheetName).replace(/'/g, "''");
  return `'${escapedName}'!${range}`;
}

function worksheetRange(sheetName, range) {
  return encodeURIComponent(worksheetA1Range(sheetName, range));
}

// ==========================================
// 3. API RESPONSE HANDLER
// ==========================================

async function handleResponse(response, defaultMessage) {
  const responseText = await response.text();

  let data = {};

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(
      data.error?.message ||
      data.message ||
      defaultMessage
    );
  }

  return data;
}

// ==========================================
// 4. READ WORKSHEET
// ==========================================

async function readWorksheet(sheetName, range, options = {}) {
  const headers = await getAuthorizedHeaders();
  const encodedRange = worksheetRange(sheetName, range);

  const query = new URLSearchParams();

  if (options.valueRenderOption) {
    query.set("valueRenderOption", options.valueRenderOption);
  }

  const queryString = query.toString()
    ? `?${query.toString()}`
    : "";

  const response = await fetch(
    `${GOOGLE_SHEETS_API}/${BIBLE_SPREADSHEET_ID}/values/${encodedRange}${queryString}`,
    {
      method: "GET",
      headers,
    }
  );

  const data = await handleResponse(
    response,
    `Unable to read worksheet: ${sheetName}.`
  );

  return data.values || [];
}

// ==========================================
// 5. DATE HELPERS
// ==========================================

function getLocalReadingDate() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function normalizeSheetDate(value) {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  // Google Sheets serial date.
  if (
    typeof value === "number" ||
    /^\d+(\.\d+)?$/.test(String(value).trim())
  ) {
    const serial = Number(value);

    if (serial > 0) {
      const date = new Date(
        Date.UTC(1899, 11, 30) +
        serial * 24 * 60 * 60 * 1000
      );

      return [
        date.getUTCFullYear(),
        String(date.getUTCMonth() + 1).padStart(2, "0"),
        String(date.getUTCDate()).padStart(2, "0"),
      ].join("-");
    }
  }

  const text = String(value).trim();

  // ISO date.
  if (/^\d{4}-\d{2}-\d{2}/.test(text)) {
    return text.slice(0, 10);
  }

  // D/M/YYYY or DD/MM/YYYY.
  const localDateMatch = text.match(
    /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/
  );

  if (localDateMatch) {
    const [, day, month, year] = localDateMatch;

    const parsedDay = Number(day);
    const parsedMonth = Number(month);

    if (
      parsedDay < 1 ||
      parsedDay > 31 ||
      parsedMonth < 1 ||
      parsedMonth > 12
    ) {
      return text;
    }

    return [
      year,
      String(parsedMonth).padStart(2, "0"),
      String(parsedDay).padStart(2, "0"),
    ].join("-");
  }

  const parsed = new Date(text);

  if (Number.isNaN(parsed.getTime())) {
    return text;
  }

  return [
    parsed.getFullYear(),
    String(parsed.getMonth() + 1).padStart(2, "0"),
    String(parsed.getDate()).padStart(2, "0"),
  ].join("-");
}

function isTrue(value) {
  return (
    value === true ||
    String(value).trim().toUpperCase() === "TRUE"
  );
}

// ==========================================
// 6. TEST GOOGLE SHEETS CONNECTION
// ==========================================

export async function testBibleSheetsConnection() {
  const headers = await getAuthorizedHeaders();

  const response = await fetch(
    `${GOOGLE_SHEETS_API}/${BIBLE_SPREADSHEET_ID}?fields=spreadsheetId,properties.title,sheets.properties`,
    {
      method: "GET",
      headers,
    }
  );

  const data = await handleResponse(
    response,
    "Unable to connect to your Bible Tracker spreadsheet."
  );

  const availableSheets = (data.sheets || []).map((sheet) => ({
    title: sheet.properties.title,
    sheetId: sheet.properties.sheetId,
  }));

  const requiredSheets = Object.values(BIBLE_SHEETS);

  const missingSheets = requiredSheets.filter(
    (requiredName) =>
      !availableSheets.some(
        (sheet) => sheet.title === requiredName
      )
  );

  if (missingSheets.length > 0) {
    throw new Error(
      `Missing worksheets: ${missingSheets.join(", ")}`
    );
  }

  return {
    success: true,
    spreadsheetId: data.spreadsheetId,
    title: data.properties?.title || "Bible Tracker",
    sheets: availableSheets,
  };
}

// ==========================================
// 7. GET BIBLE BOOKS
// ==========================================

export async function getBibleBooks() {
  const rows = await readWorksheet(
    BIBLE_SHEETS.BIBLE_LIBRARY,
    "A4:B69"
  );

  return rows
    .filter((row) => row[0] && row[1])
    .map((row) => ({
      name: String(row[0]).trim(),
      totalChapters: Number(row[1]),
    }))
    .filter(
      (book) =>
        book.name &&
        Number.isInteger(book.totalChapters) &&
        book.totalChapters > 0
    );
}

// ==========================================
// 8. GET SUV CHAPTER VERSE COUNTS
// ==========================================

/*
  BIBLE LIBRARY structure:

  Column D: BOOK
  Column E: CHAPTER
  Column F: TOTAL VERSES

  Rows 4–1192 contain the 1,189 chapter records.

  Counts must be accurate Swahili Union Version (SUV)
  chapter verse totals.
*/

export async function getBibleChapterVerseCounts() {
  const rows = await readWorksheet(
    BIBLE_SHEETS.BIBLE_LIBRARY,
    "D4:F1192"
  );

  const counts = {};

  rows.forEach((row) => {
    const book = String(row[0] || "").trim();
    const chapter = Number(row[1]);
    const totalVerses = Number(row[2]);

    if (
      book &&
      Number.isInteger(chapter) &&
      chapter > 0 &&
      Number.isInteger(totalVerses) &&
      totalVerses > 0
    ) {
      counts[`${book}|${chapter}`] = totalVerses;
    }
  });

  return counts;
}

// ==========================================
// 9. GET CHAPTER TRACKER
// ==========================================

export async function getBibleChapterTracker() {
  const rows = await readWorksheet(
    BIBLE_SHEETS.CHAPTER_TRACKER,
    "A1:E1190"
  );

  return rows
    .slice(1)
    .map((row, index) => ({
      rowNumber: index + 2,
      book: String(row[0] || "").trim(),
      chapter: Number(row[1]),
      completed: isTrue(row[2]),
      dateCompleted: normalizeSheetDate(row[3]),
      versesRead: row[4] || "",
    }))
    .filter(
      (item) =>
        item.book &&
        Number.isInteger(item.chapter) &&
        item.chapter > 0
    );
}

// ==========================================
// 10. GET READING HISTORY
// ==========================================

export async function getBibleReadingLog() {
  const rows = await readWorksheet(
    BIBLE_SHEETS.READING_LOG,
    "A1:F"
  );

  return rows
    .slice(1)
    .map((row, index) => ({
      rowNumber: index + 2,
      date: normalizeSheetDate(row[0]),
      book: String(row[1] || "").trim(),
      chapter: Number(row[2]),
      versesRead: row[3] || "",
      completed: isTrue(row[4]),
      notes: row[5] || "",
    }))
    .filter(
      (item) =>
        item.book &&
        Number.isInteger(item.chapter) &&
        item.chapter > 0
    );
}

// ==========================================
// 11. GET DAILY READING PLAN
// ==========================================

export async function getDailyReadingPlan() {
  const rows = await readWorksheet(
    BIBLE_SHEETS.DAILY_PLAN,
    "A1:G366",
    {
      valueRenderOption: "UNFORMATTED_VALUE",
    }
  );

  return rows
    .slice(1)
    .map((row, index) => ({
      rowNumber: index + 2,
      date: normalizeSheetDate(row[0]),
      book: String(row[1] || "").trim(),
      chapter: Number(row[2]),
      totalVerses: row[3] || "",
      versesRead: row[4] || "",
      completed: isTrue(row[5]),
      notes: row[6] || "",
    }))
    .filter(
      (item) =>
        item.date &&
        item.book &&
        Number.isInteger(item.chapter) &&
        item.chapter > 0
    );
}

// ==========================================
// 12. GET READING STATISTICS
// ==========================================

export async function getBibleReadingStatistics() {
  const [books, tracker] = await Promise.all([
    getBibleBooks(),
    getBibleChapterTracker(),
  ]);

  // Calculate the total from the Bible book library.
  const libraryTotal = books.reduce(
    (total, book) => total + book.totalChapters,
    0
  );

  // Count each completed book/chapter only once.
  const completedKeys = new Set(
    tracker
      .filter((item) => item.completed)
      .map((item) => `${item.book}|${item.chapter}`)
  );

  const totalChapters = libraryTotal || TOTAL_BIBLE_CHAPTERS;
  const completedChapters = completedKeys.size;

  const remainingChapters = Math.max(
    0,
    totalChapters - completedChapters
  );

  const progress =
    totalChapters > 0
      ? (completedChapters / totalChapters) * 100
      : 0;

  return {
    totalChapters,
    completedChapters,
    remainingChapters,
    progress: Number(progress.toFixed(2)),
  };
}

// ==========================================
// 13. FIND NEXT READING LOG ROW
// ==========================================

function getNextReadingLogRow(rows) {
  // Row 1 is reserved for headings.
  let lastPopulatedRow = 1;

  for (let index = 1; index < rows.length; index += 1) {
    const row = rows[index] || [];

    const hasData = row.some(
      (cell) =>
        cell !== null &&
        cell !== undefined &&
        String(cell).trim() !== ""
    );

    if (hasData) {
      // Array index 1 represents spreadsheet row 2.
      lastPopulatedRow = index + 1;
    }
  }

  return lastPopulatedRow + 1;
}

// ==========================================
// 14. SAVE MULTIPLE COMPLETED CHAPTERS
// ==========================================

export async function markChaptersAsRead({
  book,
  chapters,
  notes = "",
}) {
  const selectedBook = String(book || "").trim();
  const selectedNotes = String(notes || "").trim();

  const selectedChapters = [
    ...new Set((chapters || []).map(Number)),
  ].sort((a, b) => a - b);

  // ----------------------------------------
  // A. VALIDATE INPUT
  // ----------------------------------------

  if (!selectedBook) {
    throw new Error("Please select a Bible book.");
  }

  if (selectedChapters.length === 0) {
    throw new Error("Please select at least one chapter.");
  }

  if (
    selectedChapters.some(
      (chapter) =>
        !Number.isInteger(chapter) ||
        chapter < 1
    )
  ) {
    throw new Error(
      "One or more selected chapters are invalid."
    );
  }

  if (selectedNotes.length > MAX_READING_NOTES_LENGTH) {
    throw new Error(
      `Reading notes cannot exceed ${MAX_READING_NOTES_LENGTH.toLocaleString()} characters.`
    );
  }

  // ----------------------------------------
  // B. LOAD CURRENT SPREADSHEET RECORDS
  // ----------------------------------------

  const [
    books,
    tracker,
    readingLogRows,
    verseCounts,
    dailyPlanRows,
  ] = await Promise.all([
    getBibleBooks(),
    getBibleChapterTracker(),
    readWorksheet(BIBLE_SHEETS.READING_LOG, "A1:F"),
    getBibleChapterVerseCounts(),
    readWorksheet(
      BIBLE_SHEETS.DAILY_PLAN,
      "A1:G366",
      {
        valueRenderOption: "UNFORMATTED_VALUE",
      }
    ),
  ]);

  // ----------------------------------------
  // C. VALIDATE SELECTED BOOK
  // ----------------------------------------

  const selectedBookData = books.find(
    (item) => item.name === selectedBook
  );

  if (!selectedBookData) {
    throw new Error(
      "The selected Bible book was not found in BIBLE LIBRARY."
    );
  }

  // ----------------------------------------
  // D. VALIDATE CHAPTER NUMBERS
  // ----------------------------------------

  for (const chapter of selectedChapters) {
    if (chapter > selectedBookData.totalChapters) {
      throw new Error(
        `${selectedBook} has only ${selectedBookData.totalChapters} chapters.`
      );
    }
  }

  // ----------------------------------------
  // E. VALIDATE TRACKER RECORDS AND COUNTS
  // ----------------------------------------

  const recordsToSave = selectedChapters.map((chapter) => {
    const matchingRecords = tracker.filter(
      (item) =>
        item.book === selectedBook &&
        item.chapter === chapter
    );

    if (matchingRecords.length === 0) {
      throw new Error(
        `${selectedBook} chapter ${chapter} was not found in CHAPTER TRACKER.`
      );
    }

    if (matchingRecords.length > 1) {
      throw new Error(
        `Duplicate tracker records found for ${selectedBook} chapter ${chapter}. Correct CHAPTER TRACKER before saving.`
      );
    }

    const record = matchingRecords[0];

    if (record.completed) {
      throw new Error(
        `${selectedBook} chapter ${chapter} has already been completed.`
      );
    }

    const verseCount =
      verseCounts[`${selectedBook}|${chapter}`];

    if (
      !Number.isInteger(verseCount) ||
      verseCount < 1
    ) {
      throw new Error(
        `The SUV verse count for ${selectedBook} chapter ${chapter} is missing. Add its accurate total to BIBLE LIBRARY column F before saving.`
      );
    }

    return {
      ...record,
      verseCount,
    };
  });

  // ----------------------------------------
  // F. PREVENT DUPLICATE SAME-DAY LOG ENTRIES
  // ----------------------------------------

  const readingDate = getLocalReadingDate();

  for (const record of recordsToSave) {
    const duplicateLog = readingLogRows
      .slice(1)
      .some((row) => {
        const logDate = normalizeSheetDate(row[0]);
        const logBook = String(row[1] || "").trim();
        const logChapter = Number(row[2]);
        const logCompleted = isTrue(row[4]);

        return (
          logDate === readingDate &&
          logBook === selectedBook &&
          logChapter === record.chapter &&
          logCompleted
        );
      });

    if (duplicateLog) {
      throw new Error(
        `A completed reading-log entry for ${selectedBook} chapter ${record.chapter} already exists today. Check your spreadsheet before trying again.`
      );
    }
  }

  // ----------------------------------------
  // G. VALIDATE DAILY PLAN MATCHES
  // ----------------------------------------

  const dailyPlanUpdates = [];

  recordsToSave.forEach((record) => {
    const matchingPlanRows = [];

    dailyPlanRows.slice(1).forEach((row, index) => {
      const planDate = normalizeSheetDate(row[0]);
      const planBook = String(row[1] || "").trim();
      const planChapter = Number(row[2]);

      if (
        planDate === readingDate &&
        planBook === selectedBook &&
        planChapter === record.chapter
      ) {
        matchingPlanRows.push({
          rowNumber: index + 2,
          completed: isTrue(row[5]),
        });
      }
    });

    if (matchingPlanRows.length > 1) {
      throw new Error(
        `Duplicate DAILY PLAN entries found for ${selectedBook} chapter ${record.chapter} today. Correct the plan before saving.`
      );
    }

    if (matchingPlanRows.length === 1) {
      if (matchingPlanRows[0].completed) {
        throw new Error(
          `The DAILY PLAN already marks ${selectedBook} chapter ${record.chapter} as completed, but CHAPTER TRACKER does not. Check the spreadsheet for inconsistent records before saving.`
        );
      }

      dailyPlanUpdates.push({
        rowNumber: matchingPlanRows[0].rowNumber,
        verseCount: record.verseCount,
      });
    }
  });

  // ----------------------------------------
  // H. PREPARE LOG ROWS AND API REQUEST
  // ----------------------------------------

  const nextLogRow = getNextReadingLogRow(readingLogRows);
  const headers = await getAuthorizedHeaders();
  const data = [];

  // ----------------------------------------
  // I. UPDATE CHAPTER TRACKER
  // ----------------------------------------

  recordsToSave.forEach((record) => {
    data.push({
      range: worksheetA1Range(
        BIBLE_SHEETS.CHAPTER_TRACKER,
        `C${record.rowNumber}:E${record.rowNumber}`
      ),
      values: [[
        true,
        readingDate,
        record.verseCount,
      ]],
    });
  });

  // ----------------------------------------
  // J. APPEND READING LOG
  // ----------------------------------------

  recordsToSave.forEach((record, index) => {
    const rowNumber = nextLogRow + index;

    data.push({
      range: worksheetA1Range(
        BIBLE_SHEETS.READING_LOG,
        `A${rowNumber}:F${rowNumber}`
      ),
      values: [[
        readingDate,
        selectedBook,
        record.chapter,
        record.verseCount,
        true,
        selectedNotes,
      ]],
    });
  });

  // ----------------------------------------
  // K. UPDATE MATCHING DAILY PLAN ROWS
  // ----------------------------------------

  dailyPlanUpdates.forEach((update) => {
    data.push({
      range: worksheetA1Range(
        BIBLE_SHEETS.DAILY_PLAN,
        `E${update.rowNumber}:G${update.rowNumber}`
      ),
      values: [[
        update.verseCount,
        true,
        selectedNotes,
      ]],
    });
  });

  // ----------------------------------------
  // L. SAVE ALL CHANGES IN ONE REQUEST
  // ----------------------------------------

  const expectedUpdatedCells =
    recordsToSave.length * 3 +
    recordsToSave.length * 6 +
    dailyPlanUpdates.length * 3;

  const response = await fetch(
    `${GOOGLE_SHEETS_API}/${BIBLE_SPREADSHEET_ID}/values:batchUpdate`,
    {
      method: "POST",
      headers,
      body: JSON.stringify({
        valueInputOption: "USER_ENTERED",
        data,
      }),
    }
  );

  const result = await handleResponse(
    response,
    "Unable to save your Bible reading."
  );

  // Check that Google reports the expected number of cells.
  if (
    typeof result.totalUpdatedCells === "number" &&
    result.totalUpdatedCells !== expectedUpdatedCells
  ) {
    throw new Error(
      `Google Sheets reported ${result.totalUpdatedCells} updated cells, but ${expectedUpdatedCells} were expected. Refresh your records and inspect the spreadsheet before retrying.`
    );
  }

  // ----------------------------------------
  // M. RETURN SAVE RESULT
  // ----------------------------------------

  const totalVerses = recordsToSave.reduce(
    (total, record) => total + record.verseCount,
    0
  );

  return {
    success: true,
    message:
      `${selectedBook}: ${recordsToSave.length} chapter(s) successfully recorded.`,
    book: selectedBook,
    chapters: selectedChapters,
    totalChapters: recordsToSave.length,
    totalVerses,
    date: readingDate,
    dailyPlanUpdates: dailyPlanUpdates.length,
    updatedCells: result.totalUpdatedCells ?? expectedUpdatedCells,
  };
}

// ==========================================
// 15. SINGLE-CHAPTER COMPATIBILITY
// ==========================================

export async function markChapterAsRead({
  book,
  chapter,
  versesRead,
  notes = "",
}) {
  /*
    The SUV verse count in BIBLE LIBRARY is authoritative.
    versesRead is retained for compatibility with older
    callers but is not used to override that count.
  */

  return markChaptersAsRead({
    book,
    chapters: [chapter],
    notes,
  });
}

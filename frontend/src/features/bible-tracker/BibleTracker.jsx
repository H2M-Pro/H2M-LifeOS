import { Fragment, useEffect, useMemo, useState } from "react";

import { initializeGoogleAuth } from "../../services/googleAuthService";

import {
  getBibleBooks,
  getBibleChapterTracker,
  getBibleReadingLog,
  getBibleReadingStatistics,
  getDailyReadingPlan,
  markChaptersAsRead,
  testBibleSheetsConnection,
  updateBibleChapterNotes,
} from "../../services/bibleSheetsService";

import "./BibleTracker.css";

// ==========================================
// DATE HELPERS
// ==========================================

function formatReadingDate(dateString) {
  if (!dateString) return "Date unavailable";

  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateString)
    ? new Date(`${dateString}T00:00:00`)
    : new Date(dateString);

  if (Number.isNaN(date.getTime())) return dateString;

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getTodayDate() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function getMonthLabel(monthValue) {
  if (!monthValue) return "";

  const [year, month] = monthValue.split("-").map(Number);

  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
  }).format(new Date(year, month - 1, 1));
}

function getWeekOfMonth(dateString) {
  if (!dateString || !/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
    return 0;
  }

  const day = Number(dateString.slice(8, 10));

  return day >= 1 && day <= 31 ? Math.ceil(day / 7) : 0;
}

// ==========================================
// MAIN COMPONENT
// ==========================================

function BibleTracker() {
  // DATA
  const [books, setBooks] = useState([]);
  const [chapters, setChapters] = useState([]);
  const [readingLog, setReadingLog] = useState([]);
  const [dailyPlan, setDailyPlan] = useState([]);

  // BOOK AND CHAPTER SELECTION
  const [selectedBook, setSelectedBook] = useState("");
  const [activeChapter, setActiveChapter] = useState(null);
  const [chapterNotes, setChapterNotes] = useState("");
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [confirmationAction, setConfirmationAction] = useState(null);

  // BOOK SEARCH AND FILTERS
  const [bookSearch, setBookSearch] = useState("");
  const [selectedTestament, setSelectedTestament] = useState("all");

  // STATISTICS
  const [statistics, setStatistics] = useState({
    totalChapters: 1189,
    completedChapters: 0,
    remainingChapters: 1189,
    progress: 0,
  });

  // APPLICATION STATES
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [connected, setConnected] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // COLLAPSIBLE SECTIONS
  const [overviewOpen, setOverviewOpen] = useState(true);
  const [readingOpen, setReadingOpen] = useState(true);
  const [dailyPlanOpen, setDailyPlanOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);

  // HISTORY FILTERS
  const todayDate = getTodayDate();
  const currentMonth = todayDate.slice(0, 7);

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedWeek, setSelectedWeek] = useState("all");

  // ==========================================
  // INITIALIZE GOOGLE AUTHENTICATION
  // ==========================================

  useEffect(() => {
    try {
      initializeGoogleAuth();
    } catch (err) {
      setError(
        err.message || "Unable to initialize Google authentication."
      );
    }
  }, []);

  // ==========================================
  // LOAD BIBLE DATA
  // ==========================================

  async function loadBibleData() {
    if (loading || saving) return;

    setLoading(true);
    setError("");
    setMessage("");

    try {
      await testBibleSheetsConnection();

      const [
        bookData,
        chapterData,
        logData,
        stats,
        dailyPlanData,
      ] = await Promise.all([
        getBibleBooks(),
        getBibleChapterTracker(),
        getBibleReadingLog(),
        getBibleReadingStatistics(),
        getDailyReadingPlan(),
      ]);

      if (!bookData.length) {
        throw new Error("No Bible books were found in BIBLE LIBRARY.");
      }

      if (!chapterData.length) {
        throw new Error("No chapter records were found in CHAPTER TRACKER.");
      }

      setBooks(bookData);
      setChapters(chapterData);
      setReadingLog(logData);
      setStatistics(stats);
      setDailyPlan(dailyPlanData);
      setConnected(true);

      setMessage("Bible Tracker connected successfully.");
    } catch (err) {
      setConnected(false);
      setError(err.message || "Unable to load Bible Tracker data.");
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // TESTAMENT GROUPING
  // ==========================================

  const oldTestamentBooks = useMemo(
    () => books.slice(0, 39),
    [books]
  );

  const newTestamentBooks = useMemo(
    () => books.slice(39, 66),
    [books]
  );

  // ==========================================
  // SEARCH AND FILTER BOOKS
  // ==========================================

  const normalizedBookSearch = bookSearch.trim().toLocaleLowerCase();

  const visibleOldTestamentBooks = useMemo(() => {
    if (selectedTestament === "new") return [];

    return oldTestamentBooks.filter((book) =>
      book.name.toLocaleLowerCase().includes(normalizedBookSearch)
    );
  }, [
    oldTestamentBooks,
    normalizedBookSearch,
    selectedTestament,
  ]);

  const visibleNewTestamentBooks = useMemo(() => {
    if (selectedTestament === "old") return [];

    return newTestamentBooks.filter((book) =>
      book.name.toLocaleLowerCase().includes(normalizedBookSearch)
    );
  }, [
    newTestamentBooks,
    normalizedBookSearch,
    selectedTestament,
  ]);

  const hasBookSearchResults =
    visibleOldTestamentBooks.length > 0 ||
    visibleNewTestamentBooks.length > 0;

  // ==========================================
  // CHAPTERS FOR SELECTED BOOK
  // ==========================================

  const bookChapters = useMemo(() => {
    return chapters
      .filter((item) => item.book === selectedBook)
      .sort((a, b) => a.chapter - b.chapter);
  }, [chapters, selectedBook]);

  // ==========================================
  // ACTIVE CHAPTER RECORD
  // ==========================================

  const activeChapterRecord = useMemo(() => {
    if (activeChapter === null) return null;

    return (
      bookChapters.find(
        (item) => Number(item.chapter) === Number(activeChapter)
      ) || null
    );
  }, [bookChapters, activeChapter]);

  // ==========================================
  // SELECTED BOOK PROGRESS
  // ==========================================

  const completedBookChapters = useMemo(
    () => bookChapters.filter((item) => item.completed).length,
    [bookChapters]
  );

  const selectedBookPercentage =
    bookChapters.length > 0
      ? (completedBookChapters / bookChapters.length) * 100
      : 0;

  // ==========================================
  // TODAY'S READING PLAN
  // ==========================================

  const todaysPlan = useMemo(
    () => dailyPlan.filter((item) => item.date === todayDate),
    [dailyPlan, todayDate]
  );

  // ==========================================
  // HISTORY MONTH OPTIONS
  // ==========================================

  const historyMonths = useMemo(() => {
    const months = new Set(
      readingLog
        .filter((record) => record.date)
        .map((record) => record.date.slice(0, 7))
    );

    months.add(currentMonth);

    return [...months].sort().reverse();
  }, [readingLog, currentMonth]);

  // ==========================================
  // HISTORY WEEK OPTIONS
  // ==========================================

  const historyWeeks = useMemo(() => {
    if (!selectedMonth) return [];

    const [year, month] = selectedMonth.split("-").map(Number);
    const lastDay = new Date(year, month, 0).getDate();
    const weeksInMonth = Math.ceil(lastDay / 7);

    return Array.from({ length: weeksInMonth }, (_, index) => {
      const week = index + 1;

      return {
        value: String(week),
        label: `Week ${week}`,
      };
    });
  }, [selectedMonth]);

  // ==========================================
  // FILTERED READING HISTORY
  // ==========================================

  const filteredHistory = useMemo(() => {
    return readingLog
      .filter((record) => {
        if (!record.date) return false;

        if (record.date.slice(0, 7) !== selectedMonth) {
          return false;
        }

        if (selectedWeek === "all") return true;

        return getWeekOfMonth(record.date) === Number(selectedWeek);
      })
      .sort((a, b) => {
        const dateComparison = b.date.localeCompare(a.date);

        return dateComparison !== 0
          ? dateComparison
          : b.rowNumber - a.rowNumber;
      });
  }, [readingLog, selectedMonth, selectedWeek]);

  // ==========================================
  // ANNUAL PROGRESS WIDTH
  // ==========================================

  const progressWidth = `${Math.min(
    100,
    Math.max(0, Number(statistics.progress) || 0)
  )}%`;

  // ==========================================
  // SELECT BIBLE BOOK
  // ==========================================

  function handleBookChange(bookName) {
    setSelectedBook(bookName);
    setActiveChapter(null);
    setChapterNotes("");
    setError("");
    setMessage("");
  }

  // ==========================================
  // OPEN A CHAPTER
  // ==========================================

  function handleChapterOpen(chapterNumber) {
    const existingRecord = readingLog
      .filter(
        (record) =>
          record.book === selectedBook &&
          record.chapter === Number(chapterNumber) &&
          record.completed
      )
      .sort((a, b) => b.rowNumber - a.rowNumber)[0];

    setActiveChapter(chapterNumber);
    setChapterNotes(existingRecord?.notes || "");
    setIsEditingNotes(false);
    setError("");
    setMessage("");
  }

  // ==========================================
  // CLOSE CHAPTER DETAILS
  // ==========================================

  function handleCloseChapter() {
    if (saving) return;

    setActiveChapter(null);
    setChapterNotes("");
    setIsEditingNotes(false);
    setShowConfirmation(false);
    setConfirmationAction(null);
    setError("");
  }

  // ==========================================
  // REFRESH RECORDS AFTER SAVING
  // ==========================================

  async function refreshBibleRecords() {
    const [
      updatedChapters,
      updatedLog,
      updatedStatistics,
      updatedDailyPlan,
    ] = await Promise.all([
      getBibleChapterTracker(),
      getBibleReadingLog(),
      getBibleReadingStatistics(),
      getDailyReadingPlan(),
    ]);

    setChapters(updatedChapters);
    setReadingLog(updatedLog);
    setStatistics(updatedStatistics);
    setDailyPlan(updatedDailyPlan);
  }

  // ==========================================
  // REQUEST MARK-AS-READ CONFIRMATION
  // ==========================================

  function handleMarkChapterAsRead() {
    setError("");
    setMessage("");

    if (!connected) {
      setError("Connect Google Sheets before recording your reading.");
      return;
    }

    if (!selectedBook || activeChapter === null || !activeChapterRecord) {
      setError("Please select a valid Bible chapter.");
      return;
    }

    if (activeChapterRecord.completed) {
      setError("This chapter has already been completed.");
      return;
    }

    setConfirmationAction("mark-read");
    setShowConfirmation(true);
  }

  function handleEditNotes() {
    if (!activeChapterRecord?.completed) return;

    setIsEditingNotes(true);
    setError("");
    setMessage("");
  }

  function handleSaveEditedNotes() {
    if (!isEditingNotes) return;

    setConfirmationAction("edit-notes");
    setShowConfirmation(true);
  }

  function cancelConfirmation() {
    if (saving) return;

    setShowConfirmation(false);
    setConfirmationAction(null);
  }

  async function executeConfirmedAction() {
    if (!confirmationAction || saving) return;

    const action = confirmationAction;

    setShowConfirmation(false);
    setConfirmationAction(null);
    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (action === "mark-read") {
        const result = await markChaptersAsRead({
          book: selectedBook,
          chapters: [activeChapter],
          notes: chapterNotes.trim(),
        });

        await refreshBibleRecords();

        setMessage(
          result.message ||
            `${selectedBook} Chapter ${activeChapter} marked as read.`
        );

        setActiveChapter(null);
        setChapterNotes("");
        setIsEditingNotes(false);
      } else if (action === "edit-notes") {
        const result = await updateBibleChapterNotes({
          book: selectedBook,
          chapter: activeChapter,
          notes: chapterNotes.trim(),
        });

        await refreshBibleRecords();

        setMessage(result.message);
        setIsEditingNotes(false);
      }
    } catch (err) {
      setError(
        err.message || "Unable to complete the requested action."
      );
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // HISTORY FILTER HANDLERS
  // ==========================================

  function handleMonthChange(event) {
    setSelectedMonth(event.target.value);
    setSelectedWeek("all");
  }

  // ==========================================
  // RENDER CHAPTER DETAILS
  // ==========================================

  function renderChapterDetails() {
    if (!activeChapterRecord) return null;

    const isCompleted = activeChapterRecord.completed;

    const existingRecord = readingLog
      .filter(
        (record) =>
          record.book === selectedBook &&
          record.chapter === Number(activeChapter) &&
          record.completed
      )
      .sort((a, b) => b.rowNumber - a.rowNumber)[0];

    return (
      <section
        className="bible-chapter-details"
        aria-label={`${selectedBook} Chapter ${activeChapter}`}
      >
        <div className="bible-chapter-details-header">
          <div>
            <span className="bible-section-eyebrow">
              CHAPTER READING
            </span>

            <h3>
              {selectedBook} {activeChapter}
            </h3>

            <p>
              Record and manage what you learn from this chapter.
            </p>
          </div>

          <button
            type="button"
            className="bible-chapter-close"
            onClick={handleCloseChapter}
            disabled={saving}
            aria-label="Close chapter details"
          >
            ×
          </button>
        </div>

        <div className="bible-chapter-reading-info">
          <div>
            <span>BOOK</span>
            <strong>{selectedBook}</strong>
          </div>

          <div>
            <span>CHAPTER</span>
            <strong>{activeChapter}</strong>
          </div>

          <div>
            <span>STATUS</span>

            <strong
              className={
                isCompleted
                  ? "bible-chapter-status-completed"
                  : "bible-chapter-status-pending"
              }
            >
              {isCompleted ? "Completed" : "Not completed"}
            </strong>
          </div>
        </div>

        {isCompleted && !isEditingNotes && (
          <div className="bible-chapter-completed-message">
            <span className="bible-chapter-completed-icon">✓</span>

            <div>
              <strong>Chapter already completed</strong>

              <p>
                You can review or edit your previously saved learning notes
                below.
              </p>
            </div>
          </div>
        )}

        <div className="bible-chapter-notes">
          <label htmlFor="bible-single-chapter-notes">
            What Did You Learn From This Chapter?
            <span>
              {isCompleted ? "Saved reading notes" : "Optional"}
            </span>
          </label>

          <textarea
            id="bible-single-chapter-notes"
            rows="6"
            maxLength={2000}
            value={chapterNotes}
            onChange={(event) =>
              setChapterNotes(event.target.value)
            }
            placeholder={`Write what you learned from ${selectedBook} Chapter ${activeChapter}...`}
            disabled={saving || (isCompleted && !isEditingNotes)}
          />

          <span className="bible-character-count">
            {chapterNotes.length}/2000 characters
          </span>
        </div>

        <div className="bible-chapter-action-footer">
          {isCompleted ? (
            isEditingNotes ? (
              <div className="bible-note-actions">
                <button
                  type="button"
                  className="bible-cancel-edit-button"
                  disabled={saving}
                  onClick={() => {
                    setChapterNotes(existingRecord?.notes || "");
                    setIsEditingNotes(false);
                  }}
                >
                  Cancel Editing
                </button>

                <button
                  type="button"
                  className="bible-complete-button"
                  onClick={handleSaveEditedNotes}
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Edited Notes"}
                </button>
              </div>
            ) : (
              <div className="bible-note-actions">
                <span>Your reading completion is preserved.</span>

                <button
                  type="button"
                  className="bible-edit-notes-button"
                  onClick={handleEditNotes}
                >
                  <span aria-hidden="true">✎</span>
                  Edit My Notes
                </button>
              </div>
            )
          ) : (
            <>
              <p>
                Only mark this chapter as read after you have completed
                reading it.
              </p>

              <button
                type="button"
                className="bible-complete-button"
                onClick={handleMarkChapterAsRead}
                disabled={saving || !connected}
              >
                <span>✓</span>
                Mark Chapter {activeChapter} as Read
              </button>
            </>
          )}
        </div>
      </section>
    );
  }

  // ==========================================
  // RENDER SELECTED BOOK AND CHAPTERS
  // ==========================================

  function renderSelectedBookPanel() {
    if (!selectedBook) return null;

    const allChaptersCompleted =
      bookChapters.length > 0 &&
      bookChapters.every((item) => item.completed);

    return (
      <section
        className="bible-selected-book-panel"
        aria-label={`${selectedBook} chapter selection`}
      >
        <div className="bible-selected-book-header">
          <div className="bible-selected-book-title">
            <span className="bible-selected-book-indicator">
              ✓
            </span>

            <div>
              <span className="bible-section-eyebrow">
                SELECTED BIBLE BOOK
              </span>

              <h3>{selectedBook}</h3>

              <p>{bookChapters.length} chapters available</p>
            </div>
          </div>

          <button
            type="button"
            className="bible-selected-book-change"
            onClick={() => handleBookChange("")}
            disabled={saving}
          >
            Change Book
          </button>
        </div>

        <div className="bible-book-progress">
          <div className="bible-book-progress-heading">
            <div>
              <strong>Reading Progress</strong>

              <span>
                {completedBookChapters} of {bookChapters.length} chapters
                completed
              </span>
            </div>

            <strong className="bible-book-percentage">
              {selectedBookPercentage.toFixed(0)}%
            </strong>
          </div>

          <div className="bible-mini-progress">
            <div
              style={{ width: `${selectedBookPercentage}%` }}
            />
          </div>
        </div>

        <div className="bible-chapter-selection">
          <div className="bible-chapter-heading">
            <div>
              <h3>Choose a Chapter</h3>

              <p>
                Select a chapter to open its details and record your reading.
              </p>
            </div>

            <span className="bible-chapter-count">
              {completedBookChapters}/{bookChapters.length} completed
            </span>
          </div>

          <div className="bible-chapter-legend">
            <span>
              <i className="legend-available" />
              Available
            </span>

            <span>
              <i className="legend-selected" />
              Opened
            </span>

            <span>
              <i className="legend-completed" />
              Completed
            </span>
          </div>

          {bookChapters.length === 0 ? (
            <div className="bible-chapter-empty">
              <strong>No chapter records found</strong>

              <p>
                Chapter records for {selectedBook} are not available
                in your CHAPTER TRACKER worksheet.
              </p>
            </div>
          ) : (
            <div className="bible-chapter-grid">
              {bookChapters.map((chapter) => {
                const isActive =
                  Number(activeChapter) === Number(chapter.chapter);

                const isCompleted = chapter.completed;

                return (
                  <button
                    type="button"
                    key={chapter.chapter}
                    className={[
                      "bible-chapter-button",
                      isCompleted ? "completed" : "",
                      isActive ? "selected" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() =>
                      handleChapterOpen(chapter.chapter)
                    }
                    disabled={saving}
                    aria-pressed={isActive}
                    title={
                      isCompleted
                        ? `View completed chapter ${chapter.chapter}`
                        : `Open chapter ${chapter.chapter}`
                    }
                  >
                    {isCompleted ? (
                      <span aria-hidden="true">✓</span>
                    ) : (
                      chapter.chapter
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {activeChapterRecord && renderChapterDetails()}

          <div className="bible-chapter-footer">
            <span>
              {bookChapters.length - completedBookChapters} chapter(s)
              remaining
            </span>

            <span>
              {completedBookChapters}/{bookChapters.length} completed
            </span>
          </div>

          {allChaptersCompleted && (
            <div className="bible-book-completed-banner">
              <strong>Book completed!</strong>
              <span>You have completed every chapter in {selectedBook}.</span>
            </div>
          )}
        </div>
      </section>
    );
  }

  // ==========================================
  // RENDER TESTAMENT BOOK SECTION
  // ==========================================

  function renderTestamentBooks(testamentBooks, testamentTitle) {
    if (testamentBooks.length === 0) return null;

    return (
      <section className="bible-testament-section">
        <div className="bible-testament-heading">
          <div>
            <span className="bible-section-eyebrow">
              {testamentTitle === "Agano la Kale"
                ? "OLD TESTAMENT"
                : "NEW TESTAMENT"}
            </span>

            <h3>{testamentTitle}</h3>
          </div>

          <span className="bible-testament-count">
            {testamentBooks.length} books
          </span>
        </div>

        <div className="bible-book-options">
          {testamentBooks.map((book) => {
            const isSelected = selectedBook === book.name;

            return (
              <Fragment key={book.name}>
                <button
                  type="button"
                  className={`bible-book-option ${
                    isSelected ? "selected" : ""
                  }`}
                  onClick={() => handleBookChange(book.name)}
                  disabled={saving}
                  aria-pressed={isSelected}
                >
                  <span className="bible-book-option-content">
                    <strong>{book.name}</strong>

                    <small>
                      {book.totalChapters}{" "}
                      {book.totalChapters === 1
                        ? "chapter"
                        : "chapters"}
                    </small>
                  </span>

                  <span className="bible-book-option-check">
                    {isSelected ? "✓" : ""}
                  </span>
                </button>

                {isSelected && renderSelectedBookPanel()}
              </Fragment>
            );
          })}
        </div>
      </section>
    );
  }

  // ==========================================
  // RENDER BIBLE LIBRARY PROGRESS
  // ==========================================

  function renderLibraryTestament(testamentBooks, testamentTitle) {
    if (testamentBooks.length === 0) return null;

    return (
      <section className="bible-library-testament">
        <div className="bible-testament-heading">
          <div>
            <span className="bible-section-eyebrow">
              {testamentTitle === "Agano la Kale"
                ? "OLD TESTAMENT"
                : "NEW TESTAMENT"}
            </span>

            <h3>{testamentTitle}</h3>
          </div>

          <span className="bible-testament-count">
            {testamentBooks.length} books
          </span>
        </div>

        <div className="bible-book-grid">
          {testamentBooks.map((book) => {
            const bookRecords = chapters.filter(
              (item) => item.book === book.name
            );

            const completed = bookRecords.filter(
              (item) => item.completed
            ).length;

            const percentage =
              book.totalChapters > 0
                ? (completed / book.totalChapters) * 100
                : 0;

            return (
              <article className="bible-book-item" key={book.name}>
                <div className="bible-book-item-heading">
                  <strong>{book.name}</strong>

                  <span>
                    {completed}/{book.totalChapters}
                  </span>
                </div>

                <div className="bible-mini-progress">
                  <div style={{ width: `${percentage}%` }} />
                </div>
              </article>
            );
          })}
        </div>
      </section>
    );
  }

  // ==========================================
  // MAIN RENDER
  // ==========================================

  return (
    <main className="bible-tracker">
      {/* PAGE HEADER */}

      <section className="bible-header">
        <div className="bible-header-content">
          <span className="bible-eyebrow">
            SPIRITUAL GROWTH · 2027
          </span>

          <h1>Bible Tracker</h1>

          <p>
            Stay consistent in reading God's Word, one chapter at a time.
          </p>
        </div>

        <button
          type="button"
          className="bible-connect-button"
          onClick={loadBibleData}
          disabled={loading || saving}
        >
          {loading ? (
            <>
              <span className="bible-spinner" />
              Connecting...
            </>
          ) : (
            <>
              <span aria-hidden="true">
                {connected ? "↻" : "↗"}
              </span>

              {connected ? "Refresh Data" : "Connect Google Sheets"}
            </>
          )}
        </button>
      </section>

      {/* CONNECTION STATUS */}

      <div className="bible-connection-row">
        <span
          className={`bible-connection-indicator ${
            connected ? "connected" : "disconnected"
          }`}
        />

        <span>
          {connected
            ? "Connected to Google Sheets"
            : "Google Sheets not connected"}
        </span>

        {connected && (
          <span className="bible-connection-detail">
            Live spreadsheet data
          </span>
        )}
      </div>

      {/* FEEDBACK */}

      {error && (
        <div className="bible-alert bible-alert-error" role="alert">
          <span className="bible-alert-icon">!</span>

          <p>{error}</p>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Dismiss error"
          >
            ×
          </button>
        </div>
      )}

      {message && (
        <div className="bible-alert bible-alert-success" role="status">
          <span className="bible-alert-icon">✓</span>

          <p>{message}</p>

          <button
            type="button"
            onClick={() => setMessage("")}
            aria-label="Dismiss message"
          >
            ×
          </button>
        </div>
      )}

      {!connected ? (
        <section className="bible-reading-card bible-connect-prompt">
          <div className="bible-empty-icon">↗</div>

          <h2>Connect your Bible Library</h2>

          <p>
            Connect Google Sheets to load your Bible books, reading progress
            and saved records.
          </p>

          <button
            type="button"
            className="bible-connect-button"
            onClick={loadBibleData}
            disabled={loading}
          >
            {loading ? "Connecting..." : "Connect Google Sheets"}
          </button>
        </section>
      ) : (
        <>
          {/* READING OVERVIEW */}

          <section className="bible-reading-card">
            <button
              type="button"
              className="bible-collapse-heading"
              onClick={() => setOverviewOpen((previous) => !previous)}
              aria-expanded={overviewOpen}
            >
              <span>
                <span className="bible-section-eyebrow">
                  YOUR JOURNEY
                </span>

                <strong>Reading Overview</strong>

                <small>Your annual Bible reading progress</small>
              </span>

              <span className="bible-collapse-icon">
                {overviewOpen ? "−" : "+"}
              </span>
            </button>

            {overviewOpen && (
              <div className="bible-collapsible-content">
                <div className="bible-stats-grid">
                  <article className="bible-stat-card">
                    <div className="bible-stat-top">
                      <span className="bible-stat-icon total-icon">▤</span>
                      <span className="bible-stat-label">TOTAL CHAPTERS</span>
                    </div>

                    <strong>
                      {statistics.totalChapters.toLocaleString()}
                    </strong>

                    <small>Complete Bible</small>
                  </article>

                  <article className="bible-stat-card">
                    <div className="bible-stat-top">
                      <span className="bible-stat-icon completed-icon">✓</span>
                      <span className="bible-stat-label">COMPLETED</span>
                    </div>

                    <strong>
                      {statistics.completedChapters.toLocaleString()}
                    </strong>

                    <small>Chapters read</small>
                  </article>

                  <article className="bible-stat-card">
                    <div className="bible-stat-top">
                      <span className="bible-stat-icon remaining-icon">◷</span>
                      <span className="bible-stat-label">REMAINING</span>
                    </div>

                    <strong>
                      {statistics.remainingChapters.toLocaleString()}
                    </strong>

                    <small>Chapters to go</small>
                  </article>

                  <article className="bible-stat-card">
                    <div className="bible-stat-top">
                      <span className="bible-stat-icon progress-icon">↗</span>
                      <span className="bible-stat-label">PROGRESS</span>
                    </div>

                    <strong>{statistics.progress}%</strong>

                    <small>Annual completion</small>
                  </article>
                </div>

                <div className="bible-annual-progress">
                  <div className="bible-progress-heading">
                    <div>
                      <h3>Annual Reading Progress</h3>
                      <p>2027 Bible reading goal</p>
                    </div>

                    <strong className="bible-progress-percentage">
                      {statistics.progress}%
                    </strong>
                  </div>

                  <div
                    className="bible-progress-track"
                    role="progressbar"
                    aria-label="Annual Bible reading progress"
                    aria-valuemin="0"
                    aria-valuemax="100"
                    aria-valuenow={statistics.progress}
                  >
                    <div
                      className="bible-progress-fill"
                      style={{ width: progressWidth }}
                    />
                  </div>

                  <div className="bible-progress-footer">
                    <span>
                      <strong>
                        {statistics.completedChapters.toLocaleString()}
                      </strong>{" "}
                      completed
                    </span>

                    <span>
                      Target: {statistics.totalChapters.toLocaleString()} chapters
                    </span>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* RECORD READING */}

          <section className="bible-reading-card">
            <button
              type="button"
              className="bible-collapse-heading"
              onClick={() => setReadingOpen((previous) => !previous)}
              aria-expanded={readingOpen}
            >
              <span>
                <span className="bible-section-eyebrow">
                  DAILY SCRIPTURE
                </span>

                <strong>Record Your Bible Reading</strong>

                <small>
                  Open a chapter and record it individually after reading.
                </small>
              </span>

              <span className="bible-collapse-icon">
                {readingOpen ? "−" : "+"}
              </span>
            </button>

            {readingOpen && (
              <div className="bible-reading-form">
                <div className="bible-form-group">
                  <label htmlFor="bible-book-search">
                    Find a Bible Book
                  </label>

                  <div className="bible-book-browser">
                    <div className="bible-book-search-wrapper">
                      <span
                        className="bible-book-search-icon"
                        aria-hidden="true"
                      >
                        ⌕
                      </span>

                      <input
                        id="bible-book-search"
                        type="search"
                        className="bible-book-search"
                        placeholder="Search books by name..."
                        value={bookSearch}
                        onChange={(event) =>
                          setBookSearch(event.target.value)
                        }
                        disabled={saving}
                        autoComplete="off"
                      />

                      {bookSearch && (
                        <button
                          type="button"
                          className="bible-book-search-clear"
                          onClick={() => setBookSearch("")}
                          aria-label="Clear book search"
                        >
                          ×
                        </button>
                      )}
                    </div>

                    <div
                      className="bible-testament-filters"
                      role="group"
                      aria-label="Filter Bible books by testament"
                    >
                      <button
                        type="button"
                        className={
                          selectedTestament === "all" ? "active" : ""
                        }
                        onClick={() => setSelectedTestament("all")}
                        disabled={saving}
                        aria-pressed={selectedTestament === "all"}
                      >
                        All Books
                        <span>{books.length}</span>
                      </button>

                      <button
                        type="button"
                        className={
                          selectedTestament === "old" ? "active" : ""
                        }
                        onClick={() => setSelectedTestament("old")}
                        disabled={saving}
                        aria-pressed={selectedTestament === "old"}
                      >
                        Agano la Kale
                        <span>{oldTestamentBooks.length}</span>
                      </button>

                      <button
                        type="button"
                        className={
                          selectedTestament === "new" ? "active" : ""
                        }
                        onClick={() => setSelectedTestament("new")}
                        disabled={saving}
                        aria-pressed={selectedTestament === "new"}
                      >
                        Agano Jipya
                        <span>{newTestamentBooks.length}</span>
                      </button>
                    </div>

                    <div className="bible-book-results">
                      {renderTestamentBooks(
                        visibleOldTestamentBooks,
                        "Agano la Kale"
                      )}

                      {renderTestamentBooks(
                        visibleNewTestamentBooks,
                        "Agano Jipya"
                      )}

                      {!hasBookSearchResults && (
                        <div className="bible-book-empty">
                          <span aria-hidden="true">⌕</span>

                          <strong>No Bible books found</strong>

                          <p>
                            Try another book name or change the testament
                            filter.
                          </p>

                          <button
                            type="button"
                            onClick={() => {
                              setBookSearch("");
                              setSelectedTestament("all");
                            }}
                          >
                            Clear search and filters
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* TODAY'S READING PLAN */}

          <section className="bible-reading-card">
            <button
              type="button"
              className="bible-collapse-heading"
              onClick={() => setDailyPlanOpen((previous) => !previous)}
              aria-expanded={dailyPlanOpen}
            >
              <span>
                <span className="bible-section-eyebrow">
                  DAILY SCHEDULE
                </span>

                <strong>Today's Reading Plan</strong>

                <small>{formatReadingDate(todayDate)}</small>
              </span>

              <span className="bible-collapse-icon">
                {dailyPlanOpen ? "−" : "+"}
              </span>
            </button>

            {dailyPlanOpen && (
              <div className="bible-collapsible-content">
                {todaysPlan.length === 0 ? (
                  <div className="bible-empty-history">
                    <span>📖</span>

                    <h3>No reading plan for today</h3>

                    <p>
                      There are no entries matching today's date in your DAILY
                      PLAN worksheet.
                    </p>
                  </div>
                ) : (
                  <div className="bible-plan-list">
                    {todaysPlan.map((item) => (
                      <article
                        className="bible-plan-item"
                        key={item.rowNumber}
                      >
                        <div>
                          <strong>
                            {item.book} · Chapter {item.chapter}
                          </strong>

                          <span>
                            {item.totalVerses
                              ? `${item.totalVerses} verses planned`
                              : "Reading scheduled"}
                          </span>
                        </div>

                        <span
                          className={
                            item.completed
                              ? "bible-plan-status completed"
                              : "bible-plan-status"
                          }
                        >
                          {item.completed ? "Completed" : "Pending"}
                        </span>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* BIBLE LIBRARY PROGRESS */}

          <section className="bible-reading-card">
            <button
              type="button"
              className="bible-collapse-heading"
              onClick={() => setLibraryOpen((previous) => !previous)}
              aria-expanded={libraryOpen}
            >
              <span>
                <span className="bible-section-eyebrow">
                  BOOK BY BOOK
                </span>

                <strong>Bible Library Progress</strong>

                <small>
                  Your progress across {books.length} Bible books
                </small>
              </span>

              <span className="bible-collapse-icon">
                {libraryOpen ? "−" : "+"}
              </span>
            </button>

            {libraryOpen && (
              <div className="bible-collapsible-content">
                {renderLibraryTestament(
                  oldTestamentBooks,
                  "Agano la Kale"
                )}

                {renderLibraryTestament(
                  newTestamentBooks,
                  "Agano Jipya"
                )}
              </div>
            )}
          </section>

          {/* READING HISTORY */}

          <section className="bible-reading-card">
            <button
              type="button"
              className="bible-collapse-heading"
              onClick={() => setHistoryOpen((previous) => !previous)}
              aria-expanded={historyOpen}
            >
              <span>
                <span className="bible-section-eyebrow">
                  YOUR RECORDS
                </span>

                <strong>Reading History</strong>

                <small>
                  Browse your completed readings by month and week
                </small>
              </span>

              <span className="bible-collapse-icon">
                {historyOpen ? "−" : "+"}
              </span>
            </button>

            {historyOpen && (
              <div className="bible-collapsible-content">
                <div className="bible-history-filters">
                  <div className="bible-form-group">
                    <label htmlFor="history-month">
                      Choose Month
                    </label>

                    <select
                      id="history-month"
                      value={selectedMonth}
                      onChange={handleMonthChange}
                    >
                      {historyMonths.map((month) => (
                        <option key={month} value={month}>
                          {getMonthLabel(month)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="bible-form-group">
                    <label htmlFor="history-week">
                      Choose Week
                    </label>

                    <select
                      id="history-week"
                      value={selectedWeek}
                      onChange={(event) =>
                        setSelectedWeek(event.target.value)
                      }
                    >
                      <option value="all">All weeks</option>

                      {historyWeeks.map((week) => (
                        <option key={week.value} value={week.value}>
                          {week.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="bible-history-period">
                  <strong>{getMonthLabel(selectedMonth)}</strong>

                  <span>
                    {selectedWeek === "all"
                      ? "All weeks"
                      : `Week ${selectedWeek}`}
                  </span>
                </div>

                {filteredHistory.length === 0 ? (
                  <div className="bible-empty-history">
                    <span>📖</span>

                    <h3>No reading records found</h3>

                    <p>
                      There are no completed chapters for this selected period.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="bible-history-result-count">
                      {filteredHistory.length} reading record(s)
                    </div>

                    <div className="bible-history-list">
                      {filteredHistory.map((record) => (
                        <article
                          className="bible-history-item"
                          key={record.rowNumber}
                        >
                          <div className="bible-history-icon">✓</div>

                          <div className="bible-history-details">
                            <strong>
                              {record.book} · Chapter {record.chapter}
                            </strong>

                            <span>
                              {formatReadingDate(record.date)}

                              {record.versesRead
                                ? ` · ${record.versesRead} verses`
                                : ""}
                            </span>

                            {record.notes && <p>{record.notes}</p>}
                          </div>

                          <span className="bible-history-status">
                            Completed
                          </span>
                        </article>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </section>
        </>
      )}

      {/* CONFIRMATION DIALOGUE */}

      {showConfirmation && (
        <div
          className="bible-confirmation-overlay"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              cancelConfirmation();
            }
          }}
        >
          <div
            className="bible-confirmation-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="bible-confirmation-title"
            aria-describedby="bible-confirmation-description"
          >
            <div className="bible-confirmation-icon">
              {confirmationAction === "mark-read" ? "✓" : "✎"}
            </div>

            <span className="bible-section-eyebrow">
              PLEASE CONFIRM
            </span>

            <h3 id="bible-confirmation-title">
              {confirmationAction === "mark-read"
                ? "Mark Chapter as Read?"
                : "Save Changes to Your Notes?"}
            </h3>

            <p id="bible-confirmation-description">
              {confirmationAction === "mark-read"
                ? `Are you sure you want to mark ${selectedBook} Chapter ${activeChapter} as read? This will update your reading progress and reading history.`
                : `Are you sure you want to save your edited notes for ${selectedBook} Chapter ${activeChapter}? Your completion record will remain unchanged.`}
            </p>

            <div className="bible-confirmation-actions">
              <button
                type="button"
                className="bible-confirmation-cancel"
                onClick={cancelConfirmation}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="button"
                className="bible-confirmation-confirm"
                onClick={executeConfirmedAction}
                disabled={saving}
              >
                {saving
                  ? "Processing..."
                  : confirmationAction === "mark-read"
                    ? "Yes, Mark as Read"
                    : "Yes, Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}

      <footer className="bible-footer">
        <span>H2M LifeOS</span>

        <p>Rooted in God's Word. Disciplined in Growth.</p>
      </footer>
    </main>
  );
}

export default BibleTracker;
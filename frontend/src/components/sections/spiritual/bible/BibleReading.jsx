
import { useState, useEffect, useMemo, useRef } from "react";
import DOMPurify from "dompurify";

import {
  BIBLE_BOOKS,
  TOTAL_BIBLE_CHAPTERS,
  NKJV_BIBLE_ID,
} from "./bibleData";

import { getBibleChapter } from "../../../../services/api";
import BibleHistory from "./BibleHistory";
import "./BibleReading.css";

const STORAGE_KEY = "h2m_bible_reading_progress";
const SESSIONS_KEY = "h2m_bible_reading_sessions";

function getToday() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function generateId() {
  return globalThis.crypto?.randomUUID
    ? globalThis.crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function loadFromStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Could not load ${key}:`, error);
    return fallback;
  }
}

function BibleReading() {
  // =========================================
  // 1. READING DATA
  // =========================================

  const [readingProgress, setReadingProgress] = useState(() =>
    loadFromStorage(STORAGE_KEY, {})
  );

  const [readingSessions, setReadingSessions] = useState(() =>
    loadFromStorage(SESSIONS_KEY, [])
  );

  // =========================================
  // 2. INTERFACE STATES
  // =========================================

  const [activeTestament, setActiveTestament] =
    useState("Old Testament");

  const [selectedBookId, setSelectedBookId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sessionChapters, setSessionChapters] = useState([]);

  // =========================================
  // 3. NKJV READER STATES
  // =========================================

  const [activeChapter, setActiveChapter] = useState(null);
  const [chapterContent, setChapterContent] = useState(null);
  const [isLoadingChapter, setIsLoadingChapter] = useState(false);
  const [chapterError, setChapterError] = useState("");

  // useRef tracks requests without waiting for React re-rendering.
  const requestIdRef = useRef(0);

  // =========================================
  // 4. SAVE DATA
  // =========================================

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(readingProgress)
    );
  }, [readingProgress]);

  useEffect(() => {
    localStorage.setItem(
      SESSIONS_KEY,
      JSON.stringify(readingSessions)
    );
  }, [readingSessions]);

  // =========================================
  // 5. FILTER BIBLE BOOKS
  // =========================================

  const filteredBooks = useMemo(() => {
    return BIBLE_BOOKS.filter((book) => {
      const matchesTestament =
        book.testament === activeTestament;

      const matchesSearch = book.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase());

      return matchesTestament && matchesSearch;
    });
  }, [activeTestament, searchTerm]);

  // =========================================
  // 6. READING PROGRESS
  // =========================================

  function getCompletedChapters(bookId) {
    return readingProgress[bookId] || [];
  }

  function getBookProgress(book) {
    const completed = getCompletedChapters(book.id).length;

    return Math.round((completed / book.chapters) * 100);
  }

  const completedChapterCount = BIBLE_BOOKS.reduce(
    (total, book) =>
      total + getCompletedChapters(book.id).length,
    0
  );

  const overallProgress = Math.round(
    (completedChapterCount / TOTAL_BIBLE_CHAPTERS) * 100
  );

  function getTestamentProgress(testament) {
    const books = BIBLE_BOOKS.filter(
      (book) => book.testament === testament
    );

    const totalChapters = books.reduce(
      (total, book) => total + book.chapters,
      0
    );

    const completedChapters = books.reduce(
      (total, book) =>
        total + getCompletedChapters(book.id).length,
      0
    );

    return {
      completed: completedChapters,
      total: totalChapters,
      percentage: Math.round(
        (completedChapters / totalChapters) * 100
      ),
    };
  }

  // =========================================
  // 7. FETCH NKJV CHAPTER
  // =========================================

  async function handleReadChapter(book, chapter) {
    const currentRequest = ++requestIdRef.current;

    setActiveChapter({
      bookId: book.id,
      bookName: book.name,
      apiId: book.apiId,
      chapter,
    });

    setChapterContent(null);
    setChapterError("");
    setIsLoadingChapter(true);

    try {
      if (!book.apiId) {
        throw new Error(
          `The API.Bible book ID for ${book.name} is missing.`
        );
      }

      const chapterId = `${book.apiId}.${chapter}`;

      const response = await getBibleChapter(
        NKJV_BIBLE_ID,
        chapterId
      );

      // Ignore outdated API responses.
      if (currentRequest !== requestIdRef.current) {
        return;
      }

      const chapterData = response?.data;

      if (!chapterData?.content) {
        throw new Error(
          "The Bible chapter was returned without readable content."
        );
      }

      setChapterContent({
        reference:
          chapterData.reference || `${book.name} ${chapter}`,
        content: DOMPurify.sanitize(chapterData.content),
        copyright: chapterData.copyright || "",
      });
    } catch (error) {
      console.error("Could not load NKJV chapter:", error);

      if (currentRequest === requestIdRef.current) {
        setChapterError(
          error.message ||
          "Unable to load this chapter. Please try again."
        );
      }
    } finally {
      if (currentRequest === requestIdRef.current) {
        setIsLoadingChapter(false);
      }
    }
  }

  // =========================================
  // 8. CLOSE READER
  // =========================================

  function closeReader() {
    // Invalidate any request that is still running.
    requestIdRef.current += 1;

    setActiveChapter(null);
    setChapterContent(null);
    setChapterError("");
    setIsLoadingChapter(false);
  }

  // =========================================
  // 9. ADD CHAPTER TO SESSION
  // =========================================

  function addActiveChapterToSession() {
    if (!activeChapter) return;

    if (activeChapter.bookId !== selectedBookId) return;

    setSessionChapters((previous) =>
      previous.includes(activeChapter.chapter)
        ? previous
        : [...previous, activeChapter.chapter].sort(
            (a, b) => a - b
          )
    );
  }

  function removeSessionChapter(chapter) {
    setSessionChapters((previous) =>
      previous.filter((item) => item !== chapter)
    );
  }

  // =========================================
  // 10. SAVE READING SESSION
  // =========================================

  function saveReadingSession(book) {
    if (sessionChapters.length === 0) {
      alert("Please add at least one chapter to your session.");
      return;
    }

    const chaptersToSave = [...sessionChapters].sort(
      (a, b) => a - b
    );

    const session = {
      id: generateId(),
      date: getToday(),
      bookId: book.id,
      bookName: book.name,
      chapters: chaptersToSave,
      createdAt: new Date().toISOString(),
    };

    setReadingProgress((previous) => {
      const existing = previous[book.id] || [];

      return {
        ...previous,
        [book.id]: [
          ...new Set([...existing, ...chaptersToSave]),
        ].sort((a, b) => a - b),
      };
    });

    setReadingSessions((previous) => [
      ...previous,
      session,
    ]);

    setSessionChapters([]);

    alert(
      `${book.name} ${chaptersToSave.join(", ")} saved as a reading session.`
    );
  }

  // =========================================
  // 11. BOOK SELECTION
  // =========================================

  function handleSelectBook(book) {
    const nextId =
      selectedBookId === book.id ? null : book.id;

    setSelectedBookId(nextId);
    setSessionChapters([]);
    closeReader();
  }

  // =========================================
  // 12. TESTAMENT SELECTION
  // =========================================

  function handleTestamentChange(testament) {
    setActiveTestament(testament);
    setSearchTerm("");
    setSelectedBookId(null);
    setSessionChapters([]);
    closeReader();
  }

  // =========================================
  // 13. TESTAMENT PROGRESS
  // =========================================

  const oldTestamentProgress =
    getTestamentProgress("Old Testament");

  const newTestamentProgress =
    getTestamentProgress("New Testament");

  // =========================================
  // 14. RENDER
  // =========================================

  return (
    <section className="bible-reading-section">

      {/* HEADER */}
      <div className="bible-header">
        <div>
          <span className="bible-eyebrow">
            SPIRITUAL GROWTH / WORD OF GOD
          </span>

          <h2>Bible Reading Journey</h2>

          <p>
            Read, understand, reflect and apply God's Word.
          </p>
        </div>

        <div className="bible-version">
          <span>BIBLE VERSION</span>
          <strong>New King James Version (NKJV)</strong>
        </div>
      </div>

      {/* OVERALL PROGRESS */}
      <div className="bible-overall-card">
        <div className="bible-overall-top">
          <div>
            <span>YOUR BIBLE COMPLETION</span>

            <h3>{overallProgress}%</h3>

            <p>
              {completedChapterCount} of{" "}
              {TOTAL_BIBLE_CHAPTERS} chapters completed
            </p>
          </div>

          <div className="bible-progress-icon">▤</div>
        </div>

        <div className="bible-progress-track">
          <div
            className="bible-progress-fill"
            style={{ width: `${overallProgress}%` }}
          />
        </div>

        <div className="bible-statistics">
          <div>
            <strong>66</strong>
            <span>Total Books</span>
          </div>

          <div>
            <strong>{completedChapterCount}</strong>
            <span>Chapters Read</span>
          </div>

          <div>
            <strong>
              {TOTAL_BIBLE_CHAPTERS - completedChapterCount}
            </strong>
            <span>Chapters Remaining</span>
          </div>
        </div>
      </div>

      {/* TESTAMENT PROGRESS */}
      <div className="bible-testament-progress">

        <div className="testament-progress-card">
          <div>
            <h3>Old Testament</h3>
            <strong>{oldTestamentProgress.percentage}%</strong>
          </div>

          <p>
            {oldTestamentProgress.completed} /{" "}
            {oldTestamentProgress.total} chapters
          </p>

          <div className="bible-progress-track">
            <div
              className="bible-progress-fill"
              style={{
                width: `${oldTestamentProgress.percentage}%`,
              }}
            />
          </div>
        </div>

        <div className="testament-progress-card">
          <div>
            <h3>New Testament</h3>
            <strong>{newTestamentProgress.percentage}%</strong>
          </div>

          <p>
            {newTestamentProgress.completed} /{" "}
            {newTestamentProgress.total} chapters
          </p>

          <div className="bible-progress-track">
            <div
              className="bible-progress-fill"
              style={{
                width: `${newTestamentProgress.percentage}%`,
              }}
            />
          </div>
        </div>

      </div>

      {/* READING WORKSPACE */}
      <div className="bible-workspace">

        <aside className="bible-books-panel">

          <div className="bible-panel-heading">
            <h3>Bible Books</h3>
            <span>66 BOOKS</span>
          </div>

          {/* TESTAMENT TABS */}
          <div className="bible-testament-tabs">

            <button
              type="button"
              className={
                activeTestament === "Old Testament" ? "active" : ""
              }
              onClick={() =>
                handleTestamentChange("Old Testament")
              }
            >
              Old Testament
            </button>

            <button
              type="button"
              className={
                activeTestament === "New Testament" ? "active" : ""
              }
              onClick={() =>
                handleTestamentChange("New Testament")
              }
            >
              New Testament
            </button>

          </div>

          {/* SEARCH */}
          <input
            type="text"
            className="bible-search"
            placeholder="Search Bible books..."
            value={searchTerm}
            onChange={(event) => {
              setSearchTerm(event.target.value);
              setSelectedBookId(null);
              setSessionChapters([]);
              closeReader();
            }}
          />

          {/* BOOK LIST */}
          <div className="bible-book-list">

            {filteredBooks.length === 0 ? (
              <p className="bible-no-results">
                No books found.
              </p>
            ) : (
              filteredBooks.map((book) => {

                const progress = getBookProgress(book);

                const isSelected =
                  selectedBookId === book.id;

                const completedChapters =
                  getCompletedChapters(book.id);

                return (
                  <div
                    className="bible-book-wrapper"
                    key={book.id}
                  >

                    {/* BOOK BUTTON */}
                    <button
                      type="button"
                      className={`bible-book-item ${
                        isSelected ? "selected" : ""
                      }`}
                      onClick={() => handleSelectBook(book)}
                      aria-expanded={isSelected}
                    >
                      <div className="bible-book-item-top">
                        <strong>{book.name}</strong>

                        <div className="bible-book-right">
                          <span>{progress}%</span>

                          <span className="bible-book-arrow">
                            {isSelected ? "−" : "+"}
                          </span>
                        </div>
                      </div>

                      <div className="bible-book-mini-track">
                        <div
                          style={{ width: `${progress}%` }}
                        />
                      </div>

                      <small>
                        {completedChapters.length} of{" "}
                        {book.chapters} chapters
                      </small>
                    </button>

                    {/* EXPANDED BOOK */}
                    {isSelected && (
                      <div className="bible-inline-chapter-panel">

                        <div className="bible-chapter-heading">
                          <div>
                            <span>
                              {book.testament.toUpperCase()}
                            </span>

                            <h3>{book.name}</h3>

                            <p>
                              {book.chapters} chapters
                            </p>
                          </div>

                          <div className="selected-book-progress">
                            <strong>{progress}%</strong>
                            <span>Completed</span>
                          </div>
                        </div>

                        <div className="bible-progress-track">
                          <div
                            className="bible-progress-fill"
                            style={{ width: `${progress}%` }}
                          />
                        </div>

                        {/* CHAPTER INSTRUCTIONS */}
                        <div className="bible-chapter-instructions">
                          <h4>Select a Chapter to Read</h4>

                          <p>
                            Select a chapter number to open its
                            New King James Version text below.
                          </p>
                        </div>

                        {/* CHAPTER GRID */}
                        <div className="bible-chapter-grid">

                          {Array.from(
                            { length: book.chapters },
                            (_, index) => index + 1
                          ).map((chapter) => {

                            const isRead =
                              completedChapters.includes(chapter);

                            const isSelectedForSession =
                              sessionChapters.includes(chapter);

                            const isActive =
                              activeChapter?.bookId === book.id &&
                              activeChapter?.chapter === chapter;

                            return (
                              <div
                                className={`bible-chapter-item ${
                                  isActive ? "active" : ""
                                }`}
                                key={chapter}
                              >

                                <button
                                  type="button"
                                  className={`bible-chapter-button ${
                                    isRead ? "completed" : ""
                                  } ${
                                    isSelectedForSession
                                      ? "session-selected"
                                      : ""
                                  }`}
                                  onClick={() =>
                                    handleReadChapter(book, chapter)
                                  }
                                  aria-pressed={isActive}
                                  title={`Read ${book.name} ${chapter}`}
                                >
                                  {isRead ? "✓" : chapter}
                                </button>

                              </div>
                            );
                          })}

                        </div>

                        {/* CHAPTER LEGEND */}
                        <div className="bible-chapter-legend">

                          <span>
                            <i className="legend-unread" />
                            Not yet read
                          </span>

                          <span>
                            <i className="legend-read" />
                            Previously completed
                          </span>

                          <span>
                            <i className="legend-selected" />
                            Selected for this session
                          </span>

                        </div>

                        {/* NKJV READER */}
                        {activeChapter?.bookId === book.id && (
                          <div className="bible-reader-panel">

                            <div className="bible-reader-header">
                              <div>
                                <span>
                                  NEW KING JAMES VERSION
                                </span>

                                <h3>
                                  {activeChapter.bookName}{" "}
                                  {activeChapter.chapter}
                                </h3>

                                <p>NKJV Bible Reader</p>
                              </div>

                              <button
                                type="button"
                                onClick={closeReader}
                                aria-label="Close Bible reader"
                              >
                                ×
                              </button>
                            </div>

                            {isLoadingChapter && (
                              <div className="bible-reader-loading">
                                <span className="bible-loading-spinner" />
                                <p>
                                  Loading NKJV chapter...
                                </p>
                              </div>
                            )}

                            {chapterError && (
                              <div className="bible-reader-error">
                                <p>{chapterError}</p>

                                <button
                                  type="button"
                                  onClick={() =>
                                    handleReadChapter(
                                      book,
                                      activeChapter.chapter
                                    )
                                  }
                                >
                                  Try Again
                                </button>
                              </div>
                            )}

                            {chapterContent &&
                              !isLoadingChapter && (
                                <>
                                  <div className="bible-reader-content">

                                    <h4>
                                      {chapterContent.reference}
                                    </h4>

                                    <div
                                      className="bible-chapter-text"
                                      dangerouslySetInnerHTML={{
                                        __html:
                                          chapterContent.content,
                                      }}
                                    />

                                  </div>

                                  <div className="bible-reader-actions">

                                    <button
                                      type="button"
                                      onClick={
                                        addActiveChapterToSession
                                      }
                                      disabled={sessionChapters.includes(
                                        activeChapter.chapter
                                      )}
                                    >
                                      {sessionChapters.includes(
                                        activeChapter.chapter
                                      )
                                        ? "Added to Session"
                                        : "Add Chapter to Session"}
                                    </button>

                                  </div>

                                  {chapterContent.copyright && (
                                    <p className="bible-copyright">
                                      {chapterContent.copyright}
                                    </p>
                                  )}
                                </>
                              )}

                          </div>
                        )}

                        {/* SESSION SUMMARY */}
                        <div className="bible-session-summary">

                          <p>
                            <strong>
                              {sessionChapters.length}
                            </strong>{" "}
                            chapter(s) selected
                          </p>

                          {sessionChapters.length > 0 && (
                            <div className="bible-session-chapters">
                              {sessionChapters.map((chapter) => (
                                <button
                                  type="button"
                                  key={chapter}
                                  onClick={() =>
                                    removeSessionChapter(chapter)
                                  }
                                  title={`Remove chapter ${chapter}`}
                                >
                                  {chapter} ×
                                </button>
                              ))}
                            </div>
                          )}

                          <button
                            type="button"
                            disabled={sessionChapters.length === 0}
                            onClick={() =>
                              saveReadingSession(book)
                            }
                          >
                            Save Reading Session
                          </button>

                        </div>

                      </div>
                    )}

                  </div>
                );
              })
            )}

          </div>
        </aside>
      </div>

      {/* READING HISTORY AND REFLECTION */}
      <BibleHistory readingSessions={readingSessions} />

    </section>
  );
}

export default BibleReading;


import { useState, useEffect, useMemo } from "react";
import {
  BIBLE_BOOKS,
  TOTAL_BIBLE_CHAPTERS,
} from "./bibleData";

import "./BibleReading.css";

const STORAGE_KEY = "h2m_bible_reading_progress";

function BibleReading() {
  // 1. Load saved reading progress
  const [readingProgress, setReadingProgress] = useState(() => {
    try {
      const savedProgress = localStorage.getItem(STORAGE_KEY);
      return savedProgress ? JSON.parse(savedProgress) : {};
    } catch (error) {
      console.error("Could not load Bible reading progress:", error);
      return {};
    }
  });

  // 2. Interface states
  const [activeTestament, setActiveTestament] = useState("Old Testament");
  const [selectedBookId, setSelectedBookId] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");

  // 3. Save progress whenever it changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(readingProgress)
      );
    } catch (error) {
      console.error("Could not save Bible reading progress:", error);
    }
  }, [readingProgress]);

  // 4. Filter books according to testament and search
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

  // 5. Find currently selected book
  const selectedBook = BIBLE_BOOKS.find(
    (book) => book.id === selectedBookId
  );

  // 6. Get completed chapters for a book
  function getCompletedChapters(bookId) {
    return readingProgress[bookId] || [];
  }

  // 7. Calculate book progress
  function getBookProgress(book) {
    const completed = getCompletedChapters(book.id).length;

    return Math.round((completed / book.chapters) * 100);
  }

  // 8. Calculate overall progress
  const completedChapterCount = BIBLE_BOOKS.reduce(
    (total, book) => {
      return total + getCompletedChapters(book.id).length;
    },
    0
  );

  const overallProgress = Math.round(
    (completedChapterCount / TOTAL_BIBLE_CHAPTERS) * 100
  );

  // 9. Calculate testament progress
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

  // 10. Mark chapter as read or unread
  function toggleChapter(chapterNumber) {
    if (!selectedBook) return;

    const bookId = selectedBook.id;

    setReadingProgress((previous) => {
      const currentChapters = previous[bookId] || [];

      const alreadyRead = currentChapters.includes(chapterNumber);

      const updatedChapters = alreadyRead
        ? currentChapters.filter(
            (chapter) => chapter !== chapterNumber
          )
        : [...currentChapters, chapterNumber];

      return {
        ...previous,
        [bookId]: updatedChapters,
      };
    });
  }

  // 11. Select a book
  function handleSelectBook(book) {
    setSelectedBookId(book.id);
  }

  // 12. Change testament
  function handleTestamentChange(testament) {
    setActiveTestament(testament);
    setSearchTerm("");

    const firstBook = BIBLE_BOOKS.find(
      (book) => book.testament === testament
    );

    if (firstBook) {
      setSelectedBookId(firstBook.id);
    }
  }

  // 13. Get selected book's completed chapters
  const selectedBookChapters = selectedBook
    ? getCompletedChapters(selectedBook.id)
    : [];

  const selectedBookProgress = selectedBook
    ? getBookProgress(selectedBook)
    : 0;

  const oldTestamentProgress = getTestamentProgress("Old Testament");
  const newTestamentProgress = getTestamentProgress("New Testament");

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
          <strong>Swahili Union Version (SUV)</strong>
        </div>
      </div>

      {/* OVERALL PROGRESS */}
      <div className="bible-overall-card">

        <div className="bible-overall-top">
          <div>
            <span>YOUR BIBLE COMPLETION</span>
            <h3>{overallProgress}%</h3>
            <p>
              {completedChapterCount} of {TOTAL_BIBLE_CHAPTERS} chapters completed
            </p>
          </div>

          <div className="bible-progress-icon">
            ▤
          </div>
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
            {oldTestamentProgress.completed} / {oldTestamentProgress.total} chapters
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
            {newTestamentProgress.completed} / {newTestamentProgress.total} chapters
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

        {/* BOOK LIST */}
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
                activeTestament === "Old Testament"
                  ? "active"
                  : ""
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
                activeTestament === "New Testament"
                  ? "active"
                  : ""
              }
              onClick={() =>
                handleTestamentChange("New Testament")
              }
            >
              New Testament
            </button>

          </div>

          {/* SEARCH BOOKS */}
          <input
            type="text"
            className="bible-search"
            placeholder="Search Bible books..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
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

                return (
                  <button
                    type="button"
                    key={book.id}
                    className={`bible-book-item ${
                      selectedBookId === book.id ? "selected" : ""
                    }`}
                    onClick={() => handleSelectBook(book)}
                  >
                    <div className="bible-book-item-top">
                      <strong>{book.name}</strong>
                      <span>{progress}%</span>
                    </div>

                    <div className="bible-book-mini-track">
                      <div
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <small>
                      {getCompletedChapters(book.id).length} of{" "}
                      {book.chapters} chapters
                    </small>
                  </button>
                );
              })
            )}

          </div>
        </aside>

        {/* CHAPTER TRACKER */}
        <div className="bible-chapter-panel">

          {selectedBook && (
            <>
              <div className="bible-chapter-heading">

                <div>
                  <span>
                    {selectedBook.testament.toUpperCase()}
                  </span>

                  <h3>{selectedBook.name}</h3>

                  <p>
                    {selectedBook.chapters} chapters
                  </p>
                </div>

                <div className="selected-book-progress">
                  <strong>{selectedBookProgress}%</strong>
                  <span>Completed</span>
                </div>

              </div>

              <div className="bible-progress-track">
                <div
                  className="bible-progress-fill"
                  style={{
                    width: `${selectedBookProgress}%`,
                  }}
                />
              </div>

              {/* CHAPTER INSTRUCTIONS */}
              <div className="bible-chapter-instructions">
                <h4>Chapter Tracker</h4>

                <p>
                  Select a chapter after reading it to mark it as
                  completed. Select it again to undo.
                </p>
              </div>

              {/* CHAPTER GRID */}
              <div className="bible-chapter-grid">

                {Array.from(
                  { length: selectedBook.chapters },
                  (_, index) => index + 1
                ).map((chapter) => {
                  const isRead =
                    selectedBookChapters.includes(chapter);

                  return (
                    <button
                      type="button"
                      key={chapter}
                      className={`bible-chapter-button ${
                        isRead ? "completed" : ""
                      }`}
                      onClick={() => toggleChapter(chapter)}
                      aria-pressed={isRead}
                      title={
                        isRead
                          ? `Chapter ${chapter} completed`
                          : `Mark chapter ${chapter} as read`
                      }
                    >
                      {isRead ? "✓" : chapter}
                    </button>
                  );
                })}

              </div>

              {/* LEGEND */}
              <div className="bible-chapter-legend">
                <span>
                  <i className="legend-unread" />
                  Not yet read
                </span>

                <span>
                  <i className="legend-read" />
                  Completed
                </span>
              </div>

            </>
          )}

        </div>

      </div>

    </section>
  );
}

export default BibleReading;

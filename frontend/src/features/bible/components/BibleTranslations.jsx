
import { useEffect, useState } from "react";
import DOMPurify from "dompurify";

import {
  getBibleTranslations,
  getBibleBooks,
  getBibleChapters,
  getBibleChapter,
} from "../../../services/api";

import "./BibleTranslations.css";

function BibleTranslations() {
  // Translation states
  const [translations, setTranslations] = useState([]);
  const [selectedBible, setSelectedBible] = useState(null);

  // Book states
  const [books, setBooks] = useState([]);
  const [selectedBook, setSelectedBook] = useState(null);

  // Chapter states
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [chapterContent, setChapterContent] = useState("");

  // Loading states
  const [loadingTranslations, setLoadingTranslations] = useState(true);
  const [loadingBooks, setLoadingBooks] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [loadingContent, setLoadingContent] = useState(false);

  // Error state
  const [error, setError] = useState("");

  // Bookmark states
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("lifeos-bible-bookmarks") || "[]"
      );
    } catch {
      return [];
    }
  });

  // Last reading progress
  const [lastRead, setLastRead] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("lifeos-bible-last-read") || "null"
      );
    } catch {
      return null;
    }
  });

  // 1. Fetch available Bible translations
  useEffect(() => {
    async function fetchTranslations() {
      try {
        setLoadingTranslations(true);
        setError("");

        const response = await getBibleTranslations("eng");

        setTranslations(response.data || []);
      } catch (err) {
        setError(err.message || "Failed to load translations.");
      } finally {
        setLoadingTranslations(false);
      }
    }

    fetchTranslations();
  }, []);

  // 2. Save bookmarks in localStorage
  useEffect(() => {
    localStorage.setItem(
      "lifeos-bible-bookmarks",
      JSON.stringify(bookmarks)
    );
  }, [bookmarks]);

  // 3. Save last reading progress
  useEffect(() => {
    if (lastRead) {
      localStorage.setItem(
        "lifeos-bible-last-read",
        JSON.stringify(lastRead)
      );
    } else {
      localStorage.removeItem("lifeos-bible-last-read");
    }
  }, [lastRead]);

  // 4. Select translation and fetch books
  async function handleSelectTranslation(translation) {
    try {
      setSelectedBible(translation);
      setSelectedBook(null);
      setSelectedChapter(null);

      setBooks([]);
      setChapters([]);
      setChapterContent("");

      setError("");
      setLoadingBooks(true);

      const response = await getBibleBooks(translation.id);

      setBooks(response.data || []);
    } catch (err) {
      setError(err.message || "Failed to load Bible books.");
    } finally {
      setLoadingBooks(false);
    }
  }

  // 5. Select book and fetch chapters
  async function handleSelectBook(book) {
    if (!selectedBible) return;

    try {
      setSelectedBook(book);
      setSelectedChapter(null);

      setChapters([]);
      setChapterContent("");

      setError("");
      setLoadingChapters(true);

      const response = await getBibleChapters(
        selectedBible.id,
        book.id
      );

      setChapters(response.data || []);
    } catch (err) {
      setError(err.message || "Failed to load chapters.");
    } finally {
      setLoadingChapters(false);
    }
  }

  // 6. Create reading progress information
  function createReadingRecord(chapter) {
    return {
      bibleId: selectedBible.id,
      bibleName: selectedBible.name,
      bibleAbbreviation: selectedBible.abbreviation,
      bookId: selectedBook.id,
      bookName: selectedBook.name,
      chapterId: chapter.id,
      chapterNumber: chapter.number,
      lastReadAt: new Date().toISOString(),
    };
  }

  // 7. Fetch selected chapter content
  async function handleSelectChapter(chapter) {
    if (!selectedBible || !selectedBook) return;

    try {
      setSelectedChapter(chapter);
      setChapterContent("");

      setError("");
      setLoadingContent(true);

      const response = await getBibleChapter(
        selectedBible.id,
        chapter.id
      );

      const content = response.data?.content || "";

      // Sanitize API HTML before rendering
      const safeContent = DOMPurify.sanitize(content);

      setChapterContent(safeContent);

      // Save reading progress
      setLastRead(createReadingRecord(chapter));
    } catch (err) {
      setError(err.message || "Failed to load chapter content.");
    } finally {
      setLoadingContent(false);
    }
  }

  // 8. Navigate between chapters
  function navigateChapter(direction) {
    if (!selectedChapter) return;

    const currentIndex = chapters.findIndex(
      (chapter) => chapter.id === selectedChapter.id
    );

    const nextIndex = currentIndex + direction;

    if (nextIndex >= 0 && nextIndex < chapters.length) {
      handleSelectChapter(chapters[nextIndex]);
    }
  }

  // 9. Check whether current chapter is bookmarked
  const currentBookmarkId =
    selectedBible && selectedChapter
      ? `${selectedBible.id}-${selectedChapter.id}`
      : null;

  const isBookmarked = currentBookmarkId
    ? bookmarks.some((item) => item.id === currentBookmarkId)
    : false;

  // 10. Add or remove bookmark
  function toggleBookmark() {
    if (!selectedBible || !selectedBook || !selectedChapter) return;

    const bookmark = {
      id: `${selectedBible.id}-${selectedChapter.id}`,
      ...createReadingRecord(selectedChapter),
      savedAt: new Date().toISOString(),
    };

    if (isBookmarked) {
      setBookmarks((previous) =>
        previous.filter((item) => item.id !== bookmark.id)
      );
    } else {
      setBookmarks((previous) => [...previous, bookmark]);
    }
  }

  // 11. Open a saved bookmark or last-read chapter
  async function openSavedChapter(record) {
    try {
      setError("");

      setSelectedBible({
        id: record.bibleId,
        name: record.bibleName,
        abbreviation: record.bibleAbbreviation,
      });

      setSelectedBook({
        id: record.bookId,
        name: record.bookName,
      });

      setSelectedChapter(null);
      setChapterContent("");

      setBooks([]);
      setChapters([]);

      // Fetch books
      setLoadingBooks(true);

      const booksResponse = await getBibleBooks(record.bibleId);

      setBooks(booksResponse.data || []);

      setLoadingBooks(false);

      // Fetch chapters
      setLoadingChapters(true);

      const chaptersResponse = await getBibleChapters(
        record.bibleId,
        record.bookId
      );

      const availableChapters = chaptersResponse.data || [];

      setChapters(availableChapters);

      setLoadingChapters(false);

      // Find saved chapter
      const chapter = availableChapters.find(
        (item) => item.id === record.chapterId
      );

      if (!chapter) {
        throw new Error("The saved chapter could not be found.");
      }

      setSelectedChapter(chapter);

      // Fetch chapter content
      setLoadingContent(true);

      const response = await getBibleChapter(
        record.bibleId,
        record.chapterId
      );

      const safeContent = DOMPurify.sanitize(
        response.data?.content || ""
      );

      setChapterContent(safeContent);

      setLastRead({
        ...record,
        lastReadAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(err.message || "Unable to open saved chapter.");
    } finally {
      setLoadingBooks(false);
      setLoadingChapters(false);
      setLoadingContent(false);
    }
  }

  // 12. Current chapter index
  const currentChapterIndex = chapters.findIndex(
    (chapter) => chapter.id === selectedChapter?.id
  );

  return (
    <main className="bible-page">

      {/* PAGE HEADER */}
      <header className="bible-header">
        <h1>Holy Bible</h1>
        <p>
          Explore God's Word through different Bible translations.
        </p>
      </header>

      {/* TRANSLATIONS */}
      <section className="bible-translations">
        <h2>Available Translations</h2>

        {loadingTranslations && (
          <p>Loading translations...</p>
        )}

        {!loadingTranslations &&
          translations.length === 0 &&
          !error && (
            <p>No translations available.</p>
          )}

        <div className="translation-list">
          {translations.map((translation) => (
            <article
              className={`translation-card ${
                selectedBible?.id === translation.id
                  ? "selected"
                  : ""
              }`}
              key={translation.id}
            >
              <h3>{translation.name}</h3>

              <p>{translation.abbreviation}</p>

              <button
                onClick={() => handleSelectTranslation(translation)}
                disabled={loadingBooks}
              >
                {selectedBible?.id === translation.id
                  ? "Selected"
                  : "Select Translation"}
              </button>
            </article>
          ))}
        </div>
      </section>

      {/* BOOKS */}
      {selectedBible && (
        <section className="bible-books">
          <h2>{selectedBible.name} — Books</h2>

          {loadingBooks && (
            <p>Loading Bible books...</p>
          )}

          {!loadingBooks && books.length === 0 && !error && (
            <p>No books available.</p>
          )}

          <div className="books-list">
            {books.map((book) => (
              <button
                key={book.id}
                className={`book-card ${
                  selectedBook?.id === book.id
                    ? "selected"
                    : ""
                }`}
                onClick={() => handleSelectBook(book)}
                disabled={loadingChapters}
              >
                <strong>{book.name}</strong>
                <span>{book.abbreviation}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* CHAPTERS */}
      {selectedBook && (
        <section className="bible-chapters">
          <h2>{selectedBook.name} — Chapters</h2>

          {loadingChapters && (
            <p>Loading chapters...</p>
          )}

          {!loadingChapters && (
            <div className="chapters-list">
              {chapters.map((chapter) => (
                <button
                  key={chapter.id}
                  className={`chapter-card ${
                    selectedChapter?.id === chapter.id
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => handleSelectChapter(chapter)}
                  disabled={loadingContent}
                >
                  {chapter.number || chapter.id}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ERROR */}
      {error && (
        <div className="bible-error" role="alert">
          {error}
        </div>
      )}

      {/* BIBLE READER */}
      {selectedChapter && (
        <section className="bible-reader">

          <div className="reader-header">
            <p className="reader-translation">
              {selectedBible?.abbreviation}
            </p>

            <h2>
              {selectedBook?.name} {selectedChapter.number}
            </h2>

            <p>Holy Bible</p>
          </div>

          {/* BOOKMARK ACTION */}
          <div className="reader-actions">
            <button onClick={toggleBookmark}>
              {isBookmarked
                ? "★ Remove Bookmark"
                : "☆ Bookmark Chapter"}
            </button>
          </div>

          {/* CHAPTER CONTENT */}
          {loadingContent && (
            <p className="reader-loading">
              Loading chapter content...
            </p>
          )}

          {!loadingContent && chapterContent && (
            <article
              className="reader-content"
              dangerouslySetInnerHTML={{
                __html: chapterContent,
              }}
            />
          )}

          {!loadingContent && !chapterContent && !error && (
            <p>Chapter content is unavailable.</p>
          )}

          {/* CHAPTER NAVIGATION */}
          <div className="reader-navigation">
            <button
              onClick={() => navigateChapter(-1)}
              disabled={
                currentChapterIndex <= 0 || loadingContent
              }
            >
              ← Previous Chapter
            </button>

            <button
              onClick={() => navigateChapter(1)}
              disabled={
                currentChapterIndex < 0 ||
                currentChapterIndex >= chapters.length - 1 ||
                loadingContent
              }
            >
              Next Chapter →
            </button>
          </div>

          <p className="reader-copyright">
            Please observe the copyright information supplied by
            the Bible translation provider.
          </p>

        </section>
      )}

      {/* BOOKMARKS */}
      <section className="bible-bookmarks">
        <h2>My Bookmarks</h2>

        {bookmarks.length === 0 ? (
          <p>You haven't bookmarked any chapters yet.</p>
        ) : (
          <div className="bookmark-list">
            {bookmarks.map((bookmark) => (
              <article
                className="bookmark-card"
                key={bookmark.id}
              >
                <div>
                  <h3>
                    {bookmark.bookName} {bookmark.chapterNumber}
                  </h3>

                  <p>{bookmark.bibleAbbreviation}</p>
                </div>

                <button
                  onClick={() => openSavedChapter(bookmark)}
                  disabled={loadingContent}
                >
                  Open Chapter
                </button>

                <button
                  className="remove-bookmark"
                  onClick={() =>
                    setBookmarks((previous) =>
                      previous.filter(
                        (item) => item.id !== bookmark.id
                      )
                    )
                  }
                >
                  Remove
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* CONTINUE READING */}
      {lastRead && (
        <section className="last-reading">
          <h2>Continue Reading</h2>

          <p>
            {lastRead.bookName} {lastRead.chapterNumber}
            {" — "}
            {lastRead.bibleAbbreviation}
          </p>

          <button
            onClick={() => openSavedChapter(lastRead)}
            disabled={loadingContent}
          >
            Continue Reading
          </button>
        </section>
      )}

    </main>
  );
}

export default BibleTranslations;

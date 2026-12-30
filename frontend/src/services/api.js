const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// Reusable function for handling API requests
async function apiRequest(endpoint) {

    const response = await fetch(`${API_BASE_URL}${endpoint}`);

    if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
    }

    return await response.json();
}

// Check backend health
export async function checkBackendHealth() {

    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
        throw new Error("Backend request failed");
    }

    return await response.text();
}

// Retrieve available Bible translations
export async function getBibleTranslations(language = "eng") {

    return apiRequest(
        `/bible/translations?language=${language}`
    );
}

// Retrieve Bible books
export async function getBibleBooks(bibleId) {

    return apiRequest(
        `/bible/${bibleId}/books`
    );
}

// Retrieve chapters belonging to a book
export async function getBibleChapters(bibleId, bookId) {

    return apiRequest(
        `/bible/${bibleId}/books/${bookId}/chapters`
    );
}

// Retrieve a chapter's content
export async function getBibleChapter(bibleId, chapterId) {

    return apiRequest(
        `/bible/${bibleId}/chapters/${chapterId}`
    );
}
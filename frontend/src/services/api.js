const API_BASE_URL = "https://h2m-lifeos-api.onrender.com/api";

export async function checkBackendHealth() {
    const response = await fetch(`${API_BASE_URL}/health`);

    if (!response.ok) {
        throw new Error("Backend request failed");
    }

    return await response.text();
}
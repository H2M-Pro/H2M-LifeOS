package com.h2m.lifeos_api.service;

// import com.fasterxml.jackson.databind.JsonNode;
import tools.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class ApiBibleService {

    private final RestClient restClient;

    public ApiBibleService(
            @Value("${api.bible.base-url}") String baseUrl,
            @Value("${api.bible.api-key}") String apiKey) {

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader("api-key", apiKey)
                .build();
    }

    // Retrieve available Bible translations
    public JsonNode getBibles(String language) {

        return restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/v1/bibles")
                        .queryParam("language", language)
                        .build())
                .retrieve()
                .body(JsonNode.class);
    }

    // Retrieve books belonging to a Bible
    public JsonNode getBooks(String bibleId) {

        return restClient.get()
                .uri("/v1/bibles/{bibleId}/books", bibleId)
                .retrieve()
                .body(JsonNode.class);
    }

    // Retrieve chapters belonging to a book
    public JsonNode getChapters(String bibleId, String bookId) {

        return restClient.get()
                .uri("/v1/bibles/{bibleId}/books/{bookId}/chapters",
                        bibleId, bookId)
                .retrieve()
                .body(JsonNode.class);
    }

    // Retrieve a chapter's HTML content
    public JsonNode getChapter(String bibleId, String chapterId) {

        return restClient.get()
                .uri(uriBuilder -> uriBuilder
                        .path("/v1/bibles/{bibleId}/chapters/{chapterId}")
                        .queryParam("content-type", "html")
                        .build(bibleId, chapterId))
                .retrieve()
                .body(JsonNode.class);
    }
}
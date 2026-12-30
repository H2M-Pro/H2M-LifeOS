
package com.h2m.lifeos_api.controller;

import com.h2m.lifeos_api.service.ApiBibleService;

import tools.jackson.databind.JsonNode;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@CrossOrigin(origins = {
        "http://localhost:5173",
        "https://h2m-lifeos.vercel.app"
})
@RestController
@RequestMapping("/api/bible")
public class BibleController {

    private final ApiBibleService apiBibleService;

    public BibleController(ApiBibleService apiBibleService) {
        this.apiBibleService = apiBibleService;
    }

    // GET /api/bible/translations?language=eng
    @GetMapping("/translations")
    public JsonNode getTranslations(
            @RequestParam(defaultValue = "eng") String language) {

        return apiBibleService.getBibles(language);
    }

    // GET /api/bible/{bibleId}/books
    @GetMapping("/{bibleId}/books")
    public JsonNode getBooks(
            @PathVariable String bibleId) {

        return apiBibleService.getBooks(bibleId);
    }

    // GET /api/bible/{bibleId}/books/{bookId}/chapters
    @GetMapping("/{bibleId}/books/{bookId}/chapters")
    public JsonNode getChapters(
            @PathVariable String bibleId,
            @PathVariable String bookId) {

        return apiBibleService.getChapters(bibleId, bookId);
    }

    // GET /api/bible/{bibleId}/chapters/{chapterId}
    @GetMapping("/{bibleId}/chapters/{chapterId}")
    public JsonNode getChapter(
            @PathVariable String bibleId,
            @PathVariable String chapterId) {

        return apiBibleService.getChapter(bibleId, chapterId);
    }
}

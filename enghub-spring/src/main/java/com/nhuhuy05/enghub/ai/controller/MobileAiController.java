package com.nhuhuy05.enghub.ai.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.nhuhuy05.enghub.ai.dto.mobile.*;
import com.nhuhuy05.enghub.ai.service.MobileAiService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/mobile/ai")
@RequiredArgsConstructor
public class MobileAiController {

    private final MobileAiService mobileAiService;

    @PostMapping("/vocabulary/scan")
    public ResponseEntity<JsonNode> scanVocabulary(@RequestBody MobileAiScanRequest request) {
        return ResponseEntity.ok(mobileAiService.scanImageForVocabulary(request));
    }

    @PostMapping("/vocabulary/context")
    public ResponseEntity<JsonNode> generateContexts(@RequestBody MobileAiContextRequest request) {
        return ResponseEntity.ok(mobileAiService.generateContexts(request));
    }

    @PostMapping("/listening/analyze")
    public ResponseEntity<JsonNode> analyzeListening(@RequestBody MobileAiListenRequest request) {
        return ResponseEntity.ok(mobileAiService.analyzeListening(request));
    }

    @PostMapping("/reading/analyze")
    public ResponseEntity<JsonNode> analyzeReading(@RequestBody MobileAiReadAnalyzeRequest request) {
        return ResponseEntity.ok(mobileAiService.analyzeReading(request));
    }

    @PostMapping("/reading/explain")
    public ResponseEntity<JsonNode> explainReadingWord(@RequestBody MobileAiReadExplainRequest request) {
        return ResponseEntity.ok(mobileAiService.explainReadingWord(request));
    }

    @PostMapping("/writing/evaluate")
    public ResponseEntity<JsonNode> evaluateWriting(@RequestBody java.util.Map<String, Object> payload) {
        return ResponseEntity.ok(mobileAiService.evaluateWriting(payload));
    }

    @PostMapping("/writing/evaluate-translation-vi-en")
    public ResponseEntity<JsonNode> evaluateTranslationViToEn(@RequestBody java.util.Map<String, String> payload) {
        return ResponseEntity.ok(mobileAiService.evaluateTranslationViToEn(payload));
    }

    @PostMapping("/writing/evaluate-translation-en-vi")
    public ResponseEntity<JsonNode> evaluateTranslationEnToVi(@RequestBody java.util.Map<String, String> payload) {
        return ResponseEntity.ok(mobileAiService.evaluateTranslationEnToVi(payload));
    }

    @PostMapping("/writing/generate-topic")
    public ResponseEntity<JsonNode> generateTopic(@RequestBody java.util.Map<String, String> payload) {
        return ResponseEntity.ok(mobileAiService.generateTopic(payload));
    }

    @PostMapping("/writing/generate-topics")
    public ResponseEntity<JsonNode> generateTopics(@RequestBody(required = false) java.util.Map<String, Object> payload) {
        return ResponseEntity.ok(mobileAiService.generateTopics(payload != null ? payload : java.util.Map.of()));
    }

    @PostMapping("/writing/generate-translation-sentences")
    public ResponseEntity<JsonNode> generateTranslationSentences(@RequestBody(required = false) java.util.Map<String, Object> payload) {
        return ResponseEntity.ok(mobileAiService.generateTranslationSentences(payload != null ? payload : java.util.Map.of()));
    }
}

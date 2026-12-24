package com.nhuhuy05.enghub.ai.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.nhuhuy05.enghub.ai.dto.mobile.*;
import com.nhuhuy05.enghub.common.exception.AppException;
import com.nhuhuy05.enghub.common.exception.ErrorCode;
import com.nhuhuy05.enghub.config.GeminiProperties;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class MobileAiService {

    private final GeminiProperties properties;
    private final RestClient.Builder restClientBuilder;
    private final ObjectMapper objectMapper;
    private static final String BASE_URL = "https://generativelanguage.googleapis.com";
    
    // Scan Image
    public JsonNode scanImageForVocabulary(MobileAiScanRequest request) {
        String prompt = "Hãy đóng vai một chuyên gia ngôn ngữ. Trích xuất tất cả các từ vựng tiếng Anh có thể đọc được trong bức ảnh này. Loại bỏ các từ quá phổ biến (như the, a, is). Trả về một danh sách JSON. Mỗi từ vựng cần có định dạng sau: {\"word\": \"từ tiếng Anh\", \"meaning_vi\": \"nghĩa tiếng Việt\", \"pronunciation\": \"phiên âm quốc tế\", \"context\": \"giải thích khi nào nên sử dụng từ vựng này (ngữ cảnh giao tiếp)\", \"example_sentence_en\": \"một câu ví dụ tiếng Anh\", \"example_sentence_vi\": \"nghĩa tiếng Việt của câu ví dụ\"}. Không bao gồm bất kỳ văn bản nào khác ngoài JSON array.";
        
        List<Map<String, Object>> parts = new ArrayList<>();
        parts.add(Map.of("text", prompt));
        parts.add(Map.of("inlineData", Map.of(
                "mimeType", "image/jpeg",
                "data", request.getImage()
        )));
        
        return callGemini(parts, 0.4, "gemini-1.5-flash", null);
    }

    // Context
    public JsonNode generateContexts(MobileAiContextRequest request) {
        String prompt = "Bạn là giáo viên tiếng Anh.\n\nHãy tạo CHÍNH XÁC 4 câu ví dụ KHÁC NHAU hoàn toàn.\n\nTừ:\n" + request.getWord() + "\n\nNghĩa:\n" + request.getMeaningVi() + "\n\nYêu cầu:\n- conversation\n- work\n- study\n- daily\n\nMỗi câu:\n- tự nhiên\n- dài 10-20 từ\n- không lặp cấu trúc\n- không lặp ý tưởng\n- wordHighlight phải đúng từ \"" + request.getWord() + "\"\n\nChỉ trả JSON.\n[\n{\n\"type\":\"conversation\",\n\"en\":\"\",\n\"vi\":\"\",\n\"explanation\":\"\",\n\"wordHighlight\":\"\"\n}\n]";
        
        List<Map<String, Object>> parts = List.of(Map.of("text", prompt));
        return callGemini(parts, 1.2, "gemini-1.5-flash", null);
    }
    
    // Listening
    public JsonNode analyzeListening(MobileAiListenRequest request) {
        String prompt = "Mã yêu cầu: " + System.currentTimeMillis() + "\n\nHãy phân tích CHÍNH XÁC câu tiếng Anh sau (được dùng trong phần thi Listening TOEIC):\n\nSentence:\n\"" + request.getSentence() + "\"\n\nYÊU CẦU:\n1. translation: Dịch sát nghĩa.\n2. meaning: Giải thích ngữ cảnh giao tiếp (câu này thường dùng khi nào).\n3. grammar: Phân tích đúng ngữ pháp xuất hiện trong câu (Ví dụ: Present Continuous, Passive Voice...).\n4. reasoning: Phân tích vì sao người ta dùng cách diễn đạt hoặc từ vựng này trong môi trường công sở TOEIC.\n5. keyWords: Lấy tối đa 3 từ quan trọng nhất từ chính câu này, kèm nghĩa tiếng Việt theo ngữ cảnh.\n6. collocations: Lấy các cụm từ (collocations) xuất hiện trong chính câu này. Nếu không có trả về mảng rỗng.\n7. synonyms: Cho 2-3 từ đồng nghĩa với các keyWords ở trên.\n8. antonyms: Cho 2-3 từ trái nghĩa (nếu có).\n9. examples: Đưa ra đúng 2 câu tiếng Anh làm ví dụ tương tự ngữ cảnh này.\n\nKhông dùng dữ liệu mẫu. Tự phân tích chính xác câu trên.\n";
        
        String systemInstruction = "Bạn là một giáo viên chuyên luyện thi TOEIC Listening.\nChỉ trả về định dạng JSON, không có text hay markdown.\n\nĐịnh dạng bắt buộc:\n{\n  \"translation\": \"Bản dịch tiếng Việt\",\n  \"meaning\": \"Ngữ cảnh & Ý nghĩa\",\n  \"grammar\": \"Ngữ pháp áp dụng\",\n  \"reasoning\": \"Lý giải cách dùng từ/câu\",\n  \"keyWords\": [\n    { \"word\": \"từ tiếng Anh\", \"meaning\": \"nghĩa\" }\n  ],\n  \"collocations\": [\"cụm từ 1\", \"cụm từ 2\"],\n  \"synonyms\": [\"đồng nghĩa 1\", \"đồng nghĩa 2\"],\n  \"antonyms\": [\"trái nghĩa 1\", \"trái nghĩa 2\"],\n  \"examples\": [\"Ví dụ 1\", \"Ví dụ 2\"]\n}\n";
        
        List<Map<String, Object>> parts = List.of(Map.of("text", prompt));
        return callGemini(parts, 0.55, "gemini-1.5-flash", systemInstruction);
    }
    
    // Reading Analyze
    public JsonNode analyzeReading(MobileAiReadAnalyzeRequest request) {
        String prompt = "Hãy phân tích CHÍNH XÁC câu tiếng Anh sau.\n\nSentence:\n\"" + request.getSentence() + "\"\n\nYêu cầu:\n- Dịch sát nghĩa.\n- Chỉ phân tích đúng ngữ pháp xuất hiện trong câu.\n- Không được tự bịa ngữ pháp khác.\n- Collocations phải lấy từ chính câu.\n- Important vocabulary phải lấy từ câu.\n- Paraphrase phải viết lại chính câu.\n- TOEIC clue phải dựa trên nội dung câu.\n\nNếu câu ở thì hiện tại tiếp diễn thì phải ghi Present Continuous.\nNếu câu ở bị động thì ghi Passive Voice.\nKhông được dùng dữ liệu mẫu.";
        
        String systemInstruction = "Bạn là một chuyên gia luyện thi TOEIC. Trả về đúng định dạng JSON sau, không có markdown hay text nào khác:\n{\n  \"translation\": \"Bản dịch tiếng Việt sát nghĩa\",\n  \"grammar\": \"Giải thích ngữ pháp (Tiếng Việt)\",\n  \"toeicClue\": \"Giải thích vì sao câu này quan trọng trong TOEIC Part 7, manh mối là gì\",\n  \"importantVocab\": [{\"word\": \"từ tiếng Anh\", \"meaning\": \"nghĩa tiếng Việt\"}],\n  \"collocations\": [\"cụm từ 1\", \"cụm từ 2\"],\n  \"paraphrases\": [\"câu diễn đạt khác 1\", \"câu diễn đạt khác 2\"]\n}";
        
        List<Map<String, Object>> parts = List.of(Map.of("text", prompt));
        return callGemini(parts, 0.5, "gemini-1.5-flash", systemInstruction);
    }
    
    // Reading Explain
    public JsonNode explainReadingWord(MobileAiReadExplainRequest request) {
        String prompt = "Từ/cụm từ: \"" + request.getWord() + "\". Ngữ cảnh câu: \"" + (request.getSentenceContext() != null ? request.getSentenceContext() : "") + "\"";
        
        String systemInstruction = "Bạn là từ điển tiếng Anh thông minh. Dựa vào ngữ cảnh để giải thích từ/cụm từ. Trả về đúng định dạng JSON sau:\n{\n  \"word\": \"" + request.getWord() + "\",\n  \"pronunciation\": \"Phiên âm quốc tế IPA\",\n  \"partOfSpeech\": \"Loại từ (noun, verb, phrase...)\",\n  \"meaning\": \"Nghĩa tiếng Việt trong ngữ cảnh câu này\",\n  \"sentenceTranslation\": \"Dịch cả câu ngữ cảnh sang tiếng Việt\",\n  \"example\": \"Cho 1 ví dụ tiếng Anh ngắn khác\",\n  \"collocations\": [\"collocation 1\", \"collocation 2\"],\n  \"synonyms\": [\"từ đồng nghĩa 1\", \"từ đồng nghĩa 2\"],\n  \"antonyms\": [\"trái nghĩa 1\", \"trái nghĩa 2\"],\n  \"aiUsage\": \"AI phân tích nhanh (1-2 câu tiếng Việt) về cách dùng từ này trong thực tế hoặc TOEIC\"\n}";
        
        List<Map<String, Object>> parts = List.of(Map.of("text", prompt));
        return callGemini(parts, 0.5, "gemini-1.5-flash", systemInstruction);
    }

    // Writing Evaluate
    public JsonNode evaluateWriting(Map<String, Object> payload) {
        Map<String, Object> topic = (Map<String, Object>) payload.get("topic");
        String content = (String) payload.get("content");

        String prompt = "Hãy đóng vai một giáo viên TOEIC chấm điểm bài viết (Writing) của học viên.\n\nĐề bài:\n- Tiêu đề: " + topic.get("title") + "\n- Tình huống: " + topic.get("situation") + "\n- Yêu cầu: " + topic.get("requirement") + "\n- Số từ yêu cầu tối thiểu: " + topic.get("wordCount") + "\n- Độ khó: " + topic.get("difficulty") + "\n\nBài làm của học viên:\n\"" + content + "\"\n\nYêu cầu chấm điểm:\n1. \"scores\": Chấm điểm (thang 1-10) cho taskCompletion (hoàn thành yêu cầu), grammar (ngữ pháp), vocabulary (từ vựng), coherence (sự mạch lạc), naturalness (sự tự nhiên), và overall (điểm tổng).\n2. \"feedback\": Nhận xét (strengths: điểm mạnh, improvements: cần cải thiện, overallComment: tổng quan).\n3. \"errors\": Danh sách lỗi trong bài. \"originalText\" là câu/từ sai. \"errorType\" có thể là (Grammar, Spelling, Vocabulary, Flow). \"explanation\" giải thích lý do sai bằng tiếng Việt. \"correction\" là câu/từ sửa lại.\n4. \"sampleAnswer\": Một bài viết mẫu chuẩn mực (band điểm tối đa) dựa trên đề bài.\n";
        String systemInstruction = "Chỉ trả về JSON định dạng sau (không chứa markdown hay text nào khác):\n{\n  \"scores\": {\n    \"taskCompletion\": number,\n    \"grammar\": number,\n    \"vocabulary\": number,\n    \"coherence\": number,\n    \"naturalness\": number,\n    \"overall\": number\n  },\n  \"feedback\": {\n    \"strengths\": [\"điểm mạnh 1\", \"điểm mạnh 2\"],\n    \"improvements\": [\"cần cải thiện 1\", \"cần cải thiện 2\"],\n    \"overallComment\": \"nhận xét chung\"\n  },\n  \"errors\": [\n    {\n      \"originalText\": \"từ/câu bị sai\",\n      \"errorType\": \"Grammar/Vocabulary/Spelling/Flow\",\n      \"explanation\": \"Giải thích bằng tiếng Việt\",\n      \"correction\": \"câu/từ đã sửa\"\n    }\n  ],\n  \"sampleAnswer\": \"Bài viết mẫu hoàn chỉnh (tiếng Anh)\"\n}";
        
        return callGemini(List.of(Map.of("text", prompt)), 0.4, "gemini-1.5-flash", systemInstruction);
    }

    public JsonNode evaluateTranslationViToEn(Map<String, String> payload) {
        String prompt = "Hãy đóng vai chuyên gia ngôn ngữ đánh giá bài dịch từ Tiếng Việt sang Tiếng Anh.\n\nCâu gốc (Tiếng Việt): \"" + payload.get("sourceText") + "\"\nBản dịch (Tiếng Anh): \"" + payload.get("translatedText") + "\"\n\n1. Chấm điểm thang 1-10 (accuracy, naturalness, grammar, overall).\n2. Viết nhận xét tổng quan bằng tiếng Việt (feedback).\n3. Tìm và chỉ ra lỗi dịch thuật nếu có (errors).\n4. Cung cấp một bản dịch mẫu chuẩn mực (referenceTranslation).\n";
        String systemInstruction = "Chỉ trả về JSON định dạng sau:\n{\n  \"accuracy\": number,\n  \"naturalness\": number,\n  \"grammar\": number,\n  \"overall\": number,\n  \"feedback\": \"nhận xét tổng quan bằng tiếng Việt\",\n  \"errors\": [\n    {\n      \"originalSegment\": \"phần dịch sai (hoặc thiếu)\",\n      \"userTranslation\": \"cụm từ học viên đã dịch\",\n      \"explanation\": \"giải thích tại sao chưa hay/chưa đúng\",\n      \"correction\": \"cách sửa lại\"\n    }\n  ],\n  \"referenceTranslation\": \"bản dịch tiếng Anh chuẩn\"\n}";
        return callGemini(List.of(Map.of("text", prompt)), 0.4, "gemini-1.5-flash", systemInstruction);
    }

    public JsonNode evaluateTranslationEnToVi(Map<String, String> payload) {
        String prompt = "Hãy đóng vai chuyên gia ngôn ngữ đánh giá bài dịch từ Tiếng Anh sang Tiếng Việt.\n\nCâu gốc (Tiếng Anh): \"" + payload.get("sourceText") + "\"\nBản dịch (Tiếng Việt): \"" + payload.get("translatedText") + "\"\n\n1. Chấm điểm thang 1-10 (accuracy, naturalness, grammar, overall).\n2. Viết nhận xét tổng quan bằng tiếng Việt (feedback).\n3. Tìm và chỉ ra lỗi dịch thuật nếu có (errors).\n4. Cung cấp một bản dịch mẫu chuẩn mực (referenceTranslation).\n";
        String systemInstruction = "Chỉ trả về JSON định dạng sau:\n{\n  \"accuracy\": number,\n  \"naturalness\": number,\n  \"grammar\": number,\n  \"overall\": number,\n  \"feedback\": \"nhận xét tổng quan\",\n  \"errors\": [\n    {\n      \"originalSegment\": \"phần tiếng Anh\",\n      \"userTranslation\": \"cụm từ học viên đã dịch\",\n      \"explanation\": \"giải thích tại sao dịch chưa sát nghĩa/chưa hay\",\n      \"correction\": \"cách dịch chuẩn\"\n    }\n  ],\n  \"referenceTranslation\": \"bản dịch tiếng Việt tự nhiên và chuẩn xác\"\n}";
        return callGemini(List.of(Map.of("text", prompt)), 0.4, "gemini-1.5-flash", systemInstruction);
    }

    public JsonNode generateTopic(Map<String, String> payload) {
        String prompt = "Hãy tạo ra một đề bài luyện viết tiếng Anh (Writing Practice) với các thông số sau:\n- Độ khó: " + payload.get("difficulty") + "\n- Chủ đề: " + payload.get("category") + "\n- Loại bài viết: " + payload.get("type") + "\n\nHãy đưa ra: title, situation (tình huống), requirement (yêu cầu chi tiết), wordCount (số từ khuyến nghị), suggestedVocabulary (5-7 từ vựng), suggestedStructures (2-3 cấu trúc câu). Toàn bộ nội dung đề bài (ngoại trừ gợi ý tiếng Anh) nên được trình bày bằng tiếng Việt.\n";
        String systemInstruction = "Chỉ trả về JSON định dạng sau:\n{\n  \"title\": \"Tiêu đề đề bài\",\n  \"situation\": \"Mô tả bối cảnh / tình huống (Tiếng Việt)\",\n  \"requirement\": \"Yêu cầu bài viết cần có những ý gì (Tiếng Việt)\",\n  \"wordCount\": 150,\n  \"difficulty\": \"Easy/Medium/Hard\",\n  \"suggestedVocabulary\": [\"word1\", \"word2\"],\n  \"suggestedStructures\": [\"structure1\", \"structure2\"]\n}";
        return callGemini(List.of(Map.of("text", prompt)), 0.4, "gemini-1.5-flash", systemInstruction);
    }

    public JsonNode generateTopics(Map<String, Object> payload) {
        int count = 3;
        Object countObj = payload.get("count");
        if (countObj instanceof Number number) {
            count = Math.max(1, Math.min(10, number.intValue()));
        }
        String prompt = "Hãy tạo ra CHÍNH XÁC " + count + " đề bài luyện viết tiếng Anh TOEIC/giao tiếp công sở đa dạng (độ khó Easy, Medium, Hard). Mỗi đề có id duy nhất (string), title, situation (tiếng Việt), requirement (tiếng Việt), wordCount (100-200), difficulty (Easy/Medium/Hard), category (Email/Công việc/Ý kiến cá nhân), suggestedVocabulary (4-6 từ/cụm tiếng Anh), suggestedStructures (2-3 cấu trúc tiếng Anh).";
        String systemInstruction = "Chỉ trả về JSON array (không có markdown hay text khác):\n[\n  {\n    \"id\": \"topic_1\",\n    \"title\": \"...\",\n    \"situation\": \"...\",\n    \"requirement\": \"...\",\n    \"wordCount\": 150,\n    \"difficulty\": \"Medium\",\n    \"category\": \"Email\",\n    \"suggestedVocabulary\": [\"...\"],\n    \"suggestedStructures\": [\"...\"]\n  }\n]";
        return callGemini(List.of(Map.of("text", prompt)), 0.7, "gemini-1.5-flash", systemInstruction);
    }

    public JsonNode generateTranslationSentences(Map<String, Object> payload) {
        String lang = String.valueOf(payload.getOrDefault("lang", "en")).toLowerCase().equals("vi") ? "vi" : "en";
        int count = 5;
        Object countObj = payload.get("count");
        if (countObj instanceof Number number) {
            count = Math.max(1, Math.min(10, number.intValue()));
        }
        String langLabel = lang.equals("vi") ? "Tiếng Việt (để học viên dịch sang Tiếng Anh)" : "Tiếng Anh (để học viên dịch sang Tiếng Việt)";
        String prompt = "Hãy tạo CHÍNH XÁC " + count + " câu luyện dịch thực tế phong cách công sở/TOEIC bằng " + langLabel + ", đa dạng độ khó Easy, Medium, Hard.";
        String systemInstruction = "Chỉ trả về JSON array (không có markdown hay text khác):\n[\n  {\n    \"id\": \"tr_1\",\n    \"text\": \"...\",\n    \"language\": \"" + lang + "\",\n    \"difficulty\": \"Easy\"\n  }\n]";
        return callGemini(List.of(Map.of("text", prompt)), 0.7, "gemini-1.5-flash", systemInstruction);
    }
    
    private JsonNode callGemini(List<Map<String, Object>> parts, double temperature, String model, String systemInstruction) {
        String apiKey = properties.getApiKey();
        if (apiKey == null || apiKey.isBlank() || apiKey.equals("your_api_key_here")) {
            throw new AppException(ErrorCode.GEMINI_API_KEY_MISSING);
        }
        
        String url = BASE_URL + "/v1beta/models/" + properties.getModel() + ":generateContent?key=" + apiKey;
        
        Map<String, Object> request = new LinkedHashMap<>();
        request.put("contents", List.of(Map.of("role", "user", "parts", parts)));
        
        if (systemInstruction != null) {
            request.put("systemInstruction", Map.of("parts", List.of(Map.of("text", systemInstruction))));
        }
        
        request.put("generationConfig", Map.of(
                "temperature", temperature,
                "responseMimeType", "application/json"
        ));
        
        try {
            String response = restClientBuilder.build()
                    .post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(request)
                    .retrieve()
                    .body(String.class);
                    
            JsonNode root = objectMapper.readTree(response);
            JsonNode partsNode = root.path("candidates").path(0).path("content").path("parts");
            if (!partsNode.isArray() || partsNode.isEmpty()) {
                throw new AppException(ErrorCode.GEMINI_INVALID_RESPONSE);
            }
            String text = partsNode.get(0).path("text").asText();
            
            // Clean markdown if needed
            text = text.replaceAll("(?i)```json", "").replaceAll("```", "").trim();
            
            return objectMapper.readTree(text);
        } catch (AppException e) {
            throw e;
        } catch (Exception e) {
            log.error("Error calling Gemini API for Mobile AI: ", e);
            throw new AppException(ErrorCode.GEMINI_GENERATION_FAILED);
        }
    }
}

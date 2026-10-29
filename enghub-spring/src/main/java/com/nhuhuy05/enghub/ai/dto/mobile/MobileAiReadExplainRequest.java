package com.nhuhuy05.enghub.ai.dto.mobile;

import lombok.Data;

@Data
public class MobileAiReadExplainRequest {
    private String word;
    private String sentenceContext;
}

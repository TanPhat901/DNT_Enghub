package com.nhuhuy05.enghub.test.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.nhuhuy05.enghub.common.enums.AttemptMode;
import com.nhuhuy05.enghub.common.enums.AttemptStatus;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.time.LocalDateTime;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AttemptResponse {
    Long id;
    Long testId;
    AttemptMode mode;
    AttemptStatus status;
    Integer correctCount;
    Integer listeningCorrect;
    Integer readingCorrect;
    Integer answeredCount;
    Integer totalQuestions;
    Integer totalScore;
    Integer readingScore;
    Integer listeningScore;
    Integer durationSeconds;
    LocalDateTime startedAt;
    LocalDateTime submittedAt;
    LocalDateTime expiresAt;
    Long remainingSeconds;

    @JsonProperty("part_numbers")
    List<Integer> partNumbers;
}

package com.onlineexam.submission.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class AnswerResponse {
    private Long questionId;
    private String selectedAnswer;
}

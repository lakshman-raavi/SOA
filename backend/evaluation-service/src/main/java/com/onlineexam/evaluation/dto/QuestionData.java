package com.onlineexam.evaluation.dto;

import lombok.Data;

@Data
public class QuestionData {
    private Long questionId;
    private String correctAnswer;
    private Integer marks;
}

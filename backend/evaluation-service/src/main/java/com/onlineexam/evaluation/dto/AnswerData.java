package com.onlineexam.evaluation.dto;

import lombok.Data;

@Data
public class AnswerData {
    private Long questionId;
    private String selectedAnswer;
}

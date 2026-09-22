package com.onlineexam.evaluation.dto;

import lombok.Data;
import java.util.List;

@Data
public class ExamData {
    private Long examId;
    private Long createdBy;
    private Integer totalMarks;
    private List<QuestionData> questions;
}

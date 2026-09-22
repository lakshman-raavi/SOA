package com.onlineexam.evaluation.dto;

import lombok.Data;
import java.util.List;

@Data
public class SubmissionData {
    private Long submissionId;
    private Long studentId;
    private Long examId;
    private String status;
    private List<AnswerData> answers;
}

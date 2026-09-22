package com.onlineexam.submission.client;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class EvaluationRequest {
    private Long submissionId;
    private Long examId;
    private Long studentId;
}

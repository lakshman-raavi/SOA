package com.onlineexam.submission.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class SubmitExamResponse {
    private Long submissionId;
    private String status;
    private LocalDateTime submittedAt;
    private String message;
}

package com.onlineexam.submission.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@Schema(description = "Submission details with answers")
public class SubmissionResponse {
    private Long submissionId;
    private Long examId;
    private LocalDateTime startedAt;
    @Schema(description = "Backend-authoritative deadline")
    private LocalDateTime expiresAt;
    private LocalDateTime submittedAt;
    @Schema(description = "Submission status: IN_PROGRESS, SUBMITTED, or EXPIRED")
    private String status;
    private List<AnswerResponse> answers;
}

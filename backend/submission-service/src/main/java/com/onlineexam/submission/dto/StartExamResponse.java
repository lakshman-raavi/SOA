package com.onlineexam.submission.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
@Schema(description = "Response returned when student starts an exam")
public class StartExamResponse {
    private Long submissionId;
    private Long examId;
    private LocalDateTime startedAt;
    @Schema(description = "Backend-authoritative submission deadline. Frontend uses this for countdown display but cannot extend it.", example = "2026-10-10T12:00:00")
    private LocalDateTime expiresAt;
    @Schema(description = "Submission status", example = "IN_PROGRESS")
    private String status;
}

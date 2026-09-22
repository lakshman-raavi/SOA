package com.onlineexam.evaluation.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@Schema(description = "Evaluation result")
public class EvaluationResponse {
    private Long evaluationId;
    private Long submissionId;
    private Long studentId;
    private Long examId;
    @Schema(description = "Marks scored", example = "7.00")
    private BigDecimal score;
    @Schema(description = "Total marks for the exam", example = "10.00")
    private BigDecimal totalMarks;
    @Schema(description = "Percentage score", example = "70.00")
    private BigDecimal percentage;
    @Schema(description = "PASS or FAIL", example = "PASS")
    private String resultStatus;
    @Schema(description = "PENDING, EVALUATED, or FAILED", example = "EVALUATED")
    private String evaluationStatus;
    private LocalDateTime evaluatedAt;
}

package com.onlineexam.evaluation.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
@Schema(description = "Evaluation request. Only submissionId is required - score and answers are fetched server-side.")
public class EvaluationRequest {
    @NotNull(message = "Submission ID is required")
    @Schema(description = "ID of the finalized submission to evaluate", example = "101")
    private Long submissionId;
}

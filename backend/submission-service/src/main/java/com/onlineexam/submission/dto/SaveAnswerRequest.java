package com.onlineexam.submission.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
@Schema(description = "Request to save or update an answer")
public class SaveAnswerRequest {
    @NotNull(message = "Question ID is required")
    @Schema(description = "Question ID", example = "1")
    private Long questionId;
    @NotBlank(message = "Selected answer is required")
    @Pattern(regexp = "^[A-D]$", message = "Selected answer must be A, B, C, or D")
    @Schema(description = "Selected answer option (A, B, C, or D)", example = "B")
    private String selectedAnswer;
}

package com.onlineexam.exam.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;
@Data
public class ExamRequest {
    @NotBlank(message = "Title is required")
    @Schema(description = "Exam title", example = "Midterm Exam")
    private String title;
    @Schema(description = "Exam description", example = "Covers chapters 1-5")
    private String description;
    @NotNull(message = "Duration is required")
    @Min(value = 1, message = "Duration must be greater than 0")
    @Schema(description = "Exam duration in minutes", example = "60")
    private Integer duration;
    @NotNull(message = "Total marks is required")
    @Min(value = 1, message = "Total marks must be greater than 0")
    @Schema(description = "Total marks for the exam", example = "100")
    private Integer totalMarks;
    @NotNull(message = "Start time is required")
    @Schema(description = "Exam start time", example = "2023-12-01T10:00:00")
    private LocalDateTime startTime;
    @NotNull(message = "End time is required")
    @Schema(description = "Exam end time", example = "2023-12-01T11:00:00")
    private LocalDateTime endTime;
}

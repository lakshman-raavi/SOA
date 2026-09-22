package com.onlineexam.submission.controller;

import com.onlineexam.submission.dto.AnswerResponse;
import com.onlineexam.submission.dto.SaveAnswerRequest;
import com.onlineexam.submission.dto.StartExamResponse;
import com.onlineexam.submission.dto.SubmissionResponse;
import com.onlineexam.submission.dto.SubmitExamResponse;
import com.onlineexam.submission.service.SubmissionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/submissions")
@RequiredArgsConstructor
@Tag(name = "Submissions", description = "Exam submission lifecycle APIs. STUDENT role only. Student identity is derived from JWT.")
public class SubmissionController {

    private final SubmissionService submissionService;

    @PostMapping("/start/{examId}")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Start exam attempt", description = "Starts a new exam attempt for the authenticated student. The backend calculates the authoritative deadline using min(startedAt + duration, exam.endTime). One attempt per student per exam.")
    @ApiResponse(responseCode = "201", description = "Exam started")
    public ResponseEntity<StartExamResponse> startExam(@PathVariable Long examId) {
        return ResponseEntity.status(HttpStatus.CREATED).body(submissionService.startExam(examId));
    }

    @PostMapping("/{submissionId}/answers")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Save or update answer", description = "Saves or updates an answer for a specific question. If answer already exists for the question, it is updated. Must be within deadline.")
    @ApiResponse(responseCode = "200", description = "Answer saved successfully")
    public ResponseEntity<AnswerResponse> saveAnswer(
            @PathVariable Long submissionId, 
            @Valid @RequestBody SaveAnswerRequest request) {
        return ResponseEntity.ok(submissionService.saveAnswer(submissionId, request));
    }

    @PostMapping("/{submissionId}/submit")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Submit exam", description = "Finalizes the exam submission. Status changes to SUBMITTED. Triggers evaluation.")
    @ApiResponse(responseCode = "200", description = "Exam submitted")
    public ResponseEntity<SubmitExamResponse> submitExam(@PathVariable Long submissionId) {
        return ResponseEntity.ok(submissionService.submitExam(submissionId));
    }

    @GetMapping("/{submissionId}")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get submission details", description = "Returns submission details with all saved answers. Student can only access their own submission.")
    @ApiResponse(responseCode = "200", description = "Submission details retrieved")
    public ResponseEntity<SubmissionResponse> getSubmissionDetails(@PathVariable Long submissionId) {
        return ResponseEntity.ok(submissionService.getSubmissionDetails(submissionId));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get my submissions", description = "Returns all submissions for the authenticated student.")
    @ApiResponse(responseCode = "200", description = "List of submissions")
    public ResponseEntity<List<SubmissionResponse>> getMySubmissions() {
        return ResponseEntity.ok(submissionService.getMySubmissions());
    }

    @GetMapping("/internal/{submissionId}/evaluation-data")
    @Operation(summary = "Get internal evaluation data", description = "Internal endpoint for evaluation service")
    public ResponseEntity<java.util.Map<String, Object>> getInternalEvaluationData(@PathVariable Long submissionId) {
        return ResponseEntity.ok(submissionService.getInternalEvaluationData(submissionId));
    }
}

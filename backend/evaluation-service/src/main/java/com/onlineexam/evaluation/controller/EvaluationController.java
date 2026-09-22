package com.onlineexam.evaluation.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.onlineexam.evaluation.dto.EvaluationRequest;
import com.onlineexam.evaluation.dto.EvaluationResponse;
import com.onlineexam.evaluation.service.EvaluationService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/evaluations")
@RequiredArgsConstructor
@Tag(name = "Evaluations", description = "Exam evaluation and result APIs")
public class EvaluationController {

    private final EvaluationService evaluationService;

    @PostMapping("/evaluate")
    @Operation(summary = "Trigger evaluation", description = "Internal/service-to-service endpoint. Evaluates a finalized submission (SUBMITTED or EXPIRED). Score is calculated server-side from trusted data.")
    public ResponseEntity<Void> triggerEvaluation(@Valid @RequestBody EvaluationRequest request) {
        evaluationService.evaluateSubmission(request);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{submissionId}")
    @PreAuthorize("hasAnyRole('STUDENT', 'FACULTY', 'ADMIN')")
    @Operation(summary = "Get evaluation result", description = "Returns evaluation result by submission ID. Students can only view their own results. Faculty can view results for exams they own. Admin can view all.")
    public ResponseEntity<EvaluationResponse> getEvaluation(@PathVariable Long submissionId) {
        return ResponseEntity.ok(evaluationService.getEvaluation(submissionId));
    }

    @GetMapping("/my")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get my results", description = "Returns all evaluation results for the authenticated student. STUDENT role only.")
    public ResponseEntity<List<EvaluationResponse>> getMyEvaluations() {
        return ResponseEntity.ok(evaluationService.getMyEvaluations());
    }

    @GetMapping("/exam/{examId}")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get results by exam", description = "Returns all evaluation results for a given exam. Faculty must own the exam. Admin can view all.")
    public ResponseEntity<List<EvaluationResponse>> getEvaluationsByExam(@PathVariable Long examId) {
        return ResponseEntity.ok(evaluationService.getEvaluationsByExam(examId));
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get all evaluations", description = "Returns all evaluation results. Restricted to ADMIN.")
    public ResponseEntity<List<EvaluationResponse>> getAllEvaluations() {
        return ResponseEntity.ok(evaluationService.getAllEvaluations());
    }
}

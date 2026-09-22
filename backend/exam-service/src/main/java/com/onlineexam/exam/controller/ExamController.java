package com.onlineexam.exam.controller;
import com.onlineexam.exam.dto.ExamAvailabilityResponse;
import com.onlineexam.exam.dto.ExamRequest;
import com.onlineexam.exam.dto.ExamResponse;
import com.onlineexam.exam.service.ExamService;
import com.onlineexam.exam.service.RegistrationService;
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
@RequestMapping("/api/exams")
@RequiredArgsConstructor
@Tag(name = "Exams", description = "Exam management APIs. Faculty can manage only exams they own.")
public class ExamController {
    private final ExamService examService;
    private final RegistrationService registrationService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Create exam", description = "Creates a new exam. Restricted to ADMIN and FACULTY.")
    public ResponseEntity<ExamResponse> createExam(@Valid @RequestBody ExamRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(examService.createExam(request));
    }
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    @Operation(summary = "Get all exams", description = "Returns all exams. Available to ADMIN, FACULTY, and STUDENT.")
    public ResponseEntity<List<ExamResponse>> getAllExams() {
        return ResponseEntity.ok(examService.getAllExams());
    }
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY', 'STUDENT')")
    @Operation(summary = "Get exam by ID", description = "Returns exam details. Available to ADMIN, FACULTY, and STUDENT.")
    public ResponseEntity<ExamResponse> getExamById(@PathVariable Long id) {
        return ResponseEntity.ok(examService.getExamById(id));
    }
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Update exam", description = "Updates an existing exam. Restricted to ADMIN and FACULTY.")
    public ResponseEntity<ExamResponse> updateExam(@PathVariable Long id, @Valid @RequestBody ExamRequest request) {
        return ResponseEntity.ok(examService.updateExam(id, request));
    }
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Delete exam", description = "Deletes an exam. Restricted to ADMIN and FACULTY.")
    public ResponseEntity<Void> deleteExam(@PathVariable Long id) {
        examService.deleteExam(id);
        return ResponseEntity.noContent().build();
    }
    @PutMapping("/{id}/publish")
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Publish exam", description = "Publishes an exam. Restricted to ADMIN and FACULTY.")
    public ResponseEntity<Void> publishExam(@PathVariable Long id) {
        examService.publishExam(id);
        return ResponseEntity.ok().build();
    }
    @GetMapping("/{id}/availability")
    @Operation(summary = "Get exam availability", description = "Checks if an exam is available.")
    public ResponseEntity<ExamAvailabilityResponse> getExamAvailability(@PathVariable Long id) {
        return ResponseEntity.ok(registrationService.getExamAvailability(id));
    }

    @GetMapping("/internal/{id}/evaluation-data")
    @Operation(summary = "Get internal evaluation data", description = "Returns internal exam data for evaluation service.")
    public ResponseEntity<java.util.Map<String, Object>> getInternalEvaluationData(@PathVariable Long id) {
        return ResponseEntity.ok(examService.getInternalEvaluationData(id));
    }
}

package com.onlineexam.exam.controller;
import com.onlineexam.exam.dto.QuestionRequest;
import com.onlineexam.exam.dto.QuestionResponse;
import com.onlineexam.exam.dto.StudentQuestionResponse;
import com.onlineexam.exam.service.QuestionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/exams/{examId}/questions")
@RequiredArgsConstructor
@Tag(name = "Questions", description = "Question management APIs")
public class QuestionController {
    private final QuestionService questionService;
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Add question", description = "Adds a question to an exam. Restricted to ADMIN and FACULTY.")
    public ResponseEntity<QuestionResponse> addQuestion(@PathVariable Long examId, @Valid @RequestBody QuestionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(questionService.addQuestion(examId, request));
    }
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'FACULTY')")
    @Operation(summary = "Get questions for faculty", description = "Returns questions with answers. Restricted to ADMIN and FACULTY.")
    public ResponseEntity<List<QuestionResponse>> getQuestionsForFaculty(@PathVariable Long examId) {
        return ResponseEntity.ok(questionService.getQuestionsByExamIdForFaculty(examId));
    }
    @GetMapping("/student")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get questions for student", description = "Returns questions WITHOUT correct answers for student exam taking. Restricted to STUDENT.")
    public ResponseEntity<List<StudentQuestionResponse>> getQuestionsForStudent(@PathVariable Long examId) {
        return ResponseEntity.ok(questionService.getQuestionsByExamIdForStudent(examId));
    }
}

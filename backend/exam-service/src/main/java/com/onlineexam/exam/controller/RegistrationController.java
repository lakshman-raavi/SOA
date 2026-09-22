package com.onlineexam.exam.controller;
import com.onlineexam.exam.dto.RegistrationResponse;
import com.onlineexam.exam.entity.ExamRegistration;
import com.onlineexam.exam.service.RegistrationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/exams")
@RequiredArgsConstructor
@Tag(name = "Exam Registration", description = "Student exam registration APIs. STUDENT role only.")
public class RegistrationController {
    private final RegistrationService registrationService;
    @PostMapping("/{examId}/register")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Register for exam", description = "Registers student for an exam. Restricted to STUDENT.")
    public ResponseEntity<RegistrationResponse> register(@PathVariable Long examId) {
        return ResponseEntity.ok(registrationService.registerForExam(examId));
    }
    @GetMapping("/registered")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get registered exams", description = "Returns all exams the student is registered for. Restricted to STUDENT.")
    public ResponseEntity<List<RegistrationResponse>> getMyRegistrations() {
        return ResponseEntity.ok(registrationService.getMyRegistrations());
    }
    @GetMapping("/{examId}/registration-status")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Get registration status", description = "Returns student's registration status for an exam. Restricted to STUDENT.")
    public ResponseEntity<RegistrationResponse> getRegistrationStatus(@PathVariable Long examId) {
        return ResponseEntity.ok(registrationService.getRegistrationStatus(examId));
    }
    @DeleteMapping("/{examId}/register")
    @PreAuthorize("hasRole('STUDENT')")
    @Operation(summary = "Unregister from exam", description = "Unregisters student from an exam. Restricted to STUDENT.")
    public ResponseEntity<Void> unregister(@PathVariable Long examId) {
        registrationService.unregister(examId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{examId}/students")
    @PreAuthorize("hasAnyRole('FACULTY', 'ADMIN')")
    @Operation(summary = "Get registered students", description = "Returns all students registered for an exam. Restricted to FACULTY owner and ADMIN.")
    public ResponseEntity<List<RegistrationResponse>> getStudentsByExam(@PathVariable Long examId) {
        return ResponseEntity.ok(registrationService.getStudentsByExam(examId));
    }
}

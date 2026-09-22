package com.onlineexam.exam.service;

import com.onlineexam.exam.dto.ExamAvailabilityResponse;
import com.onlineexam.exam.dto.RegistrationResponse;
import com.onlineexam.exam.entity.Exam;
import com.onlineexam.exam.entity.ExamRegistration;
import com.onlineexam.exam.entity.ExamStatus;
import com.onlineexam.exam.entity.RegistrationStatus;
import com.onlineexam.exam.exception.ExamNotFoundException;
import com.onlineexam.exam.exception.RegistrationException;
import com.onlineexam.exam.repository.ExamRegistrationRepository;
import com.onlineexam.exam.repository.ExamRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class RegistrationService {

    private final ExamRegistrationRepository registrationRepository;
    private final ExamRepository examRepository;

    @Transactional
    public RegistrationResponse registerForExam(Long examId) {
        Long studentId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found"));

        if (exam.getStatus() == ExamStatus.DRAFT) {
            throw new RegistrationException("Cannot register for a DRAFT exam");
        }

        if (LocalDateTime.now().isAfter(exam.getEndTime()) || exam.getStatus() == ExamStatus.CLOSED) {
            throw new RegistrationException("Cannot register for a closed exam");
        }

        if (registrationRepository.existsByExamExamIdAndStudentId(examId, studentId)) {
            throw new RegistrationException("Already registered for this exam");
        }

        ExamRegistration registration = ExamRegistration.builder()
                .exam(exam)
                .studentId(studentId)
                .status(RegistrationStatus.REGISTERED)
                .build();

        registrationRepository.save(registration);
        log.info("Student {} registered for exam {}", studentId, examId);

        return RegistrationResponse.builder()
                .examId(examId)
                .registered(true)
                .status(RegistrationStatus.REGISTERED.name())
                .build();
    }

    public List<RegistrationResponse> getMyRegistrations() {
        Long studentId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return registrationRepository.findByStudentId(studentId).stream()
                .map(reg -> RegistrationResponse.builder()
                        .examId(reg.getExam().getExamId())
                        .studentId(reg.getStudentId())
                        .registered(true)
                        .status(reg.getStatus().name())
                        .build())
                .collect(Collectors.toList());
    }

    public RegistrationResponse getRegistrationStatus(Long examId) {
        Long studentId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        boolean exists = registrationRepository.existsByExamExamIdAndStudentId(examId, studentId);
        return RegistrationResponse.builder()
                .examId(examId)
                .registered(exists)
                .status(exists ? RegistrationStatus.REGISTERED.name() : "NOT_REGISTERED")
                .build();
    }

    public List<RegistrationResponse> getStudentsByExam(Long examId) {
        Long userId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found"));

        if (!isAdmin && !exam.getCreatedBy().equals(userId)) {
            throw new RegistrationException("You are not authorized to view students for this exam");
        }

        return registrationRepository.findByExamExamId(examId).stream()
                .map(reg -> RegistrationResponse.builder()
                        .examId(examId)
                        .studentId(reg.getStudentId())
                        .registered(true)
                        .status(reg.getStatus().name())
                        .build())
                .collect(Collectors.toList());
    }

    @Transactional
    public void unregister(Long examId) {
        Long studentId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        ExamRegistration registration = registrationRepository.findByExamExamIdAndStudentId(examId, studentId)
                .orElseThrow(() -> new RegistrationException("Registration not found"));
        
        if (LocalDateTime.now().isAfter(registration.getExam().getStartTime())) {
            throw new RegistrationException("Cannot unregister after the exam has started");
        }

        registrationRepository.delete(registration);
        log.info("Student {} unregistered from exam {}", studentId, examId);
    }

    public ExamAvailabilityResponse getExamAvailability(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found"));
        
        LocalDateTime now = LocalDateTime.now();
        boolean isAvailable = exam.getStatus() == ExamStatus.OPEN || 
            (exam.getStatus() == ExamStatus.PUBLISHED && !now.isBefore(exam.getStartTime()) && now.isBefore(exam.getEndTime()));

        String currentStatus = isAvailable ? "OPEN" : exam.getStatus().name();
        
        return ExamAvailabilityResponse.builder()
                .examId(examId)
                .status(currentStatus)
                .startTime(exam.getStartTime())
                .endTime(exam.getEndTime())
                .duration(exam.getDuration())
                .available(isAvailable)
                .build();
    }
}

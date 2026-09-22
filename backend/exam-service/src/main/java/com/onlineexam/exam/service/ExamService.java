package com.onlineexam.exam.service;

import com.onlineexam.exam.dto.ExamRequest;
import com.onlineexam.exam.dto.ExamResponse;
import com.onlineexam.exam.entity.Exam;
import com.onlineexam.exam.entity.ExamStatus;
import com.onlineexam.exam.entity.Question;
import com.onlineexam.exam.exception.ExamNotFoundException;
import com.onlineexam.exam.exception.UnauthorizedExamAccessException;
import com.onlineexam.exam.repository.ExamRepository;
import com.onlineexam.exam.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ExamService {

    private final ExamRepository examRepository;
    private final QuestionRepository questionRepository;

    @Transactional
    public ExamResponse createExam(ExamRequest request) {
        if (request.getEndTime().isBefore(request.getStartTime()) || request.getEndTime().isEqual(request.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time");
        }

        Long userId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();

        Exam exam = Exam.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .duration(request.getDuration())
                .totalMarks(request.getTotalMarks())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .status(ExamStatus.DRAFT)
                .createdBy(userId)
                .build();

        exam = examRepository.save(exam);
        log.info("Exam created: {}", exam.getExamId());
        return mapToResponse(exam);
    }

    public List<ExamResponse> getAllExams() {
        return examRepository.findAll().stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    public ExamResponse getExamById(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found with id: " + examId));
        return mapToResponse(exam);
    }

    @Transactional
    public ExamResponse updateExam(Long examId, ExamRequest request) {
        if (request.getEndTime().isBefore(request.getStartTime()) || request.getEndTime().isEqual(request.getStartTime())) {
            throw new IllegalArgumentException("End time must be after start time");
        }

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found with id: " + examId));

        validateOwnership(exam);

        if (exam.getStatus() == ExamStatus.CLOSED || exam.getStatus() == ExamStatus.OPEN) {
            throw new IllegalStateException("Cannot update an open or closed exam");
        }

        exam.setTitle(request.getTitle());
        exam.setDescription(request.getDescription());
        exam.setDuration(request.getDuration());
        exam.setTotalMarks(request.getTotalMarks());
        exam.setStartTime(request.getStartTime());
        exam.setEndTime(request.getEndTime());

        exam = examRepository.save(exam);
        log.info("Exam updated: {}", examId);
        return mapToResponse(exam);
    }

    @Transactional
    public void deleteExam(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found with id: " + examId));
        
        validateOwnership(exam);
        
        // Soft delete or just close
        exam.setStatus(ExamStatus.CLOSED);
        examRepository.save(exam);
        log.info("Exam closed (deleted): {}", examId);
    }

    @Transactional
    public void publishExam(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found with id: " + examId));
        
        validateOwnership(exam);

        List<Question> questions = questionRepository.findByExamExamId(examId);
        if (questions.isEmpty()) {
            throw new IllegalStateException("Cannot publish an exam without questions");
        }
        
        int totalMarks = questions.stream().mapToInt(Question::getMarks).sum();
        if (totalMarks != exam.getTotalMarks()) {
            throw new IllegalStateException("Total marks of questions (" + totalMarks + ") does not match exam total marks (" + exam.getTotalMarks() + ")");
        }

        exam.setStatus(ExamStatus.PUBLISHED);
        examRepository.save(exam);
        log.info("Exam published: {}", examId);
    }

    public void validateOwnership(Exam exam) {
        Long userId = (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        
        if (!isAdmin && !exam.getCreatedBy().equals(userId)) {
            throw new UnauthorizedExamAccessException("You do not have permission to modify this exam");
        }
    }

    public java.util.Map<String, Object> getInternalEvaluationData(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found with id: " + examId));
        
        List<Question> questions = questionRepository.findByExamExamId(examId);

        java.util.Map<String, Object> data = new java.util.HashMap<>();
        data.put("examId", exam.getExamId());
        data.put("createdBy", exam.getCreatedBy());
        data.put("totalMarks", exam.getTotalMarks());
        
        List<java.util.Map<String, Object>> questionList = new java.util.ArrayList<>();
        for (Question q : questions) {
            java.util.Map<String, Object> qData = new java.util.HashMap<>();
            qData.put("questionId", q.getQuestionId());
            qData.put("correctAnswer", q.getCorrectAnswer());
            qData.put("marks", q.getMarks());
            questionList.add(qData);
        }
        data.put("questions", questionList);
        return data;
    }

    private ExamResponse mapToResponse(Exam exam) {
        return ExamResponse.builder()
                .examId(exam.getExamId())
                .title(exam.getTitle())
                .description(exam.getDescription())
                .duration(exam.getDuration())
                .totalMarks(exam.getTotalMarks())
                .startTime(exam.getStartTime())
                .endTime(exam.getEndTime())
                .status(exam.getStatus())
                .createdBy(exam.getCreatedBy())
                .createdAt(exam.getCreatedAt())
                .updatedAt(exam.getUpdatedAt())
                .build();
    }
}

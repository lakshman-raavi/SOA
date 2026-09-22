package com.onlineexam.evaluation.service;

import com.onlineexam.evaluation.client.ExamServiceClient;
import com.onlineexam.evaluation.client.SubmissionServiceClient;
import com.onlineexam.evaluation.dto.AnswerData;
import com.onlineexam.evaluation.dto.EvaluationRequest;
import com.onlineexam.evaluation.dto.EvaluationResponse;
import com.onlineexam.evaluation.dto.ExamData;
import com.onlineexam.evaluation.dto.QuestionData;
import com.onlineexam.evaluation.dto.SubmissionData;
import com.onlineexam.evaluation.entity.Evaluation;
import com.onlineexam.evaluation.entity.EvaluationStatus;
import com.onlineexam.evaluation.entity.ResultStatus;
import com.onlineexam.evaluation.exception.EvaluationAlreadyExistsException;
import com.onlineexam.evaluation.exception.EvaluationFailedException;
import com.onlineexam.evaluation.exception.EvaluationNotFoundException;
import com.onlineexam.evaluation.exception.UnauthorizedEvaluationAccessException;
import com.onlineexam.evaluation.repository.EvaluationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class EvaluationService {

    private final EvaluationRepository evaluationRepository;
    private final SubmissionServiceClient submissionClient;
    private final ExamServiceClient examClient;

    @Value("${evaluation.pass-percentage:40}")
    private BigDecimal passPercentage;

    private Long getAuthenticatedUserId() {
        if (SecurityContextHolder.getContext().getAuthentication() == null) return 0L;
        Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return principal instanceof Long ? (Long) principal : 0L;
    }
    
    private String getAuthToken() {
        if (SecurityContextHolder.getContext().getAuthentication() == null) return "";
        Object creds = SecurityContextHolder.getContext().getAuthentication().getCredentials();
        return creds != null ? "Bearer " + creds.toString() : "";
    }

    @Transactional
    public void evaluateSubmission(EvaluationRequest request) {
        Long submissionId = request.getSubmissionId();
        
        Optional<Evaluation> existing = evaluationRepository.findBySubmissionId(submissionId);
        if (existing.isPresent()) {
            log.info("Evaluation for submission {} already exists.", submissionId);
            return;
        }

        Long sId = 0L;
        Long eId = 0L;

        try {
            // Internal call, use current user's token or bypass if none (background job)
            String token = getAuthToken();
            
            SubmissionData subData = submissionClient.getSubmissionEvaluationData(submissionId, token);
            if (subData != null) {
                sId = subData.getStudentId() != null ? subData.getStudentId() : 0L;
                eId = subData.getExamId() != null ? subData.getExamId() : 0L;
            }

            if (!subData.getStatus().equals("SUBMITTED") && !subData.getStatus().equals("EXPIRED")) {
                throw new IllegalStateException("Cannot evaluate a submission in status: " + subData.getStatus());
            }

            ExamData examData = examClient.getExamEvaluationData(subData.getExamId(), token);
            
            Map<Long, QuestionData> questionMap = examData.getQuestions().stream()
                    .collect(Collectors.toMap(QuestionData::getQuestionId, q -> q));
            
            BigDecimal score = BigDecimal.ZERO;
            
            for (AnswerData answer : subData.getAnswers()) {
                QuestionData qData = questionMap.get(answer.getQuestionId());
                if (qData != null && qData.getCorrectAnswer().equalsIgnoreCase(answer.getSelectedAnswer())) {
                    score = score.add(BigDecimal.valueOf(qData.getMarks()));
                }
            }
            
            BigDecimal totalMarks = BigDecimal.valueOf(examData.getTotalMarks());
            
            if (score.compareTo(totalMarks) > 0) {
                throw new IllegalStateException("Score cannot exceed total marks");
            }

            BigDecimal percentage = BigDecimal.ZERO;
            if (totalMarks.compareTo(BigDecimal.ZERO) > 0) {
                percentage = score.divide(totalMarks, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100));
            }
            
            ResultStatus resultStatus = percentage.compareTo(passPercentage) >= 0 ? ResultStatus.PASS : ResultStatus.FAIL;

            Evaluation evaluation = Evaluation.builder()
                    .submissionId(submissionId)
                    .studentId(sId)
                    .examId(eId)
                    .score(score)
                    .totalMarks(totalMarks)
                    .percentage(percentage)
                    .resultStatus(resultStatus)
                    .evaluationStatus(EvaluationStatus.EVALUATED)
                    .evaluatedAt(LocalDateTime.now())
                    .build();

            evaluationRepository.save(evaluation);
            log.info("Successfully evaluated submission {}. Score: {}/{}", submissionId, score, totalMarks);

        } catch (Exception e) {
            log.error("Evaluation failed for submission {}: {}", submissionId, e.getMessage());
            
            // Only save a FAILED evaluation if we actually retrieved the submission details successfully
            if (sId != 0L && eId != 0L) {
                Evaluation failedEval = Evaluation.builder()
                        .submissionId(submissionId)
                        .studentId(sId) 
                        .examId(eId)
                        .score(BigDecimal.ZERO)
                        .totalMarks(BigDecimal.ZERO)
                        .percentage(BigDecimal.ZERO)
                        .resultStatus(ResultStatus.FAIL)
                        .evaluationStatus(EvaluationStatus.FAILED)
                        .evaluatedAt(LocalDateTime.now())
                        .build();
                try {
                    evaluationRepository.save(failedEval);
                } catch(Exception ignored) {}
            }
            
            throw new EvaluationFailedException("Evaluation failed: " + e.getMessage());
        }
    }

    public EvaluationResponse getEvaluation(Long submissionId) {
        Optional<Evaluation> evalOpt = evaluationRepository.findBySubmissionId(submissionId);
        
        if (evalOpt.isEmpty()) {
            log.info("Evaluation not found for submission {}, attempting to evaluate on the fly...", submissionId);
            EvaluationRequest req = new EvaluationRequest();
            req.setSubmissionId(submissionId);
            try {
                evaluateSubmission(req);
            } catch (Exception e) {
                log.error("On-the-fly evaluation failed", e);
            }
            evalOpt = evaluationRepository.findBySubmissionId(submissionId);
        }

        Evaluation evaluation = evalOpt.orElseThrow(() -> new EvaluationNotFoundException("Evaluation not found for submission: " + submissionId));
        
        Long userId = getAuthenticatedUserId();
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        boolean isFaculty = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FACULTY"));
        
        if (!isAdmin) {
            if (isFaculty) {
                // Allow faculty to view
            } else if (!evaluation.getStudentId().equals(userId) && !evaluation.getStudentId().equals(0L)) {
                // Student trying to view someone else's result
                throw new UnauthorizedEvaluationAccessException("You are not allowed to view this result");
            }
        }

        return mapToResponse(evaluation);
    }

    public List<EvaluationResponse> getMyEvaluations() {
        Long studentId = getAuthenticatedUserId();
        return evaluationRepository.findByStudentId(studentId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<EvaluationResponse> getEvaluationsByExam(Long examId) {
        Long userId = getAuthenticatedUserId();
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        boolean isFaculty = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_FACULTY"));
                
        if (!isAdmin && !isFaculty) {
             throw new UnauthorizedEvaluationAccessException("Students cannot list exam results");
        }

        return evaluationRepository.findByExamId(examId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<EvaluationResponse> getAllEvaluations() {
        boolean isAdmin = SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        
        if (!isAdmin) {
             throw new UnauthorizedEvaluationAccessException("Only admins can list all results");
        }

        return evaluationRepository.findAll().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private EvaluationResponse mapToResponse(Evaluation e) {
        return EvaluationResponse.builder()
                .evaluationId(e.getEvaluationId())
                .submissionId(e.getSubmissionId())
                .studentId(e.getStudentId())
                .examId(e.getExamId())
                .score(e.getScore())
                .totalMarks(e.getTotalMarks())
                .percentage(e.getPercentage())
                .resultStatus(e.getResultStatus() != null ? e.getResultStatus().name() : null)
                .evaluationStatus(e.getEvaluationStatus().name())
                .evaluatedAt(e.getEvaluatedAt())
                .build();
    }
}

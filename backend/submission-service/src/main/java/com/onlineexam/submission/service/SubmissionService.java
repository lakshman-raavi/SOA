package com.onlineexam.submission.service;

import com.onlineexam.submission.client.EvaluationRequest;
import com.onlineexam.submission.client.EvaluationServiceClient;
import com.onlineexam.submission.client.ExamAvailabilityDTO;
import com.onlineexam.submission.client.ExamServiceClient;
import com.onlineexam.submission.client.RegistrationStatusDTO;
import com.onlineexam.submission.dto.AnswerResponse;
import com.onlineexam.submission.dto.SaveAnswerRequest;
import com.onlineexam.submission.dto.StartExamResponse;
import com.onlineexam.submission.dto.SubmissionResponse;
import com.onlineexam.submission.dto.SubmitExamResponse;
import com.onlineexam.submission.entity.Submission;
import com.onlineexam.submission.entity.SubmissionAnswer;
import com.onlineexam.submission.entity.SubmissionStatus;
import com.onlineexam.submission.exception.AlreadySubmittedException;
import com.onlineexam.submission.exception.ExamNotAvailableException;
import com.onlineexam.submission.exception.SubmissionExpiredException;
import com.onlineexam.submission.exception.SubmissionNotFoundException;
import com.onlineexam.submission.exception.UnauthorizedSubmissionAccessException;
import com.onlineexam.submission.repository.SubmissionAnswerRepository;
import com.onlineexam.submission.repository.SubmissionRepository;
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
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final SubmissionAnswerRepository answerRepository;
    private final ExamServiceClient examServiceClient;
    private final EvaluationServiceClient evaluationServiceClient;

    private Long getAuthenticatedStudentId() {
        return (Long) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }
    
    private String getAuthToken() {
        return "Bearer " + SecurityContextHolder.getContext().getAuthentication().getCredentials().toString();
    }

    @Transactional
    public StartExamResponse startExam(Long examId) {
        Long studentId = getAuthenticatedStudentId();
        String token = getAuthToken();

        RegistrationStatusDTO regStatus = examServiceClient.getRegistrationStatus(examId, token);
        if (!regStatus.isRegistered()) {
            throw new UnauthorizedSubmissionAccessException("Student is not registered for this exam");
        }

        ExamAvailabilityDTO availability = examServiceClient.getExamAvailability(examId, token);
        if (!availability.isAvailable()) {
            throw new ExamNotAvailableException("Exam is not currently available to start");
        }
        
        LocalDateTime now = LocalDateTime.now();
        if (now.isBefore(availability.getStartTime())) {
            throw new ExamNotAvailableException("Exam has not started yet");
        }
        if (now.isAfter(availability.getEndTime())) {
            throw new ExamNotAvailableException("Exam is no longer available");
        }

        if (submissionRepository.existsByExamIdAndStudentId(examId, studentId)) {
            throw new AlreadySubmittedException("An attempt for this exam already exists");
        }

        LocalDateTime deadlineByDuration = now.plusMinutes(availability.getDuration());
        LocalDateTime expiresAt = deadlineByDuration.isBefore(availability.getEndTime()) ? deadlineByDuration : availability.getEndTime();

        Submission submission = Submission.builder()
                .examId(examId)
                .studentId(studentId)
                .startedAt(now)
                .expiresAt(expiresAt)
                .status(SubmissionStatus.IN_PROGRESS)
                .build();

        submission = submissionRepository.save(submission);
        log.info("Student {} started exam {}", studentId, examId);

        return StartExamResponse.builder()
                .submissionId(submission.getSubmissionId())
                .examId(examId)
                .startedAt(submission.getStartedAt())
                .expiresAt(submission.getExpiresAt())
                .status(submission.getStatus().name())
                .build();
    }

    @Transactional
    public AnswerResponse saveAnswer(Long submissionId, SaveAnswerRequest request) {
        Long studentId = getAuthenticatedStudentId();
        Submission submission = getSubmissionAndVerifyOwnership(submissionId, studentId);

        if (submission.getStatus() != SubmissionStatus.IN_PROGRESS) {
            throw new AlreadySubmittedException("Cannot save answers for a submission that is " + submission.getStatus());
        }

        if (LocalDateTime.now().isAfter(submission.getExpiresAt())) {
            expireSubmission(submission);
            throw new SubmissionExpiredException("Exam time has expired");
        }

        SubmissionAnswer answer = answerRepository.findBySubmissionSubmissionIdAndQuestionId(submissionId, request.getQuestionId())
                .orElseGet(() -> SubmissionAnswer.builder()
                        .submission(submission)
                        .questionId(request.getQuestionId())
                        .build());

        answer.setSelectedAnswer(request.getSelectedAnswer());
        answer = answerRepository.save(answer);

        return AnswerResponse.builder()
                .questionId(answer.getQuestionId())
                .selectedAnswer(answer.getSelectedAnswer())
                .build();
    }

    @Transactional
    public SubmitExamResponse submitExam(Long submissionId) {
        Long studentId = getAuthenticatedStudentId();
        Submission submission = getSubmissionAndVerifyOwnership(submissionId, studentId);
        
        if (submission.getStatus() == SubmissionStatus.SUBMITTED || submission.getStatus() == SubmissionStatus.EXPIRED) {
            throw new AlreadySubmittedException("Submission is already finalized");
        }

        if (LocalDateTime.now().isAfter(submission.getExpiresAt())) {
            expireSubmission(submission);
            return SubmitExamResponse.builder()
                    .submissionId(submissionId)
                    .status(SubmissionStatus.EXPIRED.name())
                    .message("Exam time has expired. Submission automatically finalized.")
                    .build();
        }

        submission.setStatus(SubmissionStatus.SUBMITTED);
        submission.setSubmittedAt(LocalDateTime.now());
        submissionRepository.save(submission);
        log.info("Submission {} submitted by student {}", submissionId, studentId);
        
        triggerEvaluationSafely(submission, getAuthToken());

        return SubmitExamResponse.builder()
                .submissionId(submissionId)
                .status(SubmissionStatus.SUBMITTED.name())
                .submittedAt(submission.getSubmittedAt())
                .build();
    }

    public SubmissionResponse getSubmissionDetails(Long submissionId) {
        Long studentId = getAuthenticatedStudentId();
        Submission submission = getSubmissionAndVerifyOwnership(submissionId, studentId);

        List<AnswerResponse> answers = submission.getAnswers().stream()
                .map(a -> AnswerResponse.builder()
                        .questionId(a.getQuestionId())
                        .selectedAnswer(a.getSelectedAnswer())
                        .build())
                .collect(Collectors.toList());

        return SubmissionResponse.builder()
                .submissionId(submission.getSubmissionId())
                .examId(submission.getExamId())
                .startedAt(submission.getStartedAt())
                .expiresAt(submission.getExpiresAt())
                .submittedAt(submission.getSubmittedAt())
                .status(submission.getStatus().name())
                .answers(answers)
                .build();
    }

    public List<SubmissionResponse> getMySubmissions() {
        Long studentId = getAuthenticatedStudentId();
        return submissionRepository.findByStudentId(studentId).stream()
                .map(s -> getSubmissionDetails(s.getSubmissionId()))
                .collect(Collectors.toList());
    }

    public java.util.Map<String, Object> getInternalEvaluationData(Long submissionId) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new SubmissionNotFoundException("Submission not found"));

        java.util.Map<String, Object> data = new java.util.HashMap<>();
        data.put("submissionId", submission.getSubmissionId());
        data.put("studentId", submission.getStudentId());
        data.put("examId", submission.getExamId());
        data.put("status", submission.getStatus().name());

        List<java.util.Map<String, Object>> answerList = new java.util.ArrayList<>();
        if (submission.getAnswers() != null) {
            for (SubmissionAnswer a : submission.getAnswers()) {
                java.util.Map<String, Object> ansData = new java.util.HashMap<>();
                ansData.put("questionId", a.getQuestionId());
                ansData.put("selectedAnswer", a.getSelectedAnswer());
                answerList.add(ansData);
            }
        }
        data.put("answers", answerList);

        return data;
    }

    private Submission getSubmissionAndVerifyOwnership(Long submissionId, Long studentId) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new SubmissionNotFoundException("Submission not found"));
        
        if (!submission.getStudentId().equals(studentId)) {
            throw new UnauthorizedSubmissionAccessException("You are not allowed to access this submission");
        }
        return submission;
    }
    
    @Transactional
    public void expireSubmission(Submission submission) {
        submission.setStatus(SubmissionStatus.EXPIRED);
        submission.setSubmittedAt(LocalDateTime.now());
        submissionRepository.save(submission);
        log.info("Submission {} expired", submission.getSubmissionId());
        
        // Pass empty or system token for background jobs
        triggerEvaluationSafely(submission, ""); 
    }
    
    private void triggerEvaluationSafely(Submission submission, String token) {
        try {
            EvaluationRequest req = EvaluationRequest.builder()
                .submissionId(submission.getSubmissionId())
                .examId(submission.getExamId())
                .studentId(submission.getStudentId())
                .build();
            evaluationServiceClient.triggerEvaluation(req, token);
            log.info("Triggered evaluation for submission {}", submission.getSubmissionId());
        } catch (Exception e) {
            log.warn("Failed to trigger evaluation for submission {}. It can be processed later. Error: {}", submission.getSubmissionId(), e.getMessage());
        }
    }
}

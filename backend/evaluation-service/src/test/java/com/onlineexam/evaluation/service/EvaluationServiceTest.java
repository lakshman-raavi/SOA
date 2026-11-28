package com.onlineexam.evaluation.service;

import com.onlineexam.evaluation.client.ExamServiceClient;
import com.onlineexam.evaluation.client.SubmissionServiceClient;
import com.onlineexam.evaluation.dto.*;
import com.onlineexam.evaluation.entity.Evaluation;
import com.onlineexam.evaluation.entity.EvaluationStatus;
import com.onlineexam.evaluation.entity.ResultStatus;
import com.onlineexam.evaluation.exception.EvaluationFailedException;
import com.onlineexam.evaluation.exception.UnauthorizedEvaluationAccessException;
import com.onlineexam.evaluation.repository.EvaluationRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EvaluationServiceTest {

    @Mock
    private EvaluationRepository evaluationRepository;

    @Mock
    private SubmissionServiceClient submissionClient;

    @Mock
    private ExamServiceClient examClient;

    @InjectMocks
    private EvaluationService evaluationService;

    private final Long studentId = 66L;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(evaluationService, "passPercentage", new BigDecimal("40"));
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                studentId,
                "mock_token",
                List.of(new SimpleGrantedAuthority("ROLE_STUDENT"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Should evaluate submission with 100% correct answers as PASS")
    void shouldEvaluateAllCorrectAnswersAsPass() {
        Long subId = 1L;
        EvaluationRequest req = new EvaluationRequest();
        req.setSubmissionId(subId);

        AnswerData a1 = new AnswerData();
        a1.setQuestionId(101L);
        a1.setSelectedAnswer("A");

        AnswerData a2 = new AnswerData();
        a2.setQuestionId(102L);
        a2.setSelectedAnswer("C");

        SubmissionData subData = new SubmissionData();
        subData.setSubmissionId(subId);
        subData.setStudentId(studentId);
        subData.setExamId(10L);
        subData.setStatus("SUBMITTED");
        subData.setAnswers(List.of(a1, a2));

        QuestionData q1 = new QuestionData();
        q1.setQuestionId(101L);
        q1.setCorrectAnswer("A");
        q1.setMarks(50);

        QuestionData q2 = new QuestionData();
        q2.setQuestionId(102L);
        q2.setCorrectAnswer("C");
        q2.setMarks(50);

        ExamData examData = new ExamData();
        examData.setExamId(10L);
        examData.setTotalMarks(100);
        examData.setQuestions(List.of(q1, q2));

        when(evaluationRepository.findBySubmissionId(subId)).thenReturn(Optional.empty());
        when(submissionClient.getSubmissionEvaluationData(eq(subId), anyString())).thenReturn(subData);
        when(examClient.getExamEvaluationData(eq(10L), anyString())).thenReturn(examData);
        when(evaluationRepository.save(any(Evaluation.class))).thenAnswer(inv -> inv.getArgument(0));

        evaluationService.evaluateSubmission(req);

        verify(evaluationRepository, times(1)).save(argThat(e ->
                e.getSubmissionId().equals(subId) &&
                e.getScore().compareTo(new BigDecimal("100")) == 0 &&
                e.getResultStatus() == ResultStatus.PASS &&
                e.getEvaluationStatus() == EvaluationStatus.EVALUATED
        ));
    }

    @Test
    @DisplayName("Should evaluate submission with score below pass percentage as FAIL")
    void shouldEvaluateFailingScoreAsFail() {
        Long subId = 2L;
        EvaluationRequest req = new EvaluationRequest();
        req.setSubmissionId(subId);

        AnswerData a1 = new AnswerData();
        a1.setQuestionId(201L);
        a1.setSelectedAnswer("B"); // Wrong

        AnswerData a2 = new AnswerData();
        a2.setQuestionId(202L);
        a2.setSelectedAnswer("C"); // Correct (20 marks)

        SubmissionData subData = new SubmissionData();
        subData.setSubmissionId(subId);
        subData.setStudentId(studentId);
        subData.setExamId(20L);
        subData.setStatus("SUBMITTED");
        subData.setAnswers(List.of(a1, a2));

        QuestionData q1 = new QuestionData();
        q1.setQuestionId(201L);
        q1.setCorrectAnswer("A");
        q1.setMarks(80);

        QuestionData q2 = new QuestionData();
        q2.setQuestionId(202L);
        q2.setCorrectAnswer("C");
        q2.setMarks(20);

        ExamData examData = new ExamData();
        examData.setExamId(20L);
        examData.setTotalMarks(100);
        examData.setQuestions(List.of(q1, q2));

        when(evaluationRepository.findBySubmissionId(subId)).thenReturn(Optional.empty());
        when(submissionClient.getSubmissionEvaluationData(eq(subId), anyString())).thenReturn(subData);
        when(examClient.getExamEvaluationData(eq(20L), anyString())).thenReturn(examData);

        evaluationService.evaluateSubmission(req);

        verify(evaluationRepository, times(1)).save(argThat(e ->
                e.getSubmissionId().equals(subId) &&
                e.getScore().compareTo(new BigDecimal("20")) == 0 &&
                e.getResultStatus() == ResultStatus.FAIL &&
                e.getEvaluationStatus() == EvaluationStatus.EVALUATED
        ));
    }

    @Test
    @DisplayName("Should be idempotent and skip evaluation if already evaluated")
    void shouldSkipEvaluationIfAlreadyEvaluated() {
        Long subId = 3L;
        EvaluationRequest req = new EvaluationRequest();
        req.setSubmissionId(subId);
        Evaluation existing = Evaluation.builder().submissionId(subId).score(BigDecimal.TEN).build();

        when(evaluationRepository.findBySubmissionId(subId)).thenReturn(Optional.of(existing));

        evaluationService.evaluateSubmission(req);

        verify(submissionClient, never()).getSubmissionEvaluationData(any(), any());
        verify(evaluationRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should reject evaluating submission in IN_PROGRESS status")
    void shouldRejectEvaluationForInProgressSubmission() {
        Long subId = 4L;
        EvaluationRequest req = new EvaluationRequest();
        req.setSubmissionId(subId);

        SubmissionData subData = new SubmissionData();
        subData.setSubmissionId(subId);
        subData.setStudentId(studentId);
        subData.setExamId(30L);
        subData.setStatus("IN_PROGRESS");
        subData.setAnswers(List.of());

        when(evaluationRepository.findBySubmissionId(subId)).thenReturn(Optional.empty());
        when(submissionClient.getSubmissionEvaluationData(eq(subId), anyString())).thenReturn(subData);

        assertThrows(EvaluationFailedException.class, () -> evaluationService.evaluateSubmission(req));
    }

    @Test
    @DisplayName("Should evaluate EXPIRED submission properly")
    void shouldEvaluateExpiredSubmission() {
        Long subId = 5L;
        EvaluationRequest req = new EvaluationRequest();
        req.setSubmissionId(subId);

        AnswerData a1 = new AnswerData();
        a1.setQuestionId(501L);
        a1.setSelectedAnswer("D");

        SubmissionData subData = new SubmissionData();
        subData.setSubmissionId(subId);
        subData.setStudentId(studentId);
        subData.setExamId(50L);
        subData.setStatus("EXPIRED");
        subData.setAnswers(List.of(a1));

        QuestionData q1 = new QuestionData();
        q1.setQuestionId(501L);
        q1.setCorrectAnswer("D");
        q1.setMarks(50);

        ExamData examData = new ExamData();
        examData.setExamId(50L);
        examData.setTotalMarks(50);
        examData.setQuestions(List.of(q1));

        when(evaluationRepository.findBySubmissionId(subId)).thenReturn(Optional.empty());
        when(submissionClient.getSubmissionEvaluationData(eq(subId), anyString())).thenReturn(subData);
        when(examClient.getExamEvaluationData(eq(50L), anyString())).thenReturn(examData);

        evaluationService.evaluateSubmission(req);

        verify(evaluationRepository, times(1)).save(argThat(e ->
                e.getSubmissionId().equals(subId) &&
                e.getResultStatus() == ResultStatus.PASS
        ));
    }

    @Test
    @DisplayName("Should prevent student from viewing another student's evaluation result")
    void shouldDenyStudentAccessToAnotherStudentsResult() {
        Long subId = 6L;
        Evaluation eval = Evaluation.builder()
                .evaluationId(100L)
                .submissionId(subId)
                .studentId(999L)
                .score(BigDecimal.valueOf(80))
                .totalMarks(BigDecimal.valueOf(100))
                .evaluationStatus(EvaluationStatus.EVALUATED)
                .resultStatus(ResultStatus.PASS)
                .build();

        when(evaluationRepository.findBySubmissionId(subId)).thenReturn(Optional.of(eval));

        assertThrows(UnauthorizedEvaluationAccessException.class, () -> evaluationService.getEvaluation(subId));
    }

    @Test
    @DisplayName("Should allow faculty or admin to view any student's evaluation result")
    void shouldAllowAdminToViewAnyResult() {
        UsernamePasswordAuthenticationToken adminAuth = new UsernamePasswordAuthenticationToken(
                1L,
                "token",
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
        SecurityContextHolder.getContext().setAuthentication(adminAuth);

        Long subId = 7L;
        Evaluation eval = Evaluation.builder()
                .evaluationId(101L)
                .submissionId(subId)
                .studentId(999L)
                .score(BigDecimal.valueOf(90))
                .totalMarks(BigDecimal.valueOf(100))
                .evaluationStatus(EvaluationStatus.EVALUATED)
                .resultStatus(ResultStatus.PASS)
                .build();

        when(evaluationRepository.findBySubmissionId(subId)).thenReturn(Optional.of(eval));

        EvaluationResponse res = evaluationService.getEvaluation(subId);

        assertNotNull(res);
        assertEquals(subId, res.getSubmissionId());
    }
}

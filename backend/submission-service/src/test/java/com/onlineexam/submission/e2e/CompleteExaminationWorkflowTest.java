package com.onlineexam.submission.e2e;

import com.onlineexam.submission.client.EvaluationServiceClient;
import com.onlineexam.submission.client.ExamAvailabilityDTO;
import com.onlineexam.submission.client.ExamServiceClient;
import com.onlineexam.submission.client.RegistrationStatusDTO;
import com.onlineexam.submission.dto.AnswerResponse;
import com.onlineexam.submission.dto.SaveAnswerRequest;
import com.onlineexam.submission.dto.StartExamResponse;
import com.onlineexam.submission.dto.SubmitExamResponse;
import com.onlineexam.submission.entity.Submission;
import com.onlineexam.submission.entity.SubmissionAnswer;
import com.onlineexam.submission.entity.SubmissionStatus;
import com.onlineexam.submission.repository.SubmissionAnswerRepository;
import com.onlineexam.submission.repository.SubmissionRepository;
import com.onlineexam.submission.service.SubmissionService;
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

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CompleteExaminationWorkflowTest {

    @Mock
    private SubmissionRepository submissionRepository;

    @Mock
    private SubmissionAnswerRepository answerRepository;

    @Mock
    private ExamServiceClient examServiceClient;

    @Mock
    private EvaluationServiceClient evaluationServiceClient;

    @InjectMocks
    private SubmissionService submissionService;

    private final Long studentId = 123L;
    private final Long examId = 555L;
    private final Long submissionId = 999L;

    @BeforeEach
    void setUpSecurityContext() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                studentId,
                "Bearer_jwt_mock_token",
                List.of(new SimpleGrantedAuthority("ROLE_STUDENT"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @AfterEach
    void tearDownSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("End-to-End Examination Lifecycle: Start -> Save Answers -> Submit -> Trigger Evaluation")
    void shouldExecuteCompleteExaminationWorkflow() {
        // Step 1: Check Registration & Availability
        RegistrationStatusDTO regStatus = new RegistrationStatusDTO();
        regStatus.setRegistered(true);

        LocalDateTime now = LocalDateTime.now();
        ExamAvailabilityDTO availability = new ExamAvailabilityDTO();
        availability.setAvailable(true);
        availability.setStartTime(now.minusMinutes(5));
        availability.setEndTime(now.plusMinutes(55));
        availability.setDuration(45);

        when(examServiceClient.getRegistrationStatus(eq(examId), anyString())).thenReturn(regStatus);
        when(examServiceClient.getExamAvailability(eq(examId), anyString())).thenReturn(availability);
        when(submissionRepository.existsByExamIdAndStudentId(examId, studentId)).thenReturn(false);

        Submission inProgressSubmission = Submission.builder()
                .submissionId(submissionId)
                .examId(examId)
                .studentId(studentId)
                .startedAt(now)
                .expiresAt(now.plusMinutes(45))
                .status(SubmissionStatus.IN_PROGRESS)
                .answers(new ArrayList<>())
                .build();

        when(submissionRepository.save(any(Submission.class))).thenReturn(inProgressSubmission);

        // Step 2: Student starts exam
        StartExamResponse startResponse = submissionService.startExam(examId);
        assertNotNull(startResponse);
        assertEquals(submissionId, startResponse.getSubmissionId());
        assertEquals("IN_PROGRESS", startResponse.getStatus());

        // Step 3: Student saves answer to Question 1
        SaveAnswerRequest answerReq1 = new SaveAnswerRequest();
        answerReq1.setQuestionId(101L);
        answerReq1.setSelectedAnswer("B");

        when(submissionRepository.findById(submissionId)).thenReturn(Optional.of(inProgressSubmission));
        when(answerRepository.findBySubmissionSubmissionIdAndQuestionId(submissionId, 101L)).thenReturn(Optional.empty());
        when(answerRepository.save(any(SubmissionAnswer.class))).thenAnswer(inv -> inv.getArgument(0));

        AnswerResponse answerRes1 = submissionService.saveAnswer(submissionId, answerReq1);
        assertEquals(101L, answerRes1.getQuestionId());
        assertEquals("B", answerRes1.getSelectedAnswer());

        // Step 4: Student updates answer to Question 1
        answerReq1.setSelectedAnswer("C");
        SubmissionAnswer existingAnswer = SubmissionAnswer.builder()
                .answerId(1L)
                .submission(inProgressSubmission)
                .questionId(101L)
                .selectedAnswer("B")
                .build();

        when(answerRepository.findBySubmissionSubmissionIdAndQuestionId(submissionId, 101L))
                .thenReturn(Optional.of(existingAnswer));

        AnswerResponse answerResUpdated = submissionService.saveAnswer(submissionId, answerReq1);
        assertEquals("C", answerResUpdated.getSelectedAnswer());

        // Step 5: Student submits exam
        SubmitExamResponse submitResponse = submissionService.submitExam(submissionId);
        assertNotNull(submitResponse);
        assertEquals("SUBMITTED", submitResponse.getStatus());

        // Step 6: Verify evaluation service is triggered safely
        verify(evaluationServiceClient, times(1)).triggerEvaluation(any(), anyString());
        verify(submissionRepository, atLeastOnce()).save(argThat(sub ->
                sub.getStatus() == SubmissionStatus.SUBMITTED &&
                sub.getSubmittedAt() != null
        ));
    }
}

package com.onlineexam.submission.service;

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
import com.onlineexam.submission.exception.AlreadySubmittedException;
import com.onlineexam.submission.exception.ExamNotAvailableException;
import com.onlineexam.submission.exception.SubmissionExpiredException;
import com.onlineexam.submission.exception.UnauthorizedSubmissionAccessException;
import com.onlineexam.submission.repository.SubmissionAnswerRepository;
import com.onlineexam.submission.repository.SubmissionRepository;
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
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SubmissionServiceTest {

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

    private final Long studentId = 88L;

    @BeforeEach
    void setUpSecurity() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                studentId,
                "token_value",
                List.of(new SimpleGrantedAuthority("ROLE_STUDENT"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @AfterEach
    void tearDownSecurity() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Should successfully start exam and calculate deadline properly")
    void shouldStartExamSuccessfully() {
        Long examId = 1L;
        RegistrationStatusDTO regStatus = new RegistrationStatusDTO();
        regStatus.setRegistered(true);

        LocalDateTime now = LocalDateTime.now();
        ExamAvailabilityDTO avail = new ExamAvailabilityDTO();
        avail.setAvailable(true);
        avail.setStartTime(now.minusMinutes(10));
        avail.setEndTime(now.plusMinutes(50));
        avail.setDuration(30);

        when(examServiceClient.getRegistrationStatus(eq(examId), anyString())).thenReturn(regStatus);
        when(examServiceClient.getExamAvailability(eq(examId), anyString())).thenReturn(avail);
        when(submissionRepository.existsByExamIdAndStudentId(examId, studentId)).thenReturn(false);
        when(submissionRepository.save(any(Submission.class))).thenAnswer(inv -> {
            Submission s = inv.getArgument(0);
            s.setSubmissionId(100L);
            return s;
        });

        StartExamResponse res = submissionService.startExam(examId);

        assertNotNull(res);
        assertEquals(100L, res.getSubmissionId());
        assertEquals(SubmissionStatus.IN_PROGRESS.name(), res.getStatus());
        verify(submissionRepository, times(1)).save(any(Submission.class));
    }

    @Test
    @DisplayName("Should cap exam deadline at global examEndTime when duration extends beyond window")
    void shouldCapDeadlineToExamEndTime() {
        Long examId = 2L;
        RegistrationStatusDTO regStatus = new RegistrationStatusDTO();
        regStatus.setRegistered(true);

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime globalEndTime = now.plusMinutes(15); // Only 15 mins left in window

        ExamAvailabilityDTO avail = new ExamAvailabilityDTO();
        avail.setAvailable(true);
        avail.setStartTime(now.minusMinutes(45));
        avail.setEndTime(globalEndTime);
        avail.setDuration(60); // 60 mins duration would exceed 15 mins window

        when(examServiceClient.getRegistrationStatus(eq(examId), anyString())).thenReturn(regStatus);
        when(examServiceClient.getExamAvailability(eq(examId), anyString())).thenReturn(avail);
        when(submissionRepository.existsByExamIdAndStudentId(examId, studentId)).thenReturn(false);
        when(submissionRepository.save(any(Submission.class))).thenAnswer(inv -> inv.getArgument(0));

        StartExamResponse res = submissionService.startExam(examId);

        assertEquals(globalEndTime, res.getExpiresAt());
    }

    @Test
    @DisplayName("Should reject starting exam when student is not registered")
    void shouldRejectUnregisteredStudent() {
        Long examId = 3L;
        RegistrationStatusDTO regStatus = new RegistrationStatusDTO();
        regStatus.setRegistered(false);

        when(examServiceClient.getRegistrationStatus(eq(examId), anyString())).thenReturn(regStatus);

        assertThrows(UnauthorizedSubmissionAccessException.class, () -> submissionService.startExam(examId));
        verify(submissionRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should reject starting exam when exam is unavailable")
    void shouldRejectUnavailableExam() {
        Long examId = 4L;
        RegistrationStatusDTO regStatus = new RegistrationStatusDTO();
        regStatus.setRegistered(true);

        ExamAvailabilityDTO avail = new ExamAvailabilityDTO();
        avail.setAvailable(false);

        when(examServiceClient.getRegistrationStatus(eq(examId), anyString())).thenReturn(regStatus);
        when(examServiceClient.getExamAvailability(eq(examId), anyString())).thenReturn(avail);

        assertThrows(ExamNotAvailableException.class, () -> submissionService.startExam(examId));
    }

    @Test
    @DisplayName("Should reject duplicate attempt if student already started or submitted exam")
    void shouldRejectDuplicateExamAttempt() {
        Long examId = 5L;
        RegistrationStatusDTO regStatus = new RegistrationStatusDTO();
        regStatus.setRegistered(true);

        ExamAvailabilityDTO avail = new ExamAvailabilityDTO();
        avail.setAvailable(true);
        avail.setStartTime(LocalDateTime.now().minusMinutes(5));
        avail.setEndTime(LocalDateTime.now().plusHours(1));
        avail.setDuration(30);

        when(examServiceClient.getRegistrationStatus(eq(examId), anyString())).thenReturn(regStatus);
        when(examServiceClient.getExamAvailability(eq(examId), anyString())).thenReturn(avail);
        when(submissionRepository.existsByExamIdAndStudentId(examId, studentId)).thenReturn(true);

        assertThrows(AlreadySubmittedException.class, () -> submissionService.startExam(examId));
    }

    @Test
    @DisplayName("Should save answer when submission is IN_PROGRESS and within deadline")
    void shouldSaveAnswerSuccessfully() {
        Submission sub = Submission.builder()
                .submissionId(10L)
                .studentId(studentId)
                .status(SubmissionStatus.IN_PROGRESS)
                .expiresAt(LocalDateTime.now().plusMinutes(20))
                .build();

        SaveAnswerRequest req = new SaveAnswerRequest();
        req.setQuestionId(1L);
        req.setSelectedAnswer("B");

        when(submissionRepository.findById(10L)).thenReturn(Optional.of(sub));
        when(answerRepository.findBySubmissionSubmissionIdAndQuestionId(10L, 1L)).thenReturn(Optional.empty());
        when(answerRepository.save(any(SubmissionAnswer.class))).thenAnswer(inv -> inv.getArgument(0));

        AnswerResponse res = submissionService.saveAnswer(10L, req);

        assertNotNull(res);
        assertEquals(1L, res.getQuestionId());
        assertEquals("B", res.getSelectedAnswer());
        verify(answerRepository, times(1)).save(any(SubmissionAnswer.class));
    }

    @Test
    @DisplayName("Should reject saving answer and expire submission when deadline has passed")
    void shouldExpireAndRejectAnswerAfterDeadline() {
        Submission sub = Submission.builder()
                .submissionId(20L)
                .studentId(studentId)
                .status(SubmissionStatus.IN_PROGRESS)
                .expiresAt(LocalDateTime.now().minusMinutes(1)) // Expired
                .build();

        SaveAnswerRequest req = new SaveAnswerRequest();
        req.setQuestionId(1L);
        req.setSelectedAnswer("A");

        when(submissionRepository.findById(20L)).thenReturn(Optional.of(sub));

        assertThrows(SubmissionExpiredException.class, () -> submissionService.saveAnswer(20L, req));
        assertEquals(SubmissionStatus.EXPIRED, sub.getStatus());
        verify(submissionRepository, times(1)).save(sub);
    }

    @Test
    @DisplayName("Should submit exam, mark status SUBMITTED, and trigger evaluation safely")
    void shouldSubmitExamSuccessfully() {
        Submission sub = Submission.builder()
                .submissionId(30L)
                .studentId(studentId)
                .examId(5L)
                .status(SubmissionStatus.IN_PROGRESS)
                .expiresAt(LocalDateTime.now().plusMinutes(15))
                .build();

        when(submissionRepository.findById(30L)).thenReturn(Optional.of(sub));

        SubmitExamResponse res = submissionService.submitExam(30L);

        assertEquals(SubmissionStatus.SUBMITTED.name(), res.getStatus());
        assertEquals(SubmissionStatus.SUBMITTED, sub.getStatus());
        assertNotNull(sub.getSubmittedAt());
        verify(submissionRepository, times(1)).save(sub);
        verify(evaluationServiceClient, times(1)).triggerEvaluation(any(), anyString());
    }

    @Test
    @DisplayName("Should auto-mark EXPIRED when submit is called after deadline")
    void shouldAutoMarkExpiredOnLateSubmit() {
        Submission sub = Submission.builder()
                .submissionId(40L)
                .studentId(studentId)
                .status(SubmissionStatus.IN_PROGRESS)
                .expiresAt(LocalDateTime.now().minusSeconds(10)) // Past deadline
                .build();

        when(submissionRepository.findById(40L)).thenReturn(Optional.of(sub));

        SubmitExamResponse res = submissionService.submitExam(40L);

        assertEquals(SubmissionStatus.EXPIRED.name(), res.getStatus());
        assertEquals(SubmissionStatus.EXPIRED, sub.getStatus());
        verify(submissionRepository, times(1)).save(sub);
    }

    @Test
    @DisplayName("Should reject access when another student attempts to submit or view submission")
    void shouldRejectOtherStudentAccess() {
        Submission sub = Submission.builder()
                .submissionId(50L)
                .studentId(999L) // Belongs to different student
                .status(SubmissionStatus.IN_PROGRESS)
                .build();

        when(submissionRepository.findById(50L)).thenReturn(Optional.of(sub));

        assertThrows(UnauthorizedSubmissionAccessException.class, () -> submissionService.submitExam(50L));
        verify(submissionRepository, never()).save(sub);
    }
}

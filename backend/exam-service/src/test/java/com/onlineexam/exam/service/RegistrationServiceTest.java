package com.onlineexam.exam.service;

import com.onlineexam.exam.dto.ExamAvailabilityResponse;
import com.onlineexam.exam.dto.RegistrationResponse;
import com.onlineexam.exam.entity.Exam;
import com.onlineexam.exam.entity.ExamRegistration;
import com.onlineexam.exam.entity.ExamStatus;
import com.onlineexam.exam.entity.RegistrationStatus;
import com.onlineexam.exam.exception.RegistrationException;
import com.onlineexam.exam.repository.ExamRegistrationRepository;
import com.onlineexam.exam.repository.ExamRepository;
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
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RegistrationServiceTest {

    @Mock
    private ExamRegistrationRepository registrationRepository;

    @Mock
    private ExamRepository examRepository;

    @InjectMocks
    private RegistrationService registrationService;

    private final Long studentId = 77L;

    @BeforeEach
    void setUpSecurity() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                studentId,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_STUDENT"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @AfterEach
    void tearDown() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Should successfully register student for a PUBLISHED exam")
    void shouldRegisterStudentSuccessfully() {
        Exam exam = Exam.builder()
                .examId(1L)
                .status(ExamStatus.PUBLISHED)
                .startTime(LocalDateTime.now().plusHours(2))
                .endTime(LocalDateTime.now().plusHours(4))
                .build();

        when(examRepository.findById(1L)).thenReturn(Optional.of(exam));
        when(registrationRepository.existsByExamExamIdAndStudentId(1L, studentId)).thenReturn(false);

        RegistrationResponse res = registrationService.registerForExam(1L);

        assertTrue(res.isRegistered());
        assertEquals(RegistrationStatus.REGISTERED.name(), res.getStatus());
        verify(registrationRepository, times(1)).save(any(ExamRegistration.class));
    }

    @Test
    @DisplayName("Should reject registration if student is already registered")
    void shouldRejectDuplicateRegistration() {
        Exam exam = Exam.builder()
                .examId(2L)
                .status(ExamStatus.PUBLISHED)
                .endTime(LocalDateTime.now().plusDays(1))
                .build();

        when(examRepository.findById(2L)).thenReturn(Optional.of(exam));
        when(registrationRepository.existsByExamExamIdAndStudentId(2L, studentId)).thenReturn(true);

        RegistrationException ex = assertThrows(RegistrationException.class, () ->
                registrationService.registerForExam(2L)
        );
        assertTrue(ex.getMessage().contains("Already registered"));
        verify(registrationRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should reject registration for DRAFT exam")
    void shouldRejectRegistrationForDraftExam() {
        Exam exam = Exam.builder().examId(3L).status(ExamStatus.DRAFT).build();
        when(examRepository.findById(3L)).thenReturn(Optional.of(exam));

        assertThrows(RegistrationException.class, () -> registrationService.registerForExam(3L));
        verify(registrationRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should return available=true when current time is within exam availability window")
    void shouldReturnAvailableWithinWindow() {
        Exam exam = Exam.builder()
                .examId(4L)
                .status(ExamStatus.PUBLISHED)
                .startTime(LocalDateTime.now().minusMinutes(10))
                .endTime(LocalDateTime.now().plusMinutes(50))
                .duration(60)
                .build();

        when(examRepository.findById(4L)).thenReturn(Optional.of(exam));

        ExamAvailabilityResponse response = registrationService.getExamAvailability(4L);

        assertTrue(response.isAvailable());
        assertEquals("OPEN", response.getStatus());
    }

    @Test
    @DisplayName("Should return available=false when current time is before start time")
    void shouldReturnNotAvailableBeforeStartTime() {
        Exam exam = Exam.builder()
                .examId(5L)
                .status(ExamStatus.PUBLISHED)
                .startTime(LocalDateTime.now().plusHours(1))
                .endTime(LocalDateTime.now().plusHours(3))
                .duration(60)
                .build();

        when(examRepository.findById(5L)).thenReturn(Optional.of(exam));

        ExamAvailabilityResponse response = registrationService.getExamAvailability(5L);

        assertFalse(response.isAvailable());
        assertEquals(ExamStatus.PUBLISHED.name(), response.getStatus());
    }

    @Test
    @DisplayName("Should return available=false when exam has ended")
    void shouldReturnNotAvailableAfterEndTime() {
        Exam exam = Exam.builder()
                .examId(6L)
                .status(ExamStatus.PUBLISHED)
                .startTime(LocalDateTime.now().minusHours(3))
                .endTime(LocalDateTime.now().minusHours(1))
                .duration(60)
                .build();

        when(examRepository.findById(6L)).thenReturn(Optional.of(exam));

        ExamAvailabilityResponse response = registrationService.getExamAvailability(6L);

        assertFalse(response.isAvailable());
    }

    @Test
    @DisplayName("Should allow student to unregister before exam start time")
    void shouldAllowUnregisterBeforeStart() {
        Exam exam = Exam.builder()
                .examId(7L)
                .startTime(LocalDateTime.now().plusHours(1))
                .build();
        ExamRegistration reg = ExamRegistration.builder()
                .registrationId(10L)
                .exam(exam)
                .studentId(studentId)
                .build();

        when(registrationRepository.findByExamExamIdAndStudentId(7L, studentId)).thenReturn(Optional.of(reg));

        assertDoesNotThrow(() -> registrationService.unregister(7L));
        verify(registrationRepository, times(1)).delete(reg);
    }

    @Test
    @DisplayName("Should reject unregister attempt after exam has started")
    void shouldRejectUnregisterAfterStart() {
        Exam exam = Exam.builder()
                .examId(8L)
                .startTime(LocalDateTime.now().minusMinutes(5))
                .build();
        ExamRegistration reg = ExamRegistration.builder()
                .registrationId(11L)
                .exam(exam)
                .studentId(studentId)
                .build();

        when(registrationRepository.findByExamExamIdAndStudentId(8L, studentId)).thenReturn(Optional.of(reg));

        assertThrows(RegistrationException.class, () -> registrationService.unregister(8L));
        verify(registrationRepository, never()).delete(any());
    }
}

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
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExamServiceTest {

    @Mock
    private ExamRepository examRepository;

    @Mock
    private QuestionRepository questionRepository;

    @InjectMocks
    private ExamService examService;

    private final Long facultyId = 50L;

    @BeforeEach
    void setUpSecurity() {
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                facultyId,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_FACULTY"))
        );
        SecurityContextHolder.getContext().setAuthentication(auth);
    }

    @AfterEach
    void clearSecurity() {
        SecurityContextHolder.clearContext();
    }

    @Test
    @DisplayName("Should successfully create exam in DRAFT status")
    void shouldCreateExamSuccessfully() {
        LocalDateTime start = LocalDateTime.now().plusDays(1);
        LocalDateTime end = start.plusHours(2);

        ExamRequest req = new ExamRequest();
        req.setTitle("Physics 101");
        req.setDescription("Midterm");
        req.setDuration(60);
        req.setTotalMarks(100);
        req.setStartTime(start);
        req.setEndTime(end);

        when(examRepository.save(any(Exam.class))).thenAnswer(inv -> {
            Exam e = inv.getArgument(0);
            e.setExamId(10L);
            return e;
        });

        ExamResponse res = examService.createExam(req);

        assertNotNull(res);
        assertEquals(10L, res.getExamId());
        assertEquals("Physics 101", res.getTitle());
        assertEquals(ExamStatus.DRAFT, res.getStatus());
        assertEquals(facultyId, res.getCreatedBy());
    }

    @Test
    @DisplayName("Should reject exam creation when end time is before start time")
    void shouldRejectWhenEndTimeBeforeStartTime() {
        LocalDateTime start = LocalDateTime.now().plusDays(2);
        LocalDateTime end = start.minusHours(1);

        ExamRequest req = new ExamRequest();
        req.setTitle("Chemistry");
        req.setDuration(60);
        req.setTotalMarks(50);
        req.setStartTime(start);
        req.setEndTime(end);

        assertThrows(IllegalArgumentException.class, () -> examService.createExam(req));
        verify(examRepository, never()).save(any());
    }

    @Test
    @DisplayName("Should publish exam when sum of question marks matches exam total marks")
    void shouldPublishExamWhenMarksMatch() {
        Exam exam = Exam.builder()
                .examId(20L)
                .title("Math")
                .totalMarks(50)
                .createdBy(facultyId)
                .status(ExamStatus.DRAFT)
                .build();

        Question q1 = Question.builder().questionId(1L).marks(30).build();
        Question q2 = Question.builder().questionId(2L).marks(20).build();

        when(examRepository.findById(20L)).thenReturn(Optional.of(exam));
        when(questionRepository.findByExamExamId(20L)).thenReturn(List.of(q1, q2));

        examService.publishExam(20L);

        assertEquals(ExamStatus.PUBLISHED, exam.getStatus());
        verify(examRepository, times(1)).save(exam);
    }

    @Test
    @DisplayName("Should reject publishing exam if no questions exist")
    void shouldRejectPublishingWithoutQuestions() {
        Exam exam = Exam.builder()
                .examId(30L)
                .totalMarks(50)
                .createdBy(facultyId)
                .status(ExamStatus.DRAFT)
                .build();

        when(examRepository.findById(30L)).thenReturn(Optional.of(exam));
        when(questionRepository.findByExamExamId(30L)).thenReturn(Collections.emptyList());

        assertThrows(IllegalStateException.class, () -> examService.publishExam(30L));
    }

    @Test
    @DisplayName("Should reject publishing exam if question marks mismatch exam total marks")
    void shouldRejectPublishingWhenMarksMismatch() {
        Exam exam = Exam.builder()
                .examId(40L)
                .totalMarks(100)
                .createdBy(facultyId)
                .status(ExamStatus.DRAFT)
                .build();

        Question q1 = Question.builder().questionId(1L).marks(40).build();

        when(examRepository.findById(40L)).thenReturn(Optional.of(exam));
        when(questionRepository.findByExamExamId(40L)).thenReturn(List.of(q1));

        assertThrows(IllegalStateException.class, () -> examService.publishExam(40L));
    }

    @Test
    @DisplayName("Should deny non-owner faculty from modifying another faculty's exam")
    void shouldDenyUnauthorizedFacultyFromModifyingExam() {
        Exam exam = Exam.builder()
                .examId(50L)
                .createdBy(999L) // Created by different faculty
                .status(ExamStatus.DRAFT)
                .build();

        assertThrows(UnauthorizedExamAccessException.class, () -> examService.validateOwnership(exam));
    }

    @Test
    @DisplayName("Should allow ADMIN to bypass exam ownership checks")
    void shouldAllowAdminToManageAnyExam() {
        UsernamePasswordAuthenticationToken adminAuth = new UsernamePasswordAuthenticationToken(
                999L,
                null,
                List.of(new SimpleGrantedAuthority("ROLE_ADMIN"))
        );
        SecurityContextHolder.getContext().setAuthentication(adminAuth);

        Exam exam = Exam.builder().examId(60L).createdBy(facultyId).status(ExamStatus.DRAFT).build();

        assertDoesNotThrow(() -> examService.validateOwnership(exam));
    }

    @Test
    @DisplayName("Should soft-delete exam by updating status to CLOSED")
    void shouldCloseExamOnDelete() {
        Exam exam = Exam.builder()
                .examId(70L)
                .createdBy(facultyId)
                .status(ExamStatus.DRAFT)
                .build();

        when(examRepository.findById(70L)).thenReturn(Optional.of(exam));

        examService.deleteExam(70L);

        assertEquals(ExamStatus.CLOSED, exam.getStatus());
        verify(examRepository, times(1)).save(exam);
    }
}

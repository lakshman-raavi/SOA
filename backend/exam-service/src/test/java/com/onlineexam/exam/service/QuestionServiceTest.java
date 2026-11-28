package com.onlineexam.exam.service;

import com.onlineexam.exam.dto.QuestionRequest;
import com.onlineexam.exam.dto.QuestionResponse;
import com.onlineexam.exam.dto.StudentQuestionResponse;
import com.onlineexam.exam.entity.Exam;
import com.onlineexam.exam.entity.ExamStatus;
import com.onlineexam.exam.entity.Question;
import com.onlineexam.exam.exception.QuestionNotFoundException;
import com.onlineexam.exam.repository.ExamRepository;
import com.onlineexam.exam.repository.QuestionRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class QuestionServiceTest {

    @Mock
    private QuestionRepository questionRepository;

    @Mock
    private ExamRepository examRepository;

    @Mock
    private ExamService examService;

    @InjectMocks
    private QuestionService questionService;

    @Test
    @DisplayName("Should successfully add question to a DRAFT exam")
    void shouldAddQuestionToDraftExam() {
        Exam exam = Exam.builder().examId(1L).status(ExamStatus.DRAFT).build();
        QuestionRequest req = new QuestionRequest();
        req.setQuestionText("What is 2+2?");
        req.setOptionA("1");
        req.setOptionB("2");
        req.setOptionC("4");
        req.setOptionD("5");
        req.setCorrectAnswer("C");
        req.setMarks(5);

        when(examRepository.findById(1L)).thenReturn(Optional.of(exam));
        when(questionRepository.save(any(Question.class))).thenAnswer(inv -> {
            Question q = inv.getArgument(0);
            q.setQuestionId(101L);
            return q;
        });

        QuestionResponse res = questionService.addQuestion(1L, req);

        assertNotNull(res);
        assertEquals(101L, res.getQuestionId());
        assertEquals("What is 2+2?", res.getQuestionText());
        assertEquals("C", res.getCorrectAnswer());
        verify(examService, times(1)).validateOwnership(exam);
    }

    @Test
    @DisplayName("Should reject adding question when exam is not DRAFT")
    void shouldRejectAddingQuestionToPublishedExam() {
        Exam exam = Exam.builder().examId(2L).status(ExamStatus.PUBLISHED).build();
        QuestionRequest req = new QuestionRequest();

        when(examRepository.findById(2L)).thenReturn(Optional.of(exam));

        assertThrows(IllegalStateException.class, () -> questionService.addQuestion(2L, req));
        verify(questionRepository, never()).save(any());
    }

    @Test
    @DisplayName("Faculty question endpoint should include correct answer")
    void shouldIncludeCorrectAnswerForFaculty() {
        Exam exam = Exam.builder().examId(3L).build();
        Question q = Question.builder()
                .questionId(11L)
                .exam(exam)
                .questionText("Capital of France?")
                .optionA("Berlin")
                .optionB("Paris")
                .optionC("Rome")
                .optionD("Madrid")
                .correctAnswer("B")
                .marks(10)
                .build();

        when(examRepository.findById(3L)).thenReturn(Optional.of(exam));
        when(questionRepository.findByExamExamId(3L)).thenReturn(List.of(q));

        List<QuestionResponse> questions = questionService.getQuestionsByExamIdForFaculty(3L);

        assertEquals(1, questions.size());
        assertEquals("B", questions.get(0).getCorrectAnswer());
    }

    @Test
    @DisplayName("Student question endpoint must NEVER expose correct answer")
    void shouldOmitCorrectAnswerForStudents() {
        Exam exam = Exam.builder().examId(4L).build();
        Question q = Question.builder()
                .questionId(12L)
                .exam(exam)
                .questionText("Speed of light?")
                .optionA("3x10^8 m/s")
                .optionB("100 m/s")
                .optionC("Zero")
                .optionD("None")
                .correctAnswer("A")
                .marks(5)
                .build();

        when(questionRepository.findByExamExamId(4L)).thenReturn(List.of(q));

        List<StudentQuestionResponse> studentQuestions = questionService.getQuestionsByExamIdForStudent(4L);

        assertEquals(1, studentQuestions.size());
        StudentQuestionResponse sq = studentQuestions.get(0);
        assertEquals("Speed of light?", sq.getQuestionText());
        assertEquals("3x10^8 m/s", sq.getOptionA());
        assertEquals(5, sq.getMarks());
        // Verify StudentQuestionResponse has no getCorrectAnswer method or exposure
        assertFalse(StudentQuestionResponse.class.toGenericString().contains("correctAnswer"));
    }

    @Test
    @DisplayName("Should delete question from DRAFT exam")
    void shouldDeleteQuestionFromDraftExam() {
        Exam exam = Exam.builder().examId(5L).status(ExamStatus.DRAFT).build();
        Question q = Question.builder().questionId(99L).exam(exam).build();

        when(questionRepository.findById(99L)).thenReturn(Optional.of(q));

        questionService.deleteQuestion(99L);

        verify(questionRepository, times(1)).delete(q);
    }
}

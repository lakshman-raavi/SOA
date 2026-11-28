package com.onlineexam.submission.controller;

import com.onlineexam.submission.dto.AnswerResponse;
import com.onlineexam.submission.dto.SaveAnswerRequest;
import com.onlineexam.submission.dto.StartExamResponse;
import com.onlineexam.submission.dto.SubmitExamResponse;
import com.onlineexam.submission.service.SubmissionService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SubmissionControllerTest {

    @Mock
    private SubmissionService submissionService;

    @InjectMocks
    private SubmissionController submissionController;

    @Test
    @DisplayName("Should invoke startExam and return 200 OK")
    void shouldStartExam() {
        StartExamResponse response = StartExamResponse.builder()
                .submissionId(1L)
                .examId(10L)
                .status("IN_PROGRESS")
                .startedAt(LocalDateTime.now())
                .build();

        when(submissionService.startExam(10L)).thenReturn(response);

        ResponseEntity<StartExamResponse> result = submissionController.startExam(10L);

        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        assertEquals(1L, result.getBody().getSubmissionId());
        verify(submissionService, times(1)).startExam(10L);
    }

    @Test
    @DisplayName("Should invoke saveAnswer and return 200 OK")
    void shouldSaveAnswer() {
        SaveAnswerRequest request = new SaveAnswerRequest();
        request.setQuestionId(5L);
        request.setSelectedAnswer("C");

        AnswerResponse response = AnswerResponse.builder().questionId(5L).selectedAnswer("C").build();
        when(submissionService.saveAnswer(1L, request)).thenReturn(response);

        ResponseEntity<AnswerResponse> result = submissionController.saveAnswer(1L, request);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals("C", result.getBody().getSelectedAnswer());
        verify(submissionService, times(1)).saveAnswer(1L, request);
    }

    @Test
    @DisplayName("Should invoke submitExam and return 200 OK")
    void shouldSubmitExam() {
        SubmitExamResponse response = SubmitExamResponse.builder()
                .submissionId(1L)
                .status("SUBMITTED")
                .build();

        when(submissionService.submitExam(1L)).thenReturn(response);

        ResponseEntity<SubmitExamResponse> result = submissionController.submitExam(1L);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals("SUBMITTED", result.getBody().getStatus());
        verify(submissionService, times(1)).submitExam(1L);
    }
}

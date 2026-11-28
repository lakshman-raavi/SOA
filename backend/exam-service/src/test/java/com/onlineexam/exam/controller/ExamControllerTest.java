package com.onlineexam.exam.controller;

import com.onlineexam.exam.dto.ExamRequest;
import com.onlineexam.exam.dto.ExamResponse;
import com.onlineexam.exam.entity.ExamStatus;
import com.onlineexam.exam.service.ExamService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ExamControllerTest {

    @Mock
    private ExamService examService;

    @InjectMocks
    private ExamController examController;

    @Test
    @DisplayName("Should invoke createExam in ExamService and return 201 Created")
    void shouldCreateExam() {
        ExamRequest request = new ExamRequest();
        request.setTitle("Computer Networks");

        ExamResponse response = ExamResponse.builder().examId(1L).title("Computer Networks").build();
        when(examService.createExam(request)).thenReturn(response);

        ResponseEntity<ExamResponse> result = examController.createExam(request);

        assertEquals(HttpStatus.CREATED, result.getStatusCode());
        assertEquals(response, result.getBody());
        verify(examService, times(1)).createExam(request);
    }

    @Test
    @DisplayName("Should return all exams with 200 OK")
    void shouldGetAllExams() {
        ExamResponse e1 = ExamResponse.builder().examId(1L).build();
        when(examService.getAllExams()).thenReturn(List.of(e1));

        ResponseEntity<List<ExamResponse>> result = examController.getAllExams();

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals(1, result.getBody().size());
        verify(examService, times(1)).getAllExams();
    }

    @Test
    @DisplayName("Should publish exam and return 200 OK")
    void shouldPublishExam() {
        doNothing().when(examService).publishExam(5L);

        ResponseEntity<Void> result = examController.publishExam(5L);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        verify(examService, times(1)).publishExam(5L);
    }

    @Test
    @DisplayName("Should return internal evaluation data for evaluation service")
    void shouldReturnInternalEvaluationData() {
        Map<String, Object> data = Map.of("examId", 10L, "totalMarks", 100);
        when(examService.getInternalEvaluationData(10L)).thenReturn(data);

        ResponseEntity<Map<String, Object>> result = examController.getInternalEvaluationData(10L);

        assertEquals(HttpStatus.OK, result.getStatusCode());
        assertEquals(10L, result.getBody().get("examId"));
    }
}

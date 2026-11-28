package com.onlineexam.evaluation.controller;

import com.onlineexam.evaluation.dto.EvaluationRequest;
import com.onlineexam.evaluation.dto.EvaluationResponse;
import com.onlineexam.evaluation.service.EvaluationService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EvaluationControllerTest {

    @Mock
    private EvaluationService evaluationService;

    @InjectMocks
    private EvaluationController evaluationController;

    @Test
    @DisplayName("Should invoke triggerEvaluation and return 200 OK")
    void shouldTriggerEvaluation() {
        EvaluationRequest req = new EvaluationRequest();
        req.setSubmissionId(1L);
        doNothing().when(evaluationService).evaluateSubmission(req);

        ResponseEntity<Void> response = evaluationController.triggerEvaluation(req);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        verify(evaluationService, times(1)).evaluateSubmission(req);
    }

    @Test
    @DisplayName("Should get evaluation by submissionId")
    void shouldGetEvaluation() {
        EvaluationResponse evalRes = EvaluationResponse.builder()
                .submissionId(1L)
                .score(new BigDecimal("90.00"))
                .resultStatus("PASS")
                .build();

        when(evaluationService.getEvaluation(1L)).thenReturn(evalRes);

        ResponseEntity<EvaluationResponse> response = evaluationController.getEvaluation(1L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals("PASS", response.getBody().getResultStatus());
        verify(evaluationService, times(1)).getEvaluation(1L);
    }

    @Test
    @DisplayName("Should return all evaluations for admin")
    void shouldGetAllEvaluations() {
        EvaluationResponse evalRes = EvaluationResponse.builder().submissionId(2L).build();
        when(evaluationService.getAllEvaluations()).thenReturn(List.of(evalRes));

        ResponseEntity<List<EvaluationResponse>> response = evaluationController.getAllEvaluations();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(1, response.getBody().size());
        verify(evaluationService, times(1)).getAllEvaluations();
    }
}

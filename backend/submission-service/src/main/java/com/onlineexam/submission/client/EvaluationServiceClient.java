package com.onlineexam.submission.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;

// Fallback or disable during phase 4 since eval service isn't ready
@FeignClient(name = "EVALUATION-SERVICE", path = "/api/evaluations", url = "${evaluation.service.url:}")
public interface EvaluationServiceClient {
    
    @PostMapping("/evaluate")
    void triggerEvaluation(@RequestBody EvaluationRequest request, @RequestHeader("Authorization") String token);
}

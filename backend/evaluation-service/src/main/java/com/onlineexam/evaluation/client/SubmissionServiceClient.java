package com.onlineexam.evaluation.client;

import com.onlineexam.evaluation.dto.SubmissionData;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "SUBMISSION-SERVICE", path = "/api/submissions")
public interface SubmissionServiceClient {

    // Ideally an internal endpoint, using standard one for simplicity or we can map an internal one
    @GetMapping("/internal/{submissionId}/evaluation-data")
    SubmissionData getSubmissionEvaluationData(@PathVariable("submissionId") Long submissionId, @RequestHeader("Authorization") String token);
}

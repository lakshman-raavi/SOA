package com.onlineexam.evaluation.client;

import com.onlineexam.evaluation.dto.ExamData;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "EXAM-SERVICE", path = "/api/exams")
public interface ExamServiceClient {

    @GetMapping("/internal/{examId}/evaluation-data")
    ExamData getExamEvaluationData(@PathVariable("examId") Long examId, @RequestHeader("Authorization") String token);
}

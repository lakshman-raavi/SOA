package com.onlineexam.submission.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;

@FeignClient(name = "EXAM-SERVICE", path = "/api/exams")
public interface ExamServiceClient {

    @GetMapping("/{examId}/availability")
    ExamAvailabilityDTO getExamAvailability(@PathVariable("examId") Long examId, @RequestHeader("Authorization") String token);

    @GetMapping("/{examId}/registration-status")
    RegistrationStatusDTO getRegistrationStatus(@PathVariable("examId") Long examId, @RequestHeader("Authorization") String token);
}

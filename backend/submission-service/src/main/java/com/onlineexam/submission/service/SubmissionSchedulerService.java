package com.onlineexam.submission.service;

import com.onlineexam.submission.entity.Submission;
import com.onlineexam.submission.entity.SubmissionStatus;
import com.onlineexam.submission.repository.SubmissionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SubmissionSchedulerService {

    private final SubmissionRepository submissionRepository;
    private final SubmissionService submissionService;

    // Run every 10 seconds
    @Scheduled(fixedRate = 10000)
    @Transactional
    public void checkAndExpireSubmissions() {
        LocalDateTime now = LocalDateTime.now();
        List<Submission> expiredSubmissions = submissionRepository.findByStatusAndExpiresAtBefore(SubmissionStatus.IN_PROGRESS, now);
        
        for (Submission sub : expiredSubmissions) {
            try {
                submissionService.expireSubmission(sub);
            } catch (Exception e) {
                log.error("Failed to expire submission {}", sub.getSubmissionId(), e);
            }
        }
    }
}

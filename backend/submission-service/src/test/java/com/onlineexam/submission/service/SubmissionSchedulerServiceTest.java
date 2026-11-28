package com.onlineexam.submission.service;

import com.onlineexam.submission.entity.Submission;
import com.onlineexam.submission.entity.SubmissionStatus;
import com.onlineexam.submission.repository.SubmissionRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SubmissionSchedulerServiceTest {

    @Mock
    private SubmissionRepository submissionRepository;

    @Mock
    private SubmissionService submissionService;

    @InjectMocks
    private SubmissionSchedulerService schedulerService;

    @Test
    @DisplayName("Should detect expired in-progress submissions and trigger expiration")
    void shouldFindAndExpireSubmissions() {
        Submission s1 = Submission.builder().submissionId(101L).build();
        Submission s2 = Submission.builder().submissionId(102L).build();

        when(submissionRepository.findByStatusAndExpiresAtBefore(eq(SubmissionStatus.IN_PROGRESS), any(LocalDateTime.class)))
                .thenReturn(List.of(s1, s2));

        schedulerService.checkAndExpireSubmissions();

        verify(submissionService, times(1)).expireSubmission(s1);
        verify(submissionService, times(1)).expireSubmission(s2);
    }
}

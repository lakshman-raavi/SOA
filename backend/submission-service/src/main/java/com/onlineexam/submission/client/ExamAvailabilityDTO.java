package com.onlineexam.submission.client;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ExamAvailabilityDTO {
    private Long examId;
    private String status;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private Integer duration;
    private boolean available;
}

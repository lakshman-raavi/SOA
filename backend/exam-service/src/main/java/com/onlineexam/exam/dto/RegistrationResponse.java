package com.onlineexam.exam.dto;

import lombok.Builder;
import lombok.Data;

@Data
@Builder
public class RegistrationResponse {
    private Long examId;
    private Long studentId;
    private boolean registered;
    private String status;
}

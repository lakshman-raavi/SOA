package com.onlineexam.submission.client;

import lombok.Data;

@Data
public class RegistrationStatusDTO {
    private Long examId;
    private boolean registered;
    private String status;
}

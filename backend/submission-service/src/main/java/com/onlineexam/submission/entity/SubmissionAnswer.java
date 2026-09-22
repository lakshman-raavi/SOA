package com.onlineexam.submission.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "submission_answers", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"submission_id", "question_id"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SubmissionAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long answerId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submission_id", nullable = false)
    private Submission submission;

    @Column(nullable = false)
    private Long questionId;

    @Column(nullable = false)
    private String selectedAnswer;
}

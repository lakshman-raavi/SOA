package com.onlineexam.submission.repository;

import com.onlineexam.submission.entity.SubmissionAnswer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface SubmissionAnswerRepository extends JpaRepository<SubmissionAnswer, Long> {
    Optional<SubmissionAnswer> findBySubmissionSubmissionIdAndQuestionId(Long submissionId, Long questionId);
}

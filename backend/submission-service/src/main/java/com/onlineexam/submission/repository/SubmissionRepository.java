package com.onlineexam.submission.repository;

import com.onlineexam.submission.entity.Submission;
import com.onlineexam.submission.entity.SubmissionStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Optional<Submission> findByExamIdAndStudentId(Long examId, Long studentId);
    boolean existsByExamIdAndStudentId(Long examId, Long studentId);
    List<Submission> findByStudentId(Long studentId);
    List<Submission> findByStatusAndExpiresAtBefore(SubmissionStatus status, LocalDateTime currentTime);
}

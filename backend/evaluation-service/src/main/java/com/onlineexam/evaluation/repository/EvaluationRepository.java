package com.onlineexam.evaluation.repository;

import com.onlineexam.evaluation.entity.Evaluation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {
    Optional<Evaluation> findBySubmissionId(Long submissionId);
    List<Evaluation> findByStudentId(Long studentId);
    List<Evaluation> findByExamId(Long examId);
}

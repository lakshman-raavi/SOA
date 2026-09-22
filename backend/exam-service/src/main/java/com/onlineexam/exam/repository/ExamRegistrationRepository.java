package com.onlineexam.exam.repository;

import com.onlineexam.exam.entity.ExamRegistration;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ExamRegistrationRepository extends JpaRepository<ExamRegistration, Long> {
    List<ExamRegistration> findByStudentId(Long studentId);
    List<ExamRegistration> findByExamExamId(Long examId);
    boolean existsByExamExamIdAndStudentId(Long examId, Long studentId);
    Optional<ExamRegistration> findByExamExamIdAndStudentId(Long examId, Long studentId);
}

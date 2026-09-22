package com.onlineexam.exam.repository;

import com.onlineexam.exam.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {
    List<Question> findByExamExamId(Long examId);
}

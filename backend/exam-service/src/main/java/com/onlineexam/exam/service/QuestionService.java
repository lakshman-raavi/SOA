package com.onlineexam.exam.service;

import com.onlineexam.exam.dto.QuestionRequest;
import com.onlineexam.exam.dto.QuestionResponse;
import com.onlineexam.exam.dto.StudentQuestionResponse;
import com.onlineexam.exam.entity.Exam;
import com.onlineexam.exam.entity.ExamStatus;
import com.onlineexam.exam.entity.Question;
import com.onlineexam.exam.exception.ExamNotFoundException;
import com.onlineexam.exam.exception.QuestionNotFoundException;
import com.onlineexam.exam.repository.ExamRepository;
import com.onlineexam.exam.repository.QuestionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final ExamRepository examRepository;
    private final ExamService examService;

    @Transactional
    public QuestionResponse addQuestion(Long examId, QuestionRequest request) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found"));

        examService.validateOwnership(exam);

        if (exam.getStatus() != ExamStatus.DRAFT) {
            throw new IllegalStateException("Can only add questions to DRAFT exams");
        }

        Question question = Question.builder()
                .exam(exam)
                .questionText(request.getQuestionText())
                .optionA(request.getOptionA())
                .optionB(request.getOptionB())
                .optionC(request.getOptionC())
                .optionD(request.getOptionD())
                .correctAnswer(request.getCorrectAnswer())
                .marks(request.getMarks())
                .build();

        question = questionRepository.save(question);
        log.info("Question {} added to exam {}", question.getQuestionId(), examId);
        return mapToResponse(question);
    }

    public List<QuestionResponse> getQuestionsByExamIdForFaculty(Long examId) {
        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ExamNotFoundException("Exam not found"));
        examService.validateOwnership(exam);
        return questionRepository.findByExamExamId(examId).stream().map(this::mapToResponse).collect(Collectors.toList());
    }
    
    public List<StudentQuestionResponse> getQuestionsByExamIdForStudent(Long examId) {
        // Assume check registration is done at controller/service level elsewhere
        return questionRepository.findByExamExamId(examId).stream().map(this::mapToStudentResponse).collect(Collectors.toList());
    }

    @Transactional
    public QuestionResponse updateQuestion(Long questionId, QuestionRequest request) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new QuestionNotFoundException("Question not found"));
        
        examService.validateOwnership(question.getExam());

        if (question.getExam().getStatus() != ExamStatus.DRAFT) {
            throw new IllegalStateException("Can only edit questions of DRAFT exams");
        }

        question.setQuestionText(request.getQuestionText());
        question.setOptionA(request.getOptionA());
        question.setOptionB(request.getOptionB());
        question.setOptionC(request.getOptionC());
        question.setOptionD(request.getOptionD());
        question.setCorrectAnswer(request.getCorrectAnswer());
        question.setMarks(request.getMarks());

        question = questionRepository.save(question);
        log.info("Question updated: {}", questionId);
        return mapToResponse(question);
    }

    @Transactional
    public void deleteQuestion(Long questionId) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new QuestionNotFoundException("Question not found"));
        
        examService.validateOwnership(question.getExam());

        if (question.getExam().getStatus() != ExamStatus.DRAFT) {
            throw new IllegalStateException("Can only delete questions of DRAFT exams");
        }

        questionRepository.delete(question);
        log.info("Question deleted: {}", questionId);
    }

    public QuestionResponse mapToResponse(Question question) {
        return QuestionResponse.builder()
                .questionId(question.getQuestionId())
                .examId(question.getExam().getExamId())
                .questionText(question.getQuestionText())
                .optionA(question.getOptionA())
                .optionB(question.getOptionB())
                .optionC(question.getOptionC())
                .optionD(question.getOptionD())
                .correctAnswer(question.getCorrectAnswer())
                .marks(question.getMarks())
                .build();
    }

    private StudentQuestionResponse mapToStudentResponse(Question question) {
        return StudentQuestionResponse.builder()
                .questionId(question.getQuestionId())
                .examId(question.getExam().getExamId())
                .questionText(question.getQuestionText())
                .optionA(question.getOptionA())
                .optionB(question.getOptionB())
                .optionC(question.getOptionC())
                .optionD(question.getOptionD())
                .marks(question.getMarks())
                .build();
    }
}

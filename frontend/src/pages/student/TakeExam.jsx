import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { submissionService } from '../../services/submissionService';
import { examService } from '../../services/examService';
import ExamHeader from '../../components/student/ExamHeader';
import QuestionCard from '../../components/student/QuestionCard';
import QuestionNavigator from '../../components/student/QuestionNavigator';
import ExamProgress from '../../components/student/ExamProgress';
import SubmitExamDialog from '../../components/student/SubmitExamDialog';
import Button from '../../components/common/Button';

const TakeExam = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    
    const [submission, setSubmission] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [answers, setAnswers] = useState({}); // questionId -> selectedAnswer
    
    const [currentIndex, setCurrentIndex] = useState(0);
    const [saveStatus, setSaveStatus] = useState(""); // saving, saved, error
    
    const [showSubmitDialog, setShowSubmitDialog] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const initialized = useRef(false);

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        const initializeExam = async () => {
            try {
                // First try to load questions
                const qList = await examService.getQuestionsForStudent(examId);
                setQuestions(qList);

                let currentSub = null;
                try {
                    currentSub = await submissionService.startExam(examId);
                } catch (e) {
                    if (e.response?.status === 409) {
                        const mySubs = await submissionService.getMySubmissions();
                        currentSub = mySubs.find(s => s.examId === parseInt(examId) && s.status === 'IN_PROGRESS');
                        
                        if (!currentSub) {
                            const completed = mySubs.find(s => s.examId === parseInt(examId) && (s.status === 'SUBMITTED' || s.status === 'EXPIRED'));
                            if (completed) {
                                navigate(`/student/results/${completed.submissionId}`);
                                return; // Stop execution
                            }
                            throw new Error("Could not find active submission.");
                        }
                        
                        // Load existing answers
                        const details = await submissionService.getSubmissionDetails(currentSub.submissionId);
                        const answerMap = {};
                        if (details.answers) {
                            details.answers.forEach(a => {
                                answerMap[a.questionId] = a.selectedAnswer;
                            });
                        }
                        setAnswers(answerMap);
                    } else {
                        throw e;
                    }
                }
                
                setSubmission(currentSub);
            } catch (err) {
                setError(err.response?.data?.message || err.message || "Failed to start exam. Check availability and registration.");
            } finally {
                setLoading(false);
            }
        };
        
        initializeExam();
    }, [examId]);

    const handleAnswerSelect = async (selectedOption) => {
        if (!submission || isSubmitting) return;
        
        const questionId = questions[currentIndex].questionId;
        
        // Optimistic UI update
        setAnswers(prev => ({ ...prev, [questionId]: selectedOption }));
        setSaveStatus("saving");
        
        try {
            await submissionService.saveAnswer(submission.submissionId, questionId, selectedOption);
            setSaveStatus("saved");
        } catch (err) {
            setSaveStatus("error");
        }
    };

    const handleTimeout = () => {
        if (!isSubmitting && submission) {
            executeSubmit();
        }
    };

    const executeSubmit = async () => {
        setIsSubmitting(true);
        try {
            await submissionService.submitExam(submission.submissionId);
            navigate(`/student/submissions/${submission.submissionId}`);
        } catch (err) {
            setError(err.response?.data?.message || "Failed to submit exam.");
            setIsSubmitting(false);
            setShowSubmitDialog(false);
        }
    };

    if (loading) return <div className="text-center mt-4">Starting Exam...</div>;
    if (error) return <div className="text-center mt-4 text-error card"><h3>Error</h3><p>{error}</p></div>;
    if (!questions.length) return <div className="text-center mt-4">No questions available for this exam.</div>;

    const currentQuestion = questions[currentIndex];
    const answeredCount = Object.keys(answers).length;

    // Convert answers map index array for QuestionNavigator
    const navigatorAnswers = questions.map(q => answers[q.questionId] || null);

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <ExamHeader 
                title={`Exam: ${submission.examId}`} // Would ideally have exam title
                expiresAt={submission.expiresAt} 
                onExpire={handleTimeout} 
            />

            <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap-reverse' }}>
                <div style={{ flex: '1 1 300px' }}>
                    <ExamProgress answeredCount={answeredCount} total={questions.length} />
                    <QuestionCard 
                        question={currentQuestion} 
                        index={currentIndex} 
                        total={questions.length} 
                        selectedAnswer={answers[currentQuestion.questionId]}
                        onAnswerSelect={handleAnswerSelect}
                        saveStatus={saveStatus}
                    />
                    
                    <div className="mt-4" style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Button 
                            variant="secondary" 
                            disabled={currentIndex === 0}
                            onClick={() => { setCurrentIndex(c => c - 1); setSaveStatus(""); }}
                        >
                            Previous
                        </Button>
                        
                        {currentIndex < questions.length - 1 ? (
                            <Button 
                                variant="secondary"
                                onClick={() => { setCurrentIndex(c => c + 1); setSaveStatus(""); }}
                            >
                                Next
                            </Button>
                        ) : (
                            <Button 
                                variant="primary"
                                onClick={() => setShowSubmitDialog(true)}
                            >
                                Submit Exam
                            </Button>
                        )}
                    </div>
                </div>

                <div>
                    <QuestionNavigator 
                        total={questions.length} 
                        currentIndex={currentIndex} 
                        answers={navigatorAnswers}
                        onNavigate={(idx) => { setCurrentIndex(idx); setSaveStatus(""); }}
                    />
                </div>
            </div>

            <SubmitExamDialog 
                isOpen={showSubmitDialog}
                answeredCount={answeredCount}
                total={questions.length}
                isSubmitting={isSubmitting}
                onConfirm={executeSubmit}
                onCancel={() => setShowSubmitDialog(false)}
            />
        </div>
    );
};

export default TakeExam;

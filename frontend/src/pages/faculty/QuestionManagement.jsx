import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import QuestionCard from '../../components/faculty/QuestionCard';
import DeleteQuestionDialog from '../../components/faculty/DeleteQuestionDialog';
import EmptyState from '../../components/common/EmptyState';

const QuestionManagement = () => {
    const { examId } = useParams();
    const [exam, setExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const loadData = async () => {
        try {
            setError('');
            const [examData, qData] = await Promise.all([
                examService.getExamById(examId),
                examService.getQuestionsForFaculty(examId),
            ]);
            setExam(examData);
            setQuestions(qData);
        } catch (err) {
            const status = err.response?.status;
            if (status === 403) setError('You do not have permission to manage this exam\'s questions.');
            else if (status === 404) setError('Exam not found.');
            else setError(err.response?.data?.message || 'Failed to load questions.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadData(); }, [examId]);

    const handleDeleteConfirm = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        try {
            await examService.deleteQuestion(deleteTarget.questionId);
            setDeleteTarget(null);
            await loadData();
        } catch (err) {
            const status = err.response?.status;
            const msg = err.response?.data?.message
                || (status === 403 ? 'You do not have permission to delete this question.' : null)
                || (status === 409 ? 'This question cannot be deleted in the current exam state.' : null)
                || 'Failed to delete question. Please try again.';
            setError(msg);
            setDeleteTarget(null);
        } finally {
            setIsDeleting(false);
        }
    };

    if (loading) return <div className="text-center mt-4">Loading questions...</div>;

    return (
        <div>
            <PageHeader
                title={`Questions — ${exam?.title || '...'}`}
                action={
                    <Link to={`/faculty/exams/${examId}/questions/create`} className="btn btn-primary">
                        + Add Question
                    </Link>
                }
            />
            <div style={{ marginBottom: '1rem' }}>
                <Link to={`/faculty/exams/${examId}`} className="btn btn-secondary btn-sm">← Back to Exam</Link>
            </div>

            {error && (
                <div style={{ padding: '0.75rem', background: '#fee2e2', borderRadius: '6px', color: 'var(--error-color)', marginBottom: '1rem' }}>
                    {error}
                    <button className="btn btn-secondary btn-sm" style={{ marginLeft: '1rem' }} onClick={loadData}>Retry</button>
                </div>
            )}

            {questions.length === 0 ? (
                <EmptyState
                    title="No questions yet"
                    message="No questions have been added to this exam."
                    action={<Link to={`/faculty/exams/${examId}/questions/create`} className="btn btn-primary">+ Add Question</Link>}
                />
            ) : (
                <>
                    <p className="text-secondary" style={{ marginBottom: '1rem' }}>
                        {questions.length} question{questions.length !== 1 ? 's' : ''} · Total marks from questions: {questions.reduce((sum, q) => sum + q.marks, 0)}
                    </p>
                    {questions.map((q, idx) => (
                        <QuestionCard
                            key={q.questionId}
                            question={q}
                            index={idx}
                            examId={examId}
                            onDelete={setDeleteTarget}
                        />
                    ))}
                    <div className="mt-4" style={{ textAlign: 'center' }}>
                        <Link to={`/faculty/exams/${examId}/questions/create`} className="btn btn-primary">+ Add Question</Link>
                    </div>
                </>
            )}

            <DeleteQuestionDialog
                isOpen={!!deleteTarget}
                isDeleting={isDeleting}
                onConfirm={handleDeleteConfirm}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
};

export default QuestionManagement;

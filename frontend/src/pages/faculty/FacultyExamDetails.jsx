import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamStatusBadge from '../../components/faculty/ExamStatusBadge';
import PublishExamDialog from '../../components/faculty/PublishExamDialog';

const FacultyExamDetails = () => {
    const { examId } = useParams();
    const [exam, setExam] = useState(null);
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showPublish, setShowPublish] = useState(false);
    const [isPublishing, setIsPublishing] = useState(false);

    const loadExam = async () => {
        try {
            setError('');
            const [examData, qData] = await Promise.all([
                examService.getExamById(examId),
                examService.getQuestionsForFaculty(examId).catch(() => []),
            ]);
            setExam(examData);
            setQuestions(qData);
        } catch (err) {
            const status = err.response?.status;
            if (status === 403) setError('You do not have permission to view this exam.');
            else if (status === 404) setError('Exam not found.');
            else setError(err.response?.data?.message || 'Failed to load exam details.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { loadExam(); }, [examId]);

    const handlePublish = async () => {
        setIsPublishing(true);
        try {
            await examService.publishExam(examId);
            setShowPublish(false);
            await loadExam();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to publish exam.');
            setShowPublish(false);
        } finally {
            setIsPublishing(false);
        }
    };

    if (loading) return <div className="text-center mt-4">Loading exam details...</div>;
    if (error && !exam) return (
        <div className="card mt-4" style={{ padding: '2rem', textAlign: 'center', color: 'var(--error-color)' }}>
            <h3>{error}</h3>
            <Link to="/faculty/exams" className="btn btn-secondary" style={{ marginTop: '1rem' }}>Back to Exams</Link>
        </div>
    );

    const isDraft = exam?.status === 'DRAFT';
    const isEditable = isDraft;

    return (
        <div>
            <PageHeader title={exam.title} />

            {error && (
                <div style={{ padding: '0.75rem', background: '#fee2e2', borderRadius: '6px', color: 'var(--error-color)', marginBottom: '1rem' }}>
                    {error}
                </div>
            )}

            <div className="card" style={{ marginBottom: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                    <ExamStatusBadge status={exam.status} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                    <div><strong>Duration:</strong> {exam.duration} minutes</div>
                    <div><strong>Total Marks:</strong> {exam.totalMarks}</div>
                    <div><strong>Start:</strong> {new Date(exam.startTime).toLocaleString()}</div>
                    <div><strong>End:</strong> {new Date(exam.endTime).toLocaleString()}</div>
                </div>

                {exam.description && (
                    <p className="mt-4 text-secondary">{exam.description}</p>
                )}
            </div>

            {/* Info row */}
            <div className="card" style={{ display: 'flex', gap: '2rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <div><strong>Questions:</strong> {questions.length}</div>
            </div>

            {/* Warning if draft with no questions */}
            {isDraft && questions.length === 0 && (
                <div style={{ padding: '0.75rem 1rem', background: '#fffbeb', border: '1px solid #fcd34d', borderRadius: '6px', marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>⚠ This exam does not contain any questions.</span>
                    <Link to={`/faculty/exams/${examId}/questions`} className="btn btn-secondary btn-sm">Manage Questions</Link>
                </div>
            )}

            {/* Action buttons */}
            <div className="card" style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                {isEditable && (
                    <Link to={`/faculty/exams/${examId}/edit`} className="btn btn-secondary">Edit Exam</Link>
                )}
                <Link to={`/faculty/exams/${examId}/questions`} className="btn btn-secondary">Manage Questions</Link>
                <Link to={`/faculty/exams/${examId}/results`} className="btn btn-secondary">Results</Link>

                {isDraft && (
                    <button className="btn btn-primary" onClick={() => setShowPublish(true)}>
                        Publish Exam
                    </button>
                )}
            </div>

            <PublishExamDialog
                isOpen={showPublish}
                isPublishing={isPublishing}
                onConfirm={handlePublish}
                onCancel={() => setShowPublish(false)}
            />
        </div>
    );
};

export default FacultyExamDetails;

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamStatusBadge from '../../components/faculty/ExamStatusBadge';

const AdminExamDetails = () => {
    const { examId } = useParams();
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                const data = await examService.getExamById(examId);
                setExam(data);
                setError(null);
            } catch (err) {
                console.error(err);
                if (err.response?.status === 404) {
                    setError('Exam not found.');
                } else if (err.response?.status === 403) {
                    setError('You do not have permission to view this exam.');
                } else {
                    setError('Failed to load exam details.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchDetails();
    }, [examId]);

    if (loading) return <div className="text-center mt-4">Loading exam details...</div>;
    
    if (error) {
        return (
            <div>
                <PageHeader title="Exam Details" />
                <div style={{ marginBottom: '1rem' }}>
                    <Link to="/admin/exams" className="btn btn-secondary btn-sm">← Back to Exams</Link>
                </div>
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    if (!exam) return null;

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <PageHeader title="Exam Details" />
            <div style={{ marginBottom: '1.5rem' }}>
                <Link to="/admin/exams" className="btn btn-secondary btn-sm">← Back to Exams</Link>
            </div>

            <div className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '2rem' }}>
                    <div>
                        <h2 style={{ margin: '0 0 0.5rem 0' }}>{exam.title}</h2>
                        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>ID: {exam.examId}</p>
                    </div>
                    <ExamStatusBadge status={exam.status} />
                </div>

                {exam.description && (
                    <div style={{ marginBottom: '2rem', padding: '1rem', backgroundColor: 'var(--bg-color)', borderRadius: '6px' }}>
                        <h4 style={{ margin: '0 0 0.5rem 0', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Description</h4>
                        <p style={{ margin: 0 }}>{exam.description}</p>
                    </div>
                )}

                <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Created By (Faculty ID)
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{exam.createdBy || 'Unknown'}</div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Duration
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{exam.duration} minutes</div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Total Marks
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{exam.totalMarks}</div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Schedule
                        </label>
                        <div style={{ fontSize: '1rem' }}>
                            <div><strong>Start:</strong> {new Date(exam.startTime).toLocaleString()}</div>
                            <div style={{ marginTop: '0.25rem' }}><strong>End:</strong> {new Date(exam.endTime).toLocaleString()}</div>
                        </div>
                    </div>
                </div>
            </div>
            
            <div className="card mt-4 p-4 text-center">
                <h4 style={{ marginBottom: '1rem' }}>Result Verification</h4>
                <p className="text-secondary" style={{ marginBottom: '1.5rem', maxWidth: '500px', margin: '0 auto 1.5rem' }}>
                    Use the system-wide results monitoring to view student submissions for this exam.
                </p>
                <Link to={`/admin/results?examId=${exam.examId}`} className="btn btn-primary">Go to Results Monitoring</Link>
            </div>
        </div>
    );
};

export default AdminExamDetails;

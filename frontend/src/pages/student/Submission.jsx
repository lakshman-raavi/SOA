import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { submissionService } from '../../services/submissionService';
import PageHeader from '../../components/layout/PageHeader';

const Submission = () => {
    const { submissionId } = useParams();
    const [sub, setSub] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const data = await submissionService.getSubmissionDetails(submissionId);
                setSub(data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [submissionId]);

    if (loading) return <div>Loading submission details...</div>;
    if (!sub) return <div>Submission not found.</div>;

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <div className="card text-center" style={{ padding: '3rem 2rem' }}>
                <h1 style={{ color: 'var(--success-color)', fontSize: '4rem', margin: 0 }}>✓</h1>
                <h2>Exam Submitted Successfully</h2>
                <p className="text-secondary mt-4">
                    Your exam has been successfully submitted and is now being processed by the Evaluation Service.
                </p>

                <div className="mt-4" style={{ textAlign: 'left', background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px' }}>
                    <p><strong>Submission ID:</strong> {sub.id}</p>
                    <p><strong>Exam ID:</strong> {sub.examId}</p>
                    <p><strong>Status:</strong> {sub.status}</p>
                    <p><strong>Submitted At:</strong> {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : 'N/A'}</p>
                </div>

                <div className="mt-4 pt-4" style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to={`/student/results/${sub.id}`} className="btn btn-primary">
                        View Results
                    </Link>
                    <Link to="/student/my-exams" className="btn btn-secondary">
                        Back to My Exams
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Submission;

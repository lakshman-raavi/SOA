import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { evaluationService } from '../../services/evaluationService';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/common/Badge';

const AdminResultDetails = () => {
    const { submissionId } = useParams();
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchResult = async () => {
            try {
                setLoading(true);
                const data = await evaluationService.getResult(submissionId);
                setResult(data);
                setError(null);
            } catch (err) {
                console.error(err);
                if (err.response?.status === 404) {
                    setError('Result not found for the given Submission ID.');
                } else if (err.response?.status === 403) {
                    setError('You do not have permission to view this result.');
                } else {
                    setError('Failed to load result details.');
                }
            } finally {
                setLoading(false);
            }
        };
        fetchResult();
    }, [submissionId]);

    if (loading) return <div className="text-center mt-4">Loading result details...</div>;

    if (error) {
        return (
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <PageHeader title="Result Details" />
                <div style={{ marginBottom: '1rem' }}>
                    <Link to="/admin/results" className="btn btn-secondary btn-sm">← Back to Search</Link>
                </div>
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    if (!result) return null;

    const isPass = result.resultStatus === 'PASS';

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <PageHeader title="Result Details" />
            <div style={{ marginBottom: '1.5rem' }}>
                <Link to="/admin/results" className="btn btn-secondary btn-sm">← Back to Search</Link>
            </div>

            <div className="card text-center mb-4" style={{ padding: '2.5rem' }}>
                <div style={{ marginBottom: '1rem' }}>
                    <span style={{ 
                        display: 'inline-block',
                        padding: '0.5rem 1.5rem',
                        borderRadius: '999px',
                        fontSize: '1.5rem',
                        fontWeight: 'bold',
                        color: 'white',
                        backgroundColor: isPass ? 'var(--success-color)' : 'var(--danger-color)'
                    }}>
                        {result.resultStatus}
                    </span>
                </div>
                <div style={{ fontSize: '3rem', fontWeight: 'bold', color: 'var(--primary-color)', margin: '1rem 0' }}>
                    {result.score} / {result.totalMarks}
                </div>
                <div style={{ fontSize: '1.5rem', color: 'var(--text-secondary)' }}>
                    {result.percentage}%
                </div>
            </div>

            <div className="card">
                <h3 style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem' }}>
                    Evaluation Metadata
                </h3>
                
                <div className="grid" style={{ gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Submission ID
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{result.submissionId}</div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Evaluation ID
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{result.evaluationId}</div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Student ID
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{result.studentId}</div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Exam ID
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>
                            <Link to={`/admin/exams/${result.examId}`} style={{ color: 'var(--primary-color)', textDecoration: 'none', fontWeight: '500' }}>
                                {result.examId}
                            </Link>
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Evaluation Status
                        </label>
                        <div>
                            <Badge variant={result.evaluationStatus === 'EVALUATED' ? 'success' : 'warning'}>
                                {result.evaluationStatus}
                            </Badge>
                        </div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Evaluated At
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>
                            {result.evaluatedAt ? new Date(result.evaluatedAt).toLocaleString() : 'N/A'}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminResultDetails;

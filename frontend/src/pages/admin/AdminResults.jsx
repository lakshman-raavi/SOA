import { useState, useEffect } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader';
import { evaluationService } from '../../services/evaluationService';
import Badge from '../../components/common/Badge';

const AdminResults = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const examIdFilter = searchParams.get('examId');

    const [submissionId, setSubmissionId] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const loadResults = async () => {
            try {
                let data;
                if (examIdFilter) {
                    data = await evaluationService.getEvaluationsByExam(examIdFilter);
                } else {
                    data = await evaluationService.getAllEvaluations();
                }
                setResults(data);
            } catch (err) {
                console.error("Failed to load results", err);
                setError("Failed to load results.");
            } finally {
                setLoading(false);
            }
        };
        loadResults();
    }, [examIdFilter]);

    const handleSearch = (e) => {
        e.preventDefault();
        if (submissionId.trim()) {
            navigate(`/admin/results/${submissionId.trim()}`);
        }
    };

    return (
        <div>
            <PageHeader title="Results Monitoring" />

            <div className="card mb-4">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0 }}>View Specific Result</h4>
                    <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
                        <input 
                            type="text" 
                            className="form-control" 
                            style={{ width: '250px' }}
                            placeholder="Enter Submission ID (e.g. 1)"
                            value={submissionId}
                            onChange={(e) => setSubmissionId(e.target.value)}
                            required
                        />
                        <button type="submit" className="btn btn-primary">Search</button>
                    </form>
                </div>
            </div>

            <div className="card p-0" style={{ overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--bg-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ margin: 0 }}>
                        {examIdFilter ? `Evaluations for Exam #${examIdFilter}` : 'All System Evaluations'}
                    </h4>
                    {examIdFilter && (
                        <Link to="/admin/results" className="btn btn-sm btn-secondary">
                            Clear Filter
                        </Link>
                    )}
                </div>
                
                {loading ? (
                    <div className="text-center p-4">Loading results...</div>
                ) : error ? (
                    <div className="text-center p-4 text-error">{error}</div>
                ) : results.length === 0 ? (
                    <div className="text-center p-4 text-secondary">No evaluation results found in the system.</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
                                    <th style={{ padding: '1rem' }}>Eval ID</th>
                                    <th style={{ padding: '1rem' }}>Sub ID</th>
                                    <th style={{ padding: '1rem' }}>Student ID</th>
                                    <th style={{ padding: '1rem' }}>Exam ID</th>
                                    <th style={{ padding: '1rem' }}>Score</th>
                                    <th style={{ padding: '1rem' }}>Status</th>
                                    <th style={{ padding: '1rem' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map(res => (
                                    <tr key={res.evaluationId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem', fontWeight: '500' }}>#{res.evaluationId}</td>
                                        <td style={{ padding: '1rem' }}>{res.submissionId}</td>
                                        <td style={{ padding: '1rem' }}>{res.studentId}</td>
                                        <td style={{ padding: '1rem' }}>{res.examId}</td>
                                        <td style={{ padding: '1rem' }}>
                                            {res.score} / {res.totalMarks} ({res.percentage}%)
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <Badge variant={res.resultStatus === 'PASS' ? 'success' : 'error'}>
                                                {res.resultStatus || res.evaluationStatus}
                                            </Badge>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <Link to={`/admin/results/${res.submissionId}`} className="btn btn-secondary btn-sm">
                                                View
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminResults;

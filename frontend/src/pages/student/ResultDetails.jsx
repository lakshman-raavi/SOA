import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { evaluationService } from '../../services/evaluationService';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/common/Badge';

const ResultDetails = () => {
    const { submissionId } = useParams();
    const [result, setResult] = useState(null);
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let pollInterval;

        const loadData = async () => {
            try {
                const res = await evaluationService.getResult(submissionId);
                setResult(res);

                if (res.examId && !exam) {
                    const ex = await examService.getExamById(res.examId);
                    setExam(ex);
                }

                if (res.evaluationStatus === 'PENDING') {
                    // Poll if still pending
                    pollInterval = setTimeout(loadData, 5000);
                } else {
                    setLoading(false);
                }
            } catch (err) {
                if (err.response?.status === 404) {
                    setError('Result not found or not generated yet.');
                } else {
                    setError('Failed to load result details.');
                }
                setLoading(false);
            }
        };

        loadData();

        return () => {
            if (pollInterval) clearTimeout(pollInterval);
        };
    }, [submissionId, exam]);

    if (error) return <div className="card mt-4 text-center text-error">{error}</div>;
    if (loading && !result) return <div className="text-center mt-4">Loading details...</div>;
    if (!result) return null;

    const isPass = result.resultStatus === 'PASS';

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <PageHeader title={`${exam?.title || 'Exam'} Result`} />

            <div className="card">
                {result.evaluationStatus === 'PENDING' ? (
                    <div className="text-center" style={{ padding: '2rem' }}>
                        <h3>Evaluation in progress...</h3>
                        <p className="text-secondary mt-2">Please wait while your submission is being graded.</p>
                    </div>
                ) : (
                    <>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
                            <div className="text-center p-4" style={{ background: 'var(--bg-color)', borderRadius: '8px' }}>
                                <div className="text-secondary">Score</div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{result.score} <span style={{ fontSize: '1rem' }}>/ {result.totalMarks}</span></div>
                            </div>
                            <div className="text-center p-4" style={{ background: 'var(--bg-color)', borderRadius: '8px' }}>
                                <div className="text-secondary">Percentage</div>
                                <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{result.percentage}%</div>
                            </div>
                        </div>

                        <table style={{ width: '100%', textAlign: 'left', lineHeight: '2' }}>
                            <tbody>
                                <tr>
                                    <th className="text-secondary" style={{ width: '40%' }}>Evaluation Status</th>
                                    <td><Badge variant={result.evaluationStatus === 'EVALUATED' ? 'success' : 'danger'}>{result.evaluationStatus}</Badge></td>
                                </tr>
                                <tr>
                                    <th className="text-secondary">Result</th>
                                    <td><Badge variant={isPass ? 'success' : 'danger'}>{result.resultStatus}</Badge></td>
                                </tr>
                                {result.evaluatedAt && (
                                    <tr>
                                        <th className="text-secondary">Evaluated At</th>
                                        <td>{new Date(result.evaluatedAt).toLocaleString()}</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </>
                )}
            </div>
        </div>
    );
};

export default ResultDetails;

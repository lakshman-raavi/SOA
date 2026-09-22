import { useState, useEffect } from 'react';
import { evaluationService } from '../../services/evaluationService';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import EmptyState from '../../components/common/EmptyState';
import { Link } from 'react-router-dom';
import Badge from '../../components/common/Badge';

const MyResults = () => {
    const [results, setResults] = useState([]);
    const [exams, setExams] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const resData = await evaluationService.getMyResults();
                setResults(resData);
                
                const examMap = {};
                for (const res of resData) {
                    if (!examMap[res.examId]) {
                        try {
                            examMap[res.examId] = await examService.getExamById(res.examId);
                        } catch (e) {
                            examMap[res.examId] = { title: `Exam ${res.examId}` };
                        }
                    }
                }
                setExams(examMap);
            } catch (err) {
                console.error("Failed to load results", err);
            } finally {
                setLoading(false);
            }
        };
        fetchResults();
    }, []);

    return (
        <div>
            <PageHeader title="My Results" />

            {loading ? (
                <div className="text-center mt-4">Loading results...</div>
            ) : results.length === 0 ? (
                <EmptyState title="No results found" message="You have not completed any exams yet." />
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: 'var(--bg-color)', borderBottom: '2px solid var(--border-color)' }}>
                            <tr>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Exam</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Score</th>
                                <th style={{ padding: '1rem', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: '1rem', textAlign: 'right' }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map(res => (
                                <tr key={res.evaluationId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem' }}>{exams[res.examId]?.title || `Exam ${res.examId}`}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {res.evaluationStatus === 'EVALUATED' ? `${res.score} / ${res.totalMarks}` : '-'}
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        <Badge variant={res.evaluationStatus === 'EVALUATED' ? 'success' : (res.evaluationStatus === 'FAILED' ? 'danger' : 'default')}>
                                            {res.evaluationStatus}
                                        </Badge>
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <Link to={`/student/results/${res.submissionId}`} className="btn btn-secondary btn-sm">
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
    );
};

export default MyResults;

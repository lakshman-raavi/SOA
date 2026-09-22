import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { evaluationService } from '../../services/evaluationService';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/common/Badge';

const ExamResults = () => {
    const { examId } = useParams();
    const [exam, setExam] = useState(null);
    const [results, setResults] = useState([]);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const [examData, resultsData, studentsData] = await Promise.all([
                    examService.getExamById(examId),
                    evaluationService.getEvaluationsByExam(examId).catch(() => []), // Fallback to empty if fails
                    examService.getStudentsForExam(examId).catch(() => []) // Fallback to empty if fails
                ]);
                setExam(examData);
                setResults(resultsData);
                setStudents(studentsData);
                setError(null);
            } catch (err) {
                console.error(err);
                setError('Failed to load exam results.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [examId]);

    if (loading) return <div className="text-center mt-4">Loading...</div>;

    if (error) {
        return (
            <div>
                <PageHeader title="Exam Results" />
                <div style={{ marginBottom: '1rem' }}>
                    <Link to={`/faculty/exams/${examId}`} className="btn btn-secondary btn-sm">← Back to Exam</Link>
                </div>
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    // Merge registered students and results
    // If a student is registered but has no result yet, we still show them.
    const studentMap = {};
    students.forEach(s => {
        studentMap[s.studentId] = { studentId: s.studentId, registered: true, result: null };
    });
    results.forEach(r => {
        if (!studentMap[r.studentId]) {
            studentMap[r.studentId] = { studentId: r.studentId, registered: false, result: r };
        } else {
            studentMap[r.studentId].result = r;
        }
    });

    const combinedList = Object.values(studentMap);

    return (
        <div>
            <PageHeader title={`Results — ${exam?.title || 'Exam'}`} />
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to={`/faculty/exams/${examId}`} className="btn btn-secondary btn-sm">← Back to Exam</Link>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                    <span style={{ marginRight: '1rem' }}>Registered: {students.length}</span>
                    <span>Evaluated: {results.length}</span>
                </div>
            </div>
            
            <div className="card p-0" style={{ overflow: 'hidden' }}>
                {combinedList.length === 0 ? (
                    <div className="text-center p-4 text-secondary">No students have registered and no results are available yet.</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
                                    <th style={{ padding: '1rem' }}>Student ID</th>
                                    <th style={{ padding: '1rem' }}>Registration</th>
                                    <th style={{ padding: '1rem' }}>Score</th>
                                    <th style={{ padding: '1rem' }}>Percentage</th>
                                    <th style={{ padding: '1rem' }}>Result Status</th>
                                    <th style={{ padding: '1rem' }}>Evaluated At</th>
                                </tr>
                            </thead>
                            <tbody>
                                {combinedList.map(item => (
                                    <tr key={item.studentId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem', fontWeight: '500' }}>{item.studentId}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <Badge variant={item.registered ? 'primary' : 'default'}>
                                                {item.registered ? 'REGISTERED' : 'UNREGISTERED'}
                                            </Badge>
                                        </td>
                                        {item.result ? (
                                            <>
                                                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                                                    {item.result.score} / {item.result.totalMarks}
                                                </td>
                                                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                                                    {item.result.percentage}%
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <Badge variant={item.result.resultStatus === 'PASS' ? 'success' : 'danger'}>
                                                        {item.result.resultStatus}
                                                    </Badge>
                                                </td>
                                                <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>
                                                    {new Date(item.result.evaluatedAt).toLocaleString()}
                                                </td>
                                            </>
                                        ) : (
                                            <td colSpan="4" style={{ padding: '1rem', color: 'var(--text-secondary)', fontStyle: 'italic', textAlign: 'center' }}>
                                                Not Yet Taken / Evaluated
                                            </td>
                                        )}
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

export default ExamResults;

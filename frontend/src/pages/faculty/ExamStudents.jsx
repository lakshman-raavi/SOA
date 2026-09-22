import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/common/Badge';

const ExamStudents = () => {
    const { examId } = useParams();
    const [exam, setExam] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                setLoading(true);
                const [examData, studentsData] = await Promise.all([
                    examService.getExamById(examId),
                    examService.getStudentsForExam(examId)
                ]);
                setExam(examData);
                setStudents(studentsData);
                setError('');
            } catch (err) {
                console.error(err);
                setError('Failed to load registered students.');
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
                <PageHeader title="Registered Students" />
                <div style={{ marginBottom: '1rem' }}>
                    <Link to={`/faculty/exams/${examId}`} className="btn btn-secondary btn-sm">← Back to Exam</Link>
                </div>
                <div className="alert alert-danger">{error}</div>
            </div>
        );
    }

    return (
        <div>
            <PageHeader title={`Registered Students — ${exam?.title || 'Exam'}`} />
            <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to={`/faculty/exams/${examId}`} className="btn btn-secondary btn-sm">← Back to Exam</Link>
                <div style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>Total Registered: {students.length}</div>
            </div>

            <div className="card p-0" style={{ overflow: 'hidden' }}>
                {students.length === 0 ? (
                    <div className="text-center p-4 text-secondary">No students have registered for this exam yet.</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
                                    <th style={{ padding: '1rem' }}>Student ID</th>
                                    <th style={{ padding: '1rem' }}>Registration Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.map(student => (
                                    <tr key={student.studentId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem', fontWeight: '500' }}>{student.studentId}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <Badge variant={student.status === 'REGISTERED' ? 'primary' : 'default'}>
                                                {student.status}
                                            </Badge>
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

export default ExamStudents;

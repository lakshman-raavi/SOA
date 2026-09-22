import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamStatusBadge from '../../components/faculty/ExamStatusBadge';
import EmptyState from '../../components/common/EmptyState';

const FacultyDashboard = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const data = await examService.getExams();
                // Backend returns all exams; we filter by createdBy matching the authenticated user.
                // Note: Backend enforces real ownership on write operations.
                const myExams = data.filter(e => e.createdBy === user.userId);
                setExams(myExams);
            } catch (err) {
                setError(err.response?.data?.message || 'Failed to load dashboard data.');
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [user.userId]);

    const stats = {
        total: exams.length,
        published: exams.filter(e => e.status === 'PUBLISHED').length,
        open: exams.filter(e => e.status === 'OPEN').length,
        closed: exams.filter(e => e.status === 'CLOSED').length,
        draft: exams.filter(e => e.status === 'DRAFT').length,
    };

    const recent = exams.slice(0, 5);

    if (loading) return <div className="text-center mt-4">Loading dashboard...</div>;

    return (
        <div>
            <PageHeader
                title="Faculty Dashboard"
                subtitle={`Welcome, ${user.username}`}
                action={
                    <Link to="/faculty/exams/create" className="btn btn-primary">+ Create Exam</Link>
                }
            />

            {error && (
                <div style={{ padding: '0.75rem', background: '#fee2e2', borderRadius: '6px', color: 'var(--error-color)', marginBottom: '1.5rem' }}>
                    {error}
                </div>
            )}

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                {[
                    { label: 'Total Exams', value: stats.total },
                    { label: 'Draft', value: stats.draft },
                    { label: 'Published', value: stats.published },
                    { label: 'Open', value: stats.open },
                    { label: 'Closed', value: stats.closed },
                ].map(s => (
                    <div key={s.label} className="card text-center" style={{ padding: '1.25rem' }}>
                        <p className="text-secondary" style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>{s.label}</p>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{s.value}</div>
                    </div>
                ))}
            </div>

            {/* Recent exams */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Recent Exams</h3>
                <Link to="/faculty/exams" className="btn btn-secondary btn-sm">View All</Link>
            </div>

            {recent.length === 0 ? (
                <EmptyState
                    title="No exams yet"
                    message="You haven't created any exams. Start by creating your first exam."
                    action={<Link to="/faculty/exams/create" className="btn btn-primary">+ Create Your First Exam</Link>}
                />
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ background: 'var(--bg-color)', borderBottom: '2px solid var(--border-color)' }}>
                            <tr>
                                <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Exam</th>
                                <th style={{ padding: '0.75rem 1rem', textAlign: 'left' }}>Status</th>
                                <th style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recent.map(exam => (
                                <tr key={exam.examId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '0.75rem 1rem' }}>{exam.title}</td>
                                    <td style={{ padding: '0.75rem 1rem' }}><ExamStatusBadge status={exam.status} /></td>
                                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right' }}>
                                        <Link to={`/faculty/exams/${exam.examId}`} className="btn btn-secondary btn-sm" style={{ marginRight: '0.5rem' }}>View</Link>
                                        <Link to={`/faculty/exams/${exam.examId}/questions`} className="btn btn-secondary btn-sm" style={{ marginRight: '0.5rem' }}>Questions</Link>
                                        <Link to={`/faculty/exams/${exam.examId}/students`} className="btn btn-secondary btn-sm" style={{ marginRight: '0.5rem' }}>Students</Link>
                                        <Link to={`/faculty/exams/${exam.examId}/results`} className="btn btn-primary btn-sm">Results</Link>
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

export default FacultyDashboard;

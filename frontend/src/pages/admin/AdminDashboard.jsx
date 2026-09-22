import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { examService } from '../../services/examService';
import { authService } from '../../services/authService';
import PageHeader from '../../components/layout/PageHeader';
import ExamStatusBadge from '../../components/faculty/ExamStatusBadge';

const AdminDashboard = () => {
    const [exams, setExams] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                // Fetch all exams and users for system-wide stats
                const [examsData, usersData] = await Promise.all([
                    examService.getExams(),
                    authService.getAllUsers().catch(() => [])
                ]);
                setExams(examsData);
                setUsers(usersData);
            } catch (err) {
                console.error(err);
                setError('Failed to load dashboard data. Please try again later.');
            } finally {
                setLoading(false);
            }
        };
        loadDashboard();
    }, []);

    if (loading) return <div className="text-center mt-4">Loading dashboard...</div>;
    if (error) return <div className="alert alert-danger m-4">{error}</div>;

    const stats = {
        totalExams: exams.length,
        draft: exams.filter(e => e.status === 'DRAFT').length,
        published: exams.filter(e => e.status === 'PUBLISHED').length,
        open: exams.filter(e => e.status === 'OPEN').length,
        closed: exams.filter(e => e.status === 'CLOSED').length,
    };

    const userStats = {
        total: users.length,
        students: users.filter(u => u.role === 'STUDENT').length,
        faculty: users.filter(u => u.role === 'FACULTY').length
    };

    const recentExams = [...exams].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 5);

    return (
        <div>
            <PageHeader title="Admin Dashboard" />
            
            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="card text-center">
                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)' }}>Total Exams</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{stats.totalExams}</div>
                </div>
                <div className="card text-center">
                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)' }}>Total Users</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{userStats.total}</div>
                </div>
                <div className="card text-center">
                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)' }}>Students</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{userStats.students}</div>
                </div>
                <div className="card text-center">
                    <h3 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-secondary)' }}>Faculty</h3>
                    <div style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>{userStats.faculty}</div>
                </div>
            </div>

            <div className="grid" style={{ gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
                <div className="card">
                    <h3 style={{ marginBottom: '1.5rem' }}>Exam Status Breakdown</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Draft Exams</span>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{stats.draft}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Published Exams</span>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{stats.published}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Open Exams</span>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{stats.open}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span>Closed Exams</span>
                            <span style={{ fontWeight: 'bold', fontSize: '1.2rem' }}>{stats.closed}</span>
                        </div>
                    </div>
                </div>

                <div className="card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <h3 style={{ margin: 0 }}>Recent Exams</h3>
                        <Link to="/admin/exams" className="btn btn-secondary btn-sm">View All</Link>
                    </div>
                    {recentExams.length === 0 ? (
                        <div className="text-center text-secondary py-4">No exams found.</div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ borderBottom: '2px solid var(--border-color)' }}>
                                        <th style={{ padding: '0.75rem', color: 'var(--text-secondary)' }}>Title</th>
                                        <th style={{ padding: '0.75rem', color: 'var(--text-secondary)' }}>Status</th>
                                        <th style={{ padding: '0.75rem', color: 'var(--text-secondary)' }}>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentExams.map(exam => (
                                        <tr key={exam.examId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                            <td style={{ padding: '0.75rem' }}>{exam.title}</td>
                                            <td style={{ padding: '0.75rem' }}><ExamStatusBadge status={exam.status} /></td>
                                            <td style={{ padding: '0.75rem' }}>
                                                <Link to={`/admin/exams/${exam.examId}`} className="btn btn-secondary btn-sm">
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
        </div>
    );
};

export default AdminDashboard;

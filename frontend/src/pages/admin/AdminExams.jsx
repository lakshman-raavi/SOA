import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamStatusBadge from '../../components/faculty/ExamStatusBadge';

const AdminExams = () => {
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');

    useEffect(() => {
        loadExams();
    }, []);

    const loadExams = async () => {
        try {
            setLoading(true);
            const data = await examService.getExams();
            setExams(data);
            setError(null);
        } catch (err) {
            console.error(err);
            setError('Failed to load exams.');
        } finally {
            setLoading(false);
        }
    };

    const filteredExams = exams.filter(exam => {
        const matchesSearch = exam.title.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' || exam.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div>
            <PageHeader title="Exam Management" />

            <div className="card mb-4" style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
                <div style={{ flex: 1 }}>
                    <label className="form-label" style={{ fontSize: '0.85rem' }}>Search Exams</label>
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Search by title..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div style={{ width: '200px' }}>
                    <label className="form-label" style={{ fontSize: '0.85rem' }}>Status Filter</label>
                    <select
                        className="form-control"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                    >
                        <option value="All">All Statuses</option>
                        <option value="DRAFT">DRAFT</option>
                        <option value="PUBLISHED">PUBLISHED</option>
                        <option value="OPEN">OPEN</option>
                        <option value="CLOSED">CLOSED</option>
                    </select>
                </div>
            </div>

            {error && <div className="alert alert-danger mb-4">{error}</div>}

            <div className="card p-0" style={{ overflow: 'hidden' }}>
                {loading ? (
                    <div className="text-center p-4">Loading exams...</div>
                ) : filteredExams.length === 0 ? (
                    <div className="text-center p-4 text-secondary">
                        {exams.length === 0 ? 'No exams found in the system.' : 'No exams match your filters.'}
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
                                    <th style={{ padding: '1rem' }}>Exam Title</th>
                                    <th style={{ padding: '1rem' }}>Duration</th>
                                    <th style={{ padding: '1rem' }}>Marks</th>
                                    <th style={{ padding: '1rem' }}>Status</th>
                                    <th style={{ padding: '1rem' }}>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredExams.map(exam => (
                                    <tr key={exam.examId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem', fontWeight: '500' }}>{exam.title}</td>
                                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{exam.duration} mins</td>
                                        <td style={{ padding: '1rem', color: 'var(--text-secondary)' }}>{exam.totalMarks}</td>
                                        <td style={{ padding: '1rem' }}><ExamStatusBadge status={exam.status} /></td>
                                        <td style={{ padding: '1rem' }}>
                                            <Link to={`/admin/exams/${exam.examId}`} className="btn btn-secondary btn-sm">
                                                View Details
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

export default AdminExams;

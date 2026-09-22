import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import FacultyExamCard from '../../components/faculty/FacultyExamCard';
import PublishExamDialog from '../../components/faculty/PublishExamDialog';
import EmptyState from '../../components/common/EmptyState';

const FacultyExams = () => {
    const { user } = useAuth();
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('ALL');
    const [publishTarget, setPublishTarget] = useState(null);
    const [isPublishing, setIsPublishing] = useState(false);

    const load = async () => {
        try {
            setError('');
            const data = await examService.getExams();
            const myExams = data.filter(e => e.createdBy === user.userId);
            setExams(myExams);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to load exams. Check backend connectivity.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { load(); }, [user.userId]);

    const handlePublishConfirm = async () => {
        if (!publishTarget) return;
        setIsPublishing(true);
        try {
            await examService.publishExam(publishTarget.examId);
            setPublishTarget(null);
            await load();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to publish exam.');
            setPublishTarget(null);
        } finally {
            setIsPublishing(false);
        }
    };

    const filtered = exams.filter(e => {
        const matchesSearch = e.title.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div>
            <PageHeader
                title="My Exams"
                action={<Link to="/faculty/exams/create" className="btn btn-primary">+ Create Exam</Link>}
            />

            {/* Filters */}
            <div className="card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem', padding: '1rem' }}>
                <input
                    type="text"
                    className="input-field"
                    placeholder="Search exams..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={{ flex: '1', minWidth: '180px' }}
                />
                <select
                    className="input-field"
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value)}
                    style={{ minWidth: '160px' }}
                >
                    <option value="ALL">All Statuses</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="OPEN">OPEN</option>
                    <option value="CLOSED">CLOSED</option>
                </select>
            </div>

            {error && (
                <div style={{ padding: '0.75rem', background: '#fee2e2', borderRadius: '6px', color: 'var(--error-color)', marginBottom: '1rem' }}>
                    {error}
                    <button className="btn btn-secondary btn-sm" style={{ marginLeft: '1rem' }} onClick={load}>Retry</button>
                </div>
            )}

            {loading ? (
                <div className="text-center mt-4">Loading exams...</div>
            ) : filtered.length === 0 ? (
                <EmptyState
                    title="No exams found"
                    message={exams.length === 0 ? "You haven't created any exams yet." : "No exams match your search/filter."}
                    action={exams.length === 0 ? <Link to="/faculty/exams/create" className="btn btn-primary">+ Create Your First Exam</Link> : null}
                />
            ) : (
                filtered.map(exam => (
                    <FacultyExamCard
                        key={exam.examId}
                        exam={exam}
                        onPublish={setPublishTarget}
                    />
                ))
            )}

            <PublishExamDialog
                isOpen={!!publishTarget}
                isPublishing={isPublishing}
                onConfirm={handlePublishConfirm}
                onCancel={() => setPublishTarget(null)}
            />
        </div>
    );
};

export default FacultyExams;

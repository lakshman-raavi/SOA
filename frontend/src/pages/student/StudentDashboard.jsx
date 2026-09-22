import { useState, useEffect } from 'react';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamCard from '../../components/student/ExamCard';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
    const { user } = useAuth();
    const [exams, setExams] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);

    const [evaluations, setEvaluations] = useState([]);

    useEffect(() => {
        const loadData = async () => {
            try {
                const [allExams, myRegistrations, myEvaluations] = await Promise.all([
                    examService.getExams(),
                    examService.getMyRegistrations(),
                    import('../../services/evaluationService').then(m => m.evaluationService.getMyResults()).catch(() => [])
                ]);
                setExams(allExams);
                setRegistrations(myRegistrations);
                setEvaluations(myEvaluations);
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    if (loading) return <div className="text-center mt-4">Loading dashboard...</div>;

    const registeredExamsCount = registrations.length;
    const upcomingExams = exams.filter(e => e.status === 'PUBLISHED' || e.status === 'OPEN').slice(0, 3);
    const completedCount = evaluations.length;

    return (
        <div>
            <PageHeader title="Dashboard" subtitle={`Welcome back, ${user.username}`} />
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                <div className="card text-center">
                    <h3 className="text-secondary">Registered Exams</h3>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{registeredExamsCount}</div>
                </div>
                <div className="card text-center">
                    <h3 className="text-secondary">Upcoming Exams</h3>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{exams.filter(e => e.status === 'PUBLISHED' || e.status === 'OPEN').length}</div>
                </div>
                <div className="card text-center">
                    <h3 className="text-secondary">Completed Exams</h3>
                    <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{completedCount}</div>
                </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Upcoming Exams</h3>
                <Link to="/student/exams" className="btn btn-secondary btn-sm">View All</Link>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                {upcomingExams.length === 0 ? (
                    <div className="card text-secondary">No upcoming exams available.</div>
                ) : (
                    upcomingExams.map(exam => {
                        const isReg = registrations.some(r => (r.exam?.examId || r.examId) === exam.examId);
                        return (
                            <ExamCard 
                                key={exam.examId} 
                                exam={exam} 
                                registrationStatus={isReg ? 'REGISTERED' : 'NOT_REGISTERED'}
                                actionPath={`/student/exams/${exam.examId}`}
                            />
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;

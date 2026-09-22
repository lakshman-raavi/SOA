import { useState, useEffect } from 'react';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamCard from '../../components/student/ExamCard';
import EmptyState from '../../components/common/EmptyState';

const RegisteredExams = () => {
    const [registrations, setRegistrations] = useState([]);
    const [exams, setExams] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadMyExams = async () => {
            try {
                const regs = await examService.getMyRegistrations();
                setRegistrations(regs);
                
                // Fetch exam details for each registration
                const examMap = {};
                for (const reg of regs) {
                    const eId = reg.exam?.examId || reg.examId;
                    if (eId) {
                        const examData = await examService.getExamById(eId);
                        examMap[eId] = examData;
                    }
                }
                setExams(examMap);
            } catch (error) {
                console.error("Failed to load registered exams", error);
            } finally {
                setLoading(false);
            }
        };
        loadMyExams();
    }, []);

    return (
        <div>
            <PageHeader title="My Exams" />
            
            {loading ? (
                <div className="text-center mt-4">Loading your exams...</div>
            ) : registrations.length === 0 ? (
                <EmptyState title="No registered exams" message="You haven't registered for any exams yet." />
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                    {registrations.map(reg => {
                        const eId = reg.exam?.examId || reg.examId;
                        const exam = exams[eId];
                        if (!exam) return null;
                        return (
                            <ExamCard 
                                key={eId} 
                                exam={exam} 
                                registrationStatus={reg.status}
                                actionPath={`/student/exams/${eId}`}
                                actionLabel="View Exam"
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default RegisteredExams;

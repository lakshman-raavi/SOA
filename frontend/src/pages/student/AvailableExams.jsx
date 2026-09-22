import { useState, useEffect } from 'react';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import ExamCard from '../../components/student/ExamCard';
import EmptyState from '../../components/common/EmptyState';

const AvailableExams = () => {
    const [exams, setExams] = useState([]);
    const [registrations, setRegistrations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");

    useEffect(() => {
        const loadExams = async () => {
            try {
                const [allExams, myRegistrations] = await Promise.all([
                    examService.getExams(),
                    examService.getMyRegistrations()
                ]);
                setExams(allExams);
                setRegistrations(myRegistrations);
            } catch (error) {
                console.error("Failed to load exams", error);
            } finally {
                setLoading(false);
            }
        };
        loadExams();
    }, []);

    const filteredExams = exams.filter(e => e.title.toLowerCase().includes(search.toLowerCase()));

    return (
        <div>
            <PageHeader title="Available Exams" />
            
            <div className="card mb-4">
                <input 
                    type="text" 
                    placeholder="Search exams..." 
                    className="input-field"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="text-center mt-4">Loading exams...</div>
            ) : filteredExams.length === 0 ? (
                <EmptyState title="No exams found" message="There are currently no exams available." />
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1rem' }}>
                    {filteredExams.map(exam => {
                        const isReg = registrations.some(r => (r.exam?.examId || r.examId) === exam.examId);
                        return (
                            <ExamCard 
                                key={exam.examId} 
                                exam={exam} 
                                registrationStatus={isReg ? 'REGISTERED' : 'NOT_REGISTERED'}
                                actionPath={`/student/exams/${exam.examId}`}
                            />
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default AvailableExams;

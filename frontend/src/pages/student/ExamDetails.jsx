import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examService } from '../../services/examService';
import PageHeader from '../../components/layout/PageHeader';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

const ExamDetails = () => {
    const { examId } = useParams();
    const navigate = useNavigate();
    const [exam, setExam] = useState(null);
    const [regStatus, setRegStatus] = useState(null);
    const [submissionStatus, setSubmissionStatus] = useState(null);
    const [submissionId, setSubmissionId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [registering, setRegistering] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDetails = async () => {
            try {
                const examData = await examService.getExamById(examId);
                setExam(examData);
                
                try {
                    const statusData = await examService.getRegistrationStatus(examId);
                    setRegStatus(statusData.status);
                } catch (e) {
                    if (e.response?.status === 404) {
                        setRegStatus('NOT_REGISTERED');
                    }
                }
                
                // Fetch submission status
                try {
                    const { submissionService } = await import('../../services/submissionService');
                    const mySubs = await submissionService.getMySubmissions();
                    const currentSub = mySubs.find(s => s.examId === parseInt(examId));
                    if (currentSub) {
                        setSubmissionStatus(currentSub.status);
                        setSubmissionId(currentSub.submissionId);
                    }
                } catch (e) {
                    console.error("Failed to load submissions", e);
                }

            } catch (err) {
                setError("Failed to load exam details");
            } finally {
                setLoading(false);
            }
        };
        loadDetails();
    }, [examId]);

    const handleRegister = async () => {
        setRegistering(true);
        setError("");
        try {
            await examService.registerForExam(examId);
            setRegStatus('REGISTERED');
        } catch (err) {
            setError(err.response?.data?.message || "Registration failed");
        } finally {
            setRegistering(false);
        }
    };

    const handleStart = () => {
        navigate(`/student/exams/${examId}/take`);
    };

    if (loading) return <div>Loading...</div>;
    if (!exam) return <div>Exam not found.</div>;

    return (
        <div>
            <PageHeader title={exam.title} />
            
            {error && <div style={{ color: 'var(--error-color)', marginBottom: '1rem' }}>{error}</div>}

            <div className="card">
                <h3>Description</h3>
                <p className="mt-2 text-secondary">{exam.description}</p>
                
                <div className="mt-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', background: 'var(--bg-color)', padding: '1rem', borderRadius: '8px' }}>
                    <div><strong>Duration:</strong> {exam.duration} mins</div>
                    <div><strong>Total Marks:</strong> {exam.totalMarks}</div>
                    <div><strong>Status:</strong> <Badge>{exam.status}</Badge></div>
                </div>

                <div className="mt-4">
                    <h3>Availability</h3>
                    <div className="mt-2"><strong>Start:</strong> {new Date(exam.startTime).toLocaleString()}</div>
                    <div className="mt-2"><strong>End:</strong> {new Date(exam.endTime).toLocaleString()}</div>
                </div>

                <div className="mt-4 pt-4" style={{ borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <strong>Registration: </strong> 
                        <Badge type={regStatus === 'REGISTERED' ? 'primary' : 'default'}>{regStatus || 'NOT_REGISTERED'}</Badge>
                    </div>
                    
                    <div>
                        {regStatus === 'NOT_REGISTERED' && (
                            <Button onClick={handleRegister} disabled={registering}>
                                {registering ? 'Registering...' : 'Register'}
                            </Button>
                        )}
                        {regStatus === 'REGISTERED' && !submissionStatus && (
                            <Button onClick={handleStart} variant="primary">
                                Start Exam
                            </Button>
                        )}
                        {regStatus === 'REGISTERED' && submissionStatus === 'IN_PROGRESS' && (
                            <Button onClick={handleStart} variant="primary">
                                Resume Exam
                            </Button>
                        )}
                        {regStatus === 'REGISTERED' && (submissionStatus === 'SUBMITTED' || submissionStatus === 'EXPIRED') && (
                            <Button onClick={() => navigate(`/student/results/${submissionId}`)} variant="secondary">
                                View Results
                            </Button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ExamDetails;

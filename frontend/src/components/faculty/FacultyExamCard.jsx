import { Link } from 'react-router-dom';
import ExamStatusBadge from './ExamStatusBadge';

const FacultyExamCard = ({ exam, onPublish }) => {
    const isDraft = exam.status === 'DRAFT';

    return (
        <div className="card" style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                    <h3 style={{ margin: '0 0 0.5rem 0' }}>{exam.title}</h3>
                    <ExamStatusBadge status={exam.status} />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <Link to={`/faculty/exams/${exam.examId}`} className="btn btn-secondary btn-sm">View</Link>
                    {isDraft && (
                        <Link to={`/faculty/exams/${exam.examId}/edit`} className="btn btn-secondary btn-sm">Edit</Link>
                    )}
                    <Link to={`/faculty/exams/${exam.examId}/questions`} className="btn btn-secondary btn-sm">Questions</Link>
                    {!isDraft && (
                        <>
                            <Link to={`/faculty/exams/${exam.examId}/students`} className="btn btn-secondary btn-sm">Students</Link>
                            <Link to={`/faculty/exams/${exam.examId}/results`} className="btn btn-primary btn-sm">Results</Link>
                        </>
                    )}
                    {isDraft && (
                        <button className="btn btn-primary btn-sm" onClick={() => onPublish(exam)}>
                            Publish
                        </button>
                    )}
                </div>
            </div>

            <div className="mt-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '0.5rem', fontSize: '0.9rem' }}>
                <div><span className="text-secondary">Duration:</span> {exam.duration} min</div>
                <div><span className="text-secondary">Marks:</span> {exam.totalMarks}</div>
                <div><span className="text-secondary">Start:</span> {new Date(exam.startTime).toLocaleString()}</div>
                <div><span className="text-secondary">End:</span> {new Date(exam.endTime).toLocaleString()}</div>
            </div>
        </div>
    );
};

export default FacultyExamCard;

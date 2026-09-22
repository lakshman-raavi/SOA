import { Link } from 'react-router-dom';
import Badge from '../common/Badge';

const ExamCard = ({ exam, registrationStatus, actionLabel, actionPath }) => {
    return (
        <div className="card">
            <h3>{exam.title}</h3>
            <p className="mt-2 text-secondary">{exam.description}</p>
            <div className="mt-4" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <div><strong>Duration:</strong> {exam.duration} mins</div>
                <div><strong>Marks:</strong> {exam.totalMarks}</div>
                <div><strong>Starts:</strong> {new Date(exam.startTime).toLocaleString()}</div>
                <div><strong>Ends:</strong> {new Date(exam.endTime).toLocaleString()}</div>
            </div>
            
            <div className="mt-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <Badge type={exam.status === 'PUBLISHED' || exam.status === 'OPEN' ? 'success' : 'default'}>
                        {exam.status}
                    </Badge>
                    {registrationStatus && (
                        <Badge type={registrationStatus === 'REGISTERED' ? 'primary' : 'default'}>
                            {registrationStatus}
                        </Badge>
                    )}
                </div>
                {actionPath && (
                    <Link to={actionPath} className="btn btn-primary btn-sm">
                        {actionLabel || 'View Details'}
                    </Link>
                )}
            </div>
        </div>
    );
};

export default ExamCard;

import ExamTimer from './ExamTimer';

const ExamHeader = ({ title, expiresAt, onExpire }) => {
    return (
        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', padding: '1rem' }}>
            <h2 style={{ margin: 0 }}>{title}</h2>
            <ExamTimer expiresAt={expiresAt} onExpire={onExpire} />
        </div>
    );
};

export default ExamHeader;

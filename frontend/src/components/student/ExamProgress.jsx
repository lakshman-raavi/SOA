const ExamProgress = ({ answeredCount, total }) => {
    const percentage = total > 0 ? (answeredCount / total) * 100 : 0;

    return (
        <div style={{ marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                <span style={{ fontSize: '0.875rem', fontWeight: 'bold' }}>Answered: {answeredCount} / {total}</span>
            </div>
            <div style={{ height: '8px', background: 'var(--border-color)', borderRadius: '4px', overflow: 'hidden' }}>
                <div style={{ height: '100%', background: 'var(--primary-color)', width: `${percentage}%`, transition: 'width 0.3s' }}></div>
            </div>
        </div>
    );
};

export default ExamProgress;

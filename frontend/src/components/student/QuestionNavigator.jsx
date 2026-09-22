const QuestionNavigator = ({ total, currentIndex, answers, onNavigate }) => {
    return (
        <div className="card" style={{ width: '250px' }}>
            <h4 style={{ margin: '0 0 1rem 0' }}>Questions</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.5rem' }}>
                {Array.from({ length: total }).map((_, idx) => {
                    const isAnswered = !!answers[idx];
                    const isCurrent = currentIndex === idx;
                    let bgColor = 'var(--bg-color)';
                    let color = 'var(--text-primary)';
                    let border = '1px solid var(--border-color)';

                    if (isCurrent) {
                        border = '2px solid var(--primary-color)';
                    }
                    if (isAnswered) {
                        bgColor = 'var(--primary-color)';
                        color = 'white';
                        border = '1px solid var(--primary-color)';
                        if (isCurrent) border = '2px solid #1e3a8a';
                    }

                    return (
                        <button
                            key={idx}
                            onClick={() => onNavigate(idx)}
                            style={{
                                padding: '0.5rem',
                                borderRadius: '4px',
                                background: bgColor,
                                color: color,
                                border: border,
                                cursor: 'pointer',
                                fontWeight: 'bold'
                            }}
                        >
                            {idx + 1}
                        </button>
                    );
                })}
            </div>
            <div className="mt-4 text-secondary" style={{ fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <div style={{ width: '12px', height: '12px', background: 'var(--primary-color)', borderRadius: '2px' }}></div>
                    Answered
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '12px', height: '12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '2px' }}></div>
                    Unanswered
                </div>
            </div>
        </div>
    );
};

export default QuestionNavigator;

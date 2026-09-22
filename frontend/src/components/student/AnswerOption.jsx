const AnswerOption = ({ label, optionKey, isSelected, onSelect }) => {
    return (
        <div 
            onClick={() => onSelect(optionKey)}
            style={{ 
                padding: '1rem', 
                border: `1px solid ${isSelected ? 'var(--primary-color)' : 'var(--border-color)'}`,
                borderRadius: '8px',
                marginBottom: '0.5rem',
                cursor: 'pointer',
                backgroundColor: isSelected ? '#eff6ff' : 'transparent',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem'
            }}
        >
            <div style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                border: `2px solid ${isSelected ? 'var(--primary-color)' : '#9ca3af'}`,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
            }}>
                {isSelected && <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--primary-color)' }} />}
            </div>
            <span><strong>{optionKey}.</strong> {label}</span>
        </div>
    );
};

export default AnswerOption;

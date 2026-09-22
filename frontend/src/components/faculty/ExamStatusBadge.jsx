const statusConfig = {
    DRAFT:     { bg: '#f3f4f6', color: '#6b7280', label: 'DRAFT' },
    PUBLISHED: { bg: '#dbeafe', color: '#1d4ed8', label: 'PUBLISHED' },
    OPEN:      { bg: '#d1fae5', color: '#065f46', label: 'OPEN' },
    CLOSED:    { bg: '#fee2e2', color: '#991b1b', label: 'CLOSED' },
};

const ExamStatusBadge = ({ status }) => {
    const cfg = statusConfig[status] || { bg: '#f3f4f6', color: '#374151', label: status || 'UNKNOWN' };
    return (
        <span style={{
            display: 'inline-block',
            padding: '0.2rem 0.75rem',
            borderRadius: '999px',
            fontSize: '0.8rem',
            fontWeight: '600',
            backgroundColor: cfg.bg,
            color: cfg.color,
        }}>
            {cfg.label}
        </span>
    );
};

export default ExamStatusBadge;

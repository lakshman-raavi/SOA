const EmptyState = ({ title, message, icon }) => {
    return (
        <div className="empty-state card text-center">
            {icon && <div className="empty-icon">{icon}</div>}
            <h3>{title || 'No data found'}</h3>
            <p className="text-secondary mt-2">{message || 'There is nothing to display here.'}</p>
        </div>
    );
};

export default EmptyState;

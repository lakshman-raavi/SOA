const Badge = ({ children, type = 'default' }) => {
    return (
        <span className={`badge badge-${type.toLowerCase()}`}>
            {children}
        </span>
    );
};

export default Badge;

const ErrorMessage = ({ message }) => {
    if (!message) return null;
    return (
        <div style={{ 
            backgroundColor: "#fee2e2", 
            color: "var(--error-color)", 
            padding: "0.75rem", 
            borderRadius: "4px",
            marginBottom: "1rem",
            border: "1px solid #fca5a5"
        }}>
            {message}
        </div>
    );
};

export default ErrorMessage;

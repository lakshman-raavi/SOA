import { Link } from 'react-router-dom';

const Unauthorized = () => {
    return (
        <div className="text-center" style={{ marginTop: '5rem' }}>
            <h1 style={{ fontSize: '4rem', color: 'var(--error-color)' }}>403</h1>
            <h2>Access Denied</h2>
            <p className="mt-4 mb-4 text-secondary">You don't have permission to access this page.</p>
            <Link to="/" className="btn btn-primary">Back to Dashboard</Link>
        </div>
    );
};

export default Unauthorized;

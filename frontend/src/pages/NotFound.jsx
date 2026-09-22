import { Link } from 'react-router-dom';

const NotFound = () => {
    return (
        <div className="text-center" style={{ marginTop: '5rem' }}>
            <h1 style={{ fontSize: '4rem', color: 'var(--primary-color)' }}>404</h1>
            <h2>Page Not Found</h2>
            <p className="mt-4 mb-4 text-secondary">The page you are looking for does not exist or has been moved.</p>
            <Link to="/" className="btn-primary">Back to Home</Link>
        </div>
    );
};

export default NotFound;

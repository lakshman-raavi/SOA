import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/layout/PageHeader';
import Badge from '../../components/common/Badge';

const StudentProfile = () => {
    const { user } = useAuth();

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <PageHeader title="My Profile" />
            
            <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'var(--primary-color)', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center', fontSize: '2.5rem', fontWeight: 'bold' }}>
                        {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 style={{ margin: 0 }}>{user.username}</h2>
                        <Badge type="primary" className="mt-2">{user.role}</Badge>
                    </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem' }}>
                    <div className="mb-4">
                        <label className="text-secondary" style={{ display: 'block', fontSize: '0.875rem' }}>Username</label>
                        <div style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user.username}</div>
                    </div>
                    <div className="mb-4">
                        <label className="text-secondary" style={{ display: 'block', fontSize: '0.875rem' }}>Email</label>
                        <div style={{ fontSize: '1.1rem', fontWeight: '500' }}>{user.email || 'N/A'}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentProfile;

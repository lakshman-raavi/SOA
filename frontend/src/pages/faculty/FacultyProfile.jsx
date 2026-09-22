import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/layout/PageHeader';
import ExamStatusBadge from '../../components/faculty/ExamStatusBadge';

const FacultyProfile = () => {
    const { user } = useAuth();

    return (
        <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            <PageHeader title="Faculty Profile" />

            <div className="card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', marginBottom: '2rem' }}>
                    <div style={{
                        width: '80px', height: '80px', borderRadius: '50%',
                        background: 'var(--primary-color)', color: 'white',
                        display: 'flex', justifyContent: 'center', alignItems: 'center',
                        fontSize: '2.5rem', fontWeight: 'bold', flexShrink: 0,
                    }}>
                        {user.username?.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <h2 style={{ margin: '0 0 0.5rem 0' }}>{user.username}</h2>
                        <span style={{ display: 'inline-block', padding: '0.2rem 0.75rem', background: '#dbeafe', color: '#1d4ed8', borderRadius: '999px', fontSize: '0.85rem', fontWeight: '600' }}>
                            {user.role}
                        </span>
                    </div>
                </div>

                <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Username
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{user.username}</div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Email
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{user.email || '—'}</div>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                            Role
                        </label>
                        <div style={{ fontSize: '1.05rem' }}>{user.role}</div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default FacultyProfile;

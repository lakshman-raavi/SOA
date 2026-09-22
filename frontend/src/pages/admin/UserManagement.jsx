import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/layout/PageHeader';
import { authService } from '../../services/authService';
import Badge from '../../components/common/Badge';

const UserManagement = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadUsers();
    }, []);

    const loadUsers = async () => {
        try {
            const data = await authService.getAllUsers();
            setUsers(data);
        } catch (err) {
            console.error("Failed to load users", err);
            setError("Failed to load users.");
        } finally {
            setLoading(false);
        }
    };

    const handleToggleStatus = async (userId, currentStatus) => {
        const newStatus = currentStatus === 'ACTIVE' ? 'DISABLED' : 'ACTIVE';
        try {
            await authService.updateUserStatus(userId, newStatus);
            // Refresh list
            loadUsers();
        } catch (err) {
            console.error("Failed to update status", err);
            alert("Failed to update user status");
        }
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                <h1 style={{ margin: 0 }}>User Management</h1>
                <Link to="/admin/users/create" className="btn btn-primary">
                    + Create User
                </Link>
            </div>

            <div className="card p-0" style={{ overflow: 'hidden' }}>
                {loading ? (
                    <div className="text-center p-4">Loading users...</div>
                ) : error ? (
                    <div className="text-center p-4 text-error">{error}</div>
                ) : users.length === 0 ? (
                    <div className="text-center p-4 text-secondary">No users found in the system.</div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '2px solid var(--border-color)', backgroundColor: 'var(--bg-color)' }}>
                                    <th style={{ padding: '1rem' }}>User ID</th>
                                    <th style={{ padding: '1rem' }}>Username</th>
                                    <th style={{ padding: '1rem' }}>Email</th>
                                    <th style={{ padding: '1rem' }}>Role</th>
                                    <th style={{ padding: '1rem' }}>Status</th>
                                    <th style={{ padding: '1rem' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.userId} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                        <td style={{ padding: '1rem', fontWeight: '500' }}>#{user.userId}</td>
                                        <td style={{ padding: '1rem' }}>{user.username}</td>
                                        <td style={{ padding: '1rem' }}>{user.email}</td>
                                        <td style={{ padding: '1rem' }}>{user.role}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <Badge variant={user.status === 'ACTIVE' ? 'success' : 'error'}>
                                                {user.status}
                                            </Badge>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <button 
                                                onClick={() => handleToggleStatus(user.userId, user.status)}
                                                className={`btn btn-sm ${user.status === 'ACTIVE' ? 'btn-danger' : 'btn-success'}`}
                                            >
                                                {user.status === 'ACTIVE' ? 'Disable' : 'Enable'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserManagement;

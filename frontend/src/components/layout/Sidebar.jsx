import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const { user } = useAuth();

    if (!user) return null;

    const studentLinks = [
        { to: "/student", label: "Dashboard" },
        { to: "/student/exams", label: "Available Exams" },
        { to: "/student/my-exams", label: "My Exams" },
        { to: "/student/results", label: "Results" },
        { to: "/student/profile", label: "Profile" }
    ];

    const facultyLinks = [
        { to: "/faculty", label: "🏠 Dashboard" },
        { to: "/faculty/exams", label: "📝 My Exams" },
        { to: "/faculty/exams/create", label: "➕ Create Exam" },
        { to: "/faculty/profile", label: "👤 Profile" },
    ];

    const adminLinks = [
        { to: "/admin", label: "🏠 Dashboard" },
        { to: "/admin/users", label: "👥 Users" },
        { to: "/admin/exams", label: "📝 Exams" },
        { to: "/admin/results", label: "📊 Results" },
        { to: "/admin/profile", label: "👤 Profile" }
    ];

    let links = [];
    if (user.role === 'STUDENT') links = studentLinks;
    if (user.role === 'FACULTY') links = facultyLinks;
    if (user.role === 'ADMIN') links = adminLinks;

    return (
        <>
            {/* Mobile Overlay */}
            {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
            
            <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <h3>{user.role}</h3>
                </div>
                <nav className="sidebar-nav">
                    {links.map((link, idx) => (
                        <NavLink 
                            key={idx} 
                            to={link.to} 
                            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                            end={link.to.endsWith(user.role.toLowerCase())}
                            onClick={() => { if(window.innerWidth <= 768) toggleSidebar(); }}
                        >
                            {link.label}
                        </NavLink>
                    ))}
                </nav>
            </aside>
        </>
    );
};

export default Sidebar;

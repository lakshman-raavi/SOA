import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";

const Navbar = ({ toggleSidebar }) => {
    const { user, isAuthenticated, logout } = useAuth();

    return (
        <nav className="navbar">
            <div className="navbar-brand-group">
                {isAuthenticated && (
                    <button className="sidebar-toggle btn btn-secondary" onClick={toggleSidebar}>
                        ☰
                    </button>
                )}
                <div className="navbar-brand">
                    <Link to="/">Online Exam System</Link>
                </div>
            </div>
            
            <div className="navbar-menu">
                {isAuthenticated ? (
                    <>
                        <span className="navbar-welcome">Welcome, {user?.username} ({user?.role})</span>
                        <button onClick={logout} className="btn btn-primary btn-sm">Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login" className="navbar-link">Login</Link>
                        <Link to="/register" className="navbar-link">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
};

export default Navbar;

import { useState } from 'react';
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import { useAuth } from '../../context/AuthContext';

const MainLayout = ({ children }) => {
    const { isAuthenticated } = useAuth();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    return (
        <div className="app-container">
            <Navbar toggleSidebar={toggleSidebar} />
            <div className="layout-wrapper">
                {isAuthenticated && <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />}
                <main className={`layout-content ${!isAuthenticated ? 'full-width' : ''}`}>
                    {children}
                </main>
            </div>
            <footer className="footer">
                &copy; {new Date().getFullYear()} Online Examination System
            </footer>
        </div>
    );
};

export default MainLayout;

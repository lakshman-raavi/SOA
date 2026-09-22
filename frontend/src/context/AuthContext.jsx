import { createContext, useState, useEffect, useContext } from 'react';
import { setToken, getToken, setUser, getUser, clearAuth } from '../utils/auth';
import { authService } from '../services/authService';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUserState] = useState(null);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = () => {
            const token = getToken();
            const storedUser = getUser();
            
            if (token && storedUser) {
                setUserState(storedUser);
                setIsAuthenticated(true);
            } else {
                clearAuth();
            }
            setLoading(false);
        };

        initializeAuth();
    }, []);

    const login = async (credentials) => {
        const response = await authService.login(credentials);
        
        // Save to local storage
        setToken(response.token);
        
        const userData = {
            userId: response.userId,
            username: response.username,
            role: response.role
        };
        
        setUser(userData);
        
        // Update state
        setUserState(userData);
        setIsAuthenticated(true);
        
        return userData;
    };

    const logout = () => {
        clearAuth();
        setUserState(null);
        setIsAuthenticated(false);
    };

    return (
        <AuthContext.Provider value={{ user, isAuthenticated, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

export const ProtectedRoute = () => {
    const { isAuthenticated } = useAuth();

    if(!isAuthenticated){
        return <Navigate to="/login" replace />;
    }

    return <Outlet />;
};

export const PublicRoute = () => {
    const { isAuthenticated } = useAuth();

    if(isAuthenticated){
        return <Navigate to="/dashboard" replace />;
    }
    
    return <Outlet />;
};
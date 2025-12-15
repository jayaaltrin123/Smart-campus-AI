import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';

function App() {
    // Initialize user from localStorage token if it exists
    const [user, setUser] = useState(() => {
        const token = localStorage.getItem('token');
        if (token) {
            // Token exists, create a basic user object
            // In a real app, you'd decode the JWT or fetch user info
            return { id: 'authenticated' };
        }
        return null;
    });

    // Update user state when token changes
    const handleSetUser = (userData) => {
        if (userData === null) {
            localStorage.removeItem('token');
        }
        setUser(userData);
    };

    return (
        <Router>
            <Routes>
                <Route path="/login" element={!user ? <Login setUser={handleSetUser} /> : <Navigate to="/" />} />
                <Route path="/register" element={!user ? <Register setUser={handleSetUser} /> : <Navigate to="/" />} />
                <Route path="/" element={
                    user ? <Dashboard user={user} setUser={handleSetUser} /> : <Navigate to="/login" />
                } />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Router>
    );
}

export default App;

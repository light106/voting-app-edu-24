import React, { useState, useEffect } from 'react';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { MemberDashboard } from './components/MemberDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { Profile } from './components/Profile';
import { Member, Role } from './types';
import { MockService } from './services/mockData';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'LOGIN' | 'REGISTER' | 'DASHBOARD' | 'PROFILE'>('LOGIN');

  useEffect(() => {
    MockService.initialize();
    
    // Check for existing session
    const sessionUser = localStorage.getItem('bcs_voting_session_user');
    if (sessionUser) {
      setCurrentUser(JSON.parse(sessionUser));
      setView('DASHBOARD');
    }
    setLoading(false);
  }, []);

  const handleLogin = (member: Member) => {
    setCurrentUser(member);
    localStorage.setItem('bcs_voting_session_user', JSON.stringify(member));
    MockService.addLog('LOGIN', `User logged in via OTP`, member.mobile);
    setView('DASHBOARD');
  };

  const handleLogout = () => {
    MockService.addLog('LOGOUT', `User logged out`, currentUser?.mobile || 'unknown');
    localStorage.removeItem('bcs_voting_session_user');
    setCurrentUser(null);
    setView('LOGIN');
  };

  const handleProfileUpdate = (updatedMember: Member) => {
    setCurrentUser(updatedMember);
    localStorage.setItem('bcs_voting_session_user', JSON.stringify(updatedMember));
  };

  if (loading) return null;

  if (!currentUser) {
    if (view === 'REGISTER') {
      return <Register onBack={() => setView('LOGIN')} />;
    }
    return <Login onLogin={handleLogin} onRegisterClick={() => setView('REGISTER')} />;
  }

  if (currentUser.role === Role.ADMIN) {
    return <AdminDashboard admin={currentUser} onLogout={handleLogout} />;
  }

  // Member Routes
  if (view === 'PROFILE') {
    return (
      <Profile 
        member={currentUser} 
        onUpdate={handleProfileUpdate} 
        onBack={() => setView('DASHBOARD')} 
      />
    );
  }

  return (
    <MemberDashboard 
      member={currentUser} 
      onLogout={handleLogout} 
      onProfileClick={() => setView('PROFILE')}
    />
  );
};

export default App;
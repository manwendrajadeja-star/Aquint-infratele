import React, { useState, useEffect } from 'react';
import LoginPage from './components/LoginPage';
import AppLayout from './components/AppLayout';
import MasterConsole from './components/MasterConsole';
import { User, Role, Company } from './types';
import { USERS, COMPANIES, COMPANY_DATA } from './constants';

export type Theme = 'light' | 'dark';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>(USERS);
  const [companies, setCompanies] = useState<Company[]>(COMPANIES);
  const [allData, setAllData] = useState(COMPANY_DATA);

  const [theme, setTheme] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'light' ? 'dark' : 'light');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
      if (currentUser) {
          const updatedUser = allUsers.find(u => u.id === currentUser.id);
          // Simple check to prevent re-render loops if user object hasn't changed
          if (updatedUser && JSON.stringify(updatedUser) !== JSON.stringify(currentUser)) {
            setCurrentUser(updatedUser);
          }
      }
  }, [allUsers, currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const renderContent = () => {
    if (!currentUser) {
      return <LoginPage onLogin={handleLogin} users={allUsers} />;
    }

    if (currentUser.role === Role.MASTER_ADMIN) {
      return (
        <MasterConsole
          currentUser={currentUser}
          onLogout={handleLogout}
          allCompanies={companies}
          setAllCompanies={setCompanies}
          allData={allData}
          setAllData={setAllData}
          allUsers={allUsers}
          setAllUsers={setAllUsers}
        />
      );
    }

    return (
      <AppLayout 
        currentUser={currentUser} 
        onLogout={handleLogout} 
        theme={theme}
        setTheme={setTheme}
        allUsers={allUsers}
        setAllUsers={setAllUsers}
        companies={companies}
        allData={allData}
        setAllData={setAllData}
      />
    );
  };

  return <>{renderContent()}</>;
};

export default App;
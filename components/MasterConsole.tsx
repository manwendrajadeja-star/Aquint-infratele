import React, { useState, useMemo } from 'react';
import { User, Company, Role } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { DEFAULT_COMPANY_STRUCTURE } from '../constants';
import CreateCompanyModal from './CreateCompanyModal';

interface MasterConsoleProps {
  currentUser: User;
  onLogout: () => void;
  allCompanies: Company[];
  setAllCompanies: React.Dispatch<React.SetStateAction<Company[]>>;
  allData: Record<string, any>;
  setAllData: React.Dispatch<React.SetStateAction<any>>;
  allUsers: User[];
  setAllUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

type MasterView = 'dashboard' | 'companies';

const MasterConsole: React.FC<MasterConsoleProps> = (props) => {
  const { onLogout, allCompanies, setAllCompanies, allData, setAllData, allUsers, setAllUsers } = props;
  const [activeView, setActiveView] = useState<MasterView>('companies');

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-800 font-sans">
      <MasterSidebar activeView={activeView} setActiveView={setActiveView} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <MasterHeader onLogout={onLogout} currentUser={props.currentUser} />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900 p-6">
          {activeView === 'dashboard' && <UsageDashboard allCompanies={allCompanies} allData={allData} allUsers={allUsers} />}
          {activeView === 'companies' && <CompanyDirectory {...props} />}
        </main>
      </div>
    </div>
  );
};

const MasterHeader: React.FC<{onLogout: () => void, currentUser: User}> = ({ onLogout, currentUser }) => (
    <header className="h-16 bg-white dark:bg-slate-800 border-b dark:border-gray-700 flex items-center justify-between px-6 flex-shrink-0">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">Master Admin Console</h1>
         <div className="flex items-center space-x-4">
            <button onClick={onLogout} className="p-2 text-gray-500 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700" title="Logout">
                <LogoutIcon />
            </button>
            <div className="flex items-center space-x-3">
                <img className="w-10 h-10 rounded-full object-cover" src={currentUser.avatar} alt={currentUser.name} />
                <div>
                    <div className="font-semibold text-gray-800 dark:text-gray-200">{currentUser.name}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">{currentUser.role}</div>
                </div>
            </div>
        </div>
    </header>
);

const MasterSidebar: React.FC<{activeView: MasterView, setActiveView: (v: MasterView) => void}> = ({ activeView, setActiveView }) => (
    <div className="w-64 bg-white dark:bg-slate-800 shadow-lg flex flex-col p-4 border-r dark:border-gray-700">
        <div className="mb-8 px-4 py-2"><div className="text-center text-xl font-bold text-sky-600 dark:text-sky-400">TeamSync Platform</div></div>
        <nav className="flex-1 space-y-2">
            <NavItem icon={<DashboardIcon />} label="Dashboard" isActive={activeView === 'dashboard'} onClick={() => setActiveView('dashboard')} />
            <NavItem icon={<CompanyIcon />} label="Companies" isActive={activeView === 'companies'} onClick={() => setActiveView('companies')} />
        </nav>
    </div>
);

const CompanyDirectory: React.FC<MasterConsoleProps> = ({ allCompanies, setAllCompanies, setAllData, allUsers, setAllUsers }) => {
    const [isCreateCompanyModalOpen, setIsCreateCompanyModalOpen] = useState(false);

    const handleToggleStatus = (companyId: string) => {
        setAllCompanies(companies => companies.map(c => c.id === companyId ? {...c, status: c.status === 'active' ? 'suspended' : 'active'} : c));
    };
    
    const handleCreateCompany = (name: string, plan: Company['plan'], adminEmail: string) => {
        const newCompanyId = `company-${Date.now()}`;
        const newCompany: Company = {
            id: newCompanyId, name, status: 'active', plan, createdAt: new Date()
        };
        const newAdmin: User = {
            id: `user-${Date.now()}`,
            name: `${name} Admin`,
            avatar: `https://picsum.photos/seed/${name.split(' ')[0]}/40/40`,
            role: Role.COMPANY_ADMIN,
            employeeId: 'A001',
            email: adminEmail,
            phone: '', department: 'Management', password: 'password123', customFields: {},
            companyIds: [newCompanyId]
        };
        setAllCompanies(prev => [...prev, newCompany]);
        setAllData(prev => ({ ...prev, [newCompanyId]: DEFAULT_COMPANY_STRUCTURE }));
        setAllUsers(prev => [...prev, newAdmin]);
        setIsCreateCompanyModalOpen(false);
    };
    
    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm p-4">
             <div className="flex justify-between items-center mb-3">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Company Directory</h3>
                <button 
                    onClick={() => setIsCreateCompanyModalOpen(true)}
                    className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95 text-sm"
                >
                    + Create Company
                </button>
            </div>
            <table className="w-full text-sm">
                 <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-slate-700">
                    <tr>
                        <th className="px-4 py-2 text-left">Company</th>
                        <th className="px-4 py-2 text-left">Plan</th>
                        <th className="px-4 py-2 text-left">Status</th>
                        <th className="px-4 py-2 text-left">Created At</th>
                        <th className="px-4 py-2 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y dark:divide-slate-700">
                    {allCompanies.map(c => (
                        <tr key={c.id}>
                            <td className="px-4 py-2 font-medium dark:text-white">{c.name}</td>
                            <td className="px-4 py-2 capitalize dark:text-gray-300">{c.plan}</td>
                            <td className="px-4 py-2"><span className={`px-2 py-1 text-xs rounded-full ${c.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{c.status}</span></td>
                            <td className="px-4 py-2 dark:text-gray-300">{c.createdAt.toLocaleDateString()}</td>
                            <td className="px-4 py-2 text-right"><button onClick={() => handleToggleStatus(c.id)} className="text-sky-600 hover:underline text-xs">{c.status === 'active' ? 'Suspend' : 'Activate'}</button></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <CreateCompanyModal 
                isOpen={isCreateCompanyModalOpen}
                onClose={() => setIsCreateCompanyModalOpen(false)}
                onSave={handleCreateCompany}
            />
        </div>
    );
};

const UsageDashboard: React.FC<Pick<MasterConsoleProps, 'allCompanies' | 'allData' | 'allUsers'>> = ({ allCompanies, allData, allUsers }) => {
    const stats = useMemo(() => {
        const totalTasks = Object.values(allData).reduce((sum, data) => sum + data.tasks.length, 0);
        const totalProjects = Object.values(allData).reduce((sum, data) => sum + data.projects.length, 0);
        return {
            totalCompanies: allCompanies.length,
            totalUsers: allUsers.filter(u => u.role !== Role.MASTER_ADMIN).length,
            totalTasks,
            totalProjects
        };
    }, [allCompanies, allData, allUsers]);

    const usersPerCompany = useMemo(() => allCompanies.map(c => ({
        name: c.name,
        users: allUsers.filter(u => u.companyIds.includes(c.id)).length
    })), [allCompanies, allUsers]);

    return (
        <div className="space-y-6">
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Companies" value={stats.totalCompanies.toString()} />
                <StatCard title="Total Users" value={stats.totalUsers.toString()} />
                <StatCard title="Total Tasks" value={stats.totalTasks.toString()} />
                <StatCard title="Total Projects" value={stats.totalProjects.toString()} />
            </div>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">Users per Company</h3>
                 <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={usersPerCompany}>
                        <XAxis dataKey="name" fontSize={12} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="users" fill="#38bdf8" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}

const StatCard: React.FC<{ title: string, value: string }> = ({ title, value }) => (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm">
        <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
        <p className="text-3xl font-bold text-gray-800 dark:text-gray-200 mt-1">{value}</p>
    </div>
);

const NavItem: React.FC<{ icon: JSX.Element; label: string; isActive: boolean; onClick: () => void; }> = ({ icon, label, isActive, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all ${ isActive ? 'bg-sky-500 text-white shadow-md' : 'text-gray-600 dark:text-gray-300 hover:bg-sky-100 dark:hover:bg-sky-500/20' }`}>
    {icon}
    <span className="font-medium">{label}</span>
  </button>
);

const DashboardIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>;
const CompanyIcon = () => <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
const LogoutIcon = () => <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;


export default MasterConsole;
import React, { useMemo } from 'react';
import { Project, User } from '../types';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface BiddingDashboardProps {
  projects: Project[];
  users: User[];
  biddingStages: string[];
}

const StatCard: React.FC<{ title: string; value: string; icon: JSX.Element; }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm flex items-center space-x-4">
        <div className="p-3 rounded-full bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400">
            {icon}
        </div>
        <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{value}</p>
        </div>
    </div>
);

const ReportCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border dark:border-slate-700 flex flex-col h-full">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">{title}</h3>
        {children}
    </div>
);

const COLORS = ['#38bdf8', '#34d399', '#facc15', '#fb923c', '#f87171', '#a78bfa'];

const BiddingDashboard: React.FC<BiddingDashboardProps> = ({ projects, users, biddingStages }) => {
    
    // --- Data Processing ---
    const stats = useMemo(() => {
        const totalBids = projects.length;
        const totalTenderAmount = projects.reduce((sum, p) => sum + p.amount, 0);
        const upcomingSubmissions = projects.filter(p => p.bidSubmissionDate && new Date(p.bidSubmissionDate) > new Date()).length;

        const won = projects.filter(p => p.biddingStage === 'Win bid').length;
        const lost = projects.filter(p => p.biddingStage === 'Lost bid').length;
        const winRate = (won + lost) > 0 ? Math.round((won / (won + lost)) * 100) : 0;

        return { totalBids, totalTenderAmount, upcomingSubmissions, winRate };
    }, [projects]);

    const bidsByStageData = useMemo(() => 
        biddingStages.map(stage => ({
            name: stage,
            value: projects.filter(p => p.biddingStage === stage).length,
        })).filter(d => d.value > 0), 
    [projects, biddingStages]);

    const amountByStageData = useMemo(() =>
        biddingStages.map(stage => ({
            name: stage.replace(' stage', ''),
            amount: projects.filter(p => p.biddingStage === stage).reduce((sum, p) => sum + p.amount, 0) / 100000, // in Lakhs
        })).filter(d => d.amount > 0),
    [projects, biddingStages]);
    
    const bidsByRepData = useMemo(() => {
        const reps = new Map<string, number>();
        projects.forEach(p => {
            if (p.representativeId) {
                reps.set(p.representativeId, (reps.get(p.representativeId) || 0) + 1);
            }
        });
        return Array.from(reps.entries()).map(([userId, count]) => ({
            name: users.find(u => u.id === userId)?.name.split(' ')[0] || 'Unknown',
            bids: count,
        }));
    }, [projects, users]);

    const upcomingDeadlines = useMemo(() =>
        projects
            .filter(p => p.bidSubmissionDate && new Date(p.bidSubmissionDate) >= new Date())
            .sort((a, b) => new Date(a.bidSubmissionDate!).getTime() - new Date(b.bidSubmissionDate!).getTime())
            .slice(0, 5),
    [projects]);

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
                <StatCard title="Total Bids" value={stats.totalBids.toString()} icon={<DocumentIcon />} />
                <StatCard title="Total Tender Value" value={`₹${(stats.totalTenderAmount / 10000000).toFixed(2)} Cr`} icon={<MoneyIcon />} />
                <StatCard title="Upcoming Submissions" value={stats.upcomingSubmissions.toString()} icon={<ClockIcon />} />
                <StatCard title="Win Rate" value={`${stats.winRate}%`} icon={<TrophyIcon />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <ReportCard title="Bids by Stage">
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            {/* FIX: Add `any` type to the props of the Pie component's custom label renderer to resolve TypeScript errors. */}
                            <Pie data={bidsByStageData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} labelLine={false} label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
                                const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                                const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                                return (percent > 0.05) ? <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central">
                                    {`${(percent * 100).toFixed(0)}%`}
                                </text> : null;
                            }}>
                                {bidsByStageData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                            <Tooltip formatter={(value, name) => [`${value} bids`, name]} />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </ReportCard>
                <ReportCard title="Tender Amount by Stage (in ₹ Lakhs)">
                     <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={amountByStageData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <XAxis dataKey="name" fontSize={12} tick={{ fill: 'currentColor' }} className="text-gray-500" />
                            <YAxis fontSize={12} tick={{ fill: 'currentColor' }} className="text-gray-500" />
                            <Tooltip formatter={(value, name) => [`₹${value} Lakhs`, name]} contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', borderColor: '#475569' }}/>
                            <Bar dataKey="amount" fill="#38bdf8" />
                        </BarChart>
                    </ResponsiveContainer>
                </ReportCard>
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                 <ReportCard title="Bids by Representative">
                     <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={bidsByRepData} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                             <XAxis type="number" hide />
                             <YAxis type="category" dataKey="name" width={80} fontSize={12} tick={{ fill: 'currentColor' }} className="text-gray-500" />
                             <Tooltip contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', borderColor: '#475569' }} />
                             <Bar dataKey="bids" fill="#34d399" />
                        </BarChart>
                     </ResponsiveContainer>
                 </ReportCard>
                <ReportCard title="Upcoming Deadlines">
                    <ul className="space-y-3">
                        {upcomingDeadlines.map(project => (
                             <li key={project.id} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-slate-700/50 rounded-md">
                                <div>
                                    <p className="font-medium text-gray-800 dark:text-gray-200 truncate pr-2">{project.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{project.clientName}</p>
                                </div>
                                <p className="text-sm font-semibold text-red-600 dark:text-red-400 flex-shrink-0">
                                    {new Date(project.bidSubmissionDate!).toLocaleDateString()}
                                </p>
                            </li>
                        ))}
                        {upcomingDeadlines.length === 0 && (
                            <p className="text-center text-gray-500 dark:text-gray-400 py-8">No upcoming deadlines.</p>
                        )}
                    </ul>
                </ReportCard>
            </div>
        </div>
    );
};

// Icons
const DocumentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const MoneyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const TrophyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 11l3-3m0 0l3 3m-3-3v8m0-13a9 9 0 110 18 9 9 0 010-18z" /></svg>;

export default BiddingDashboard;
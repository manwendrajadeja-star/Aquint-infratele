import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Task, User, TaskStatus, Role } from '../types';

interface DashboardProps {
  user: User;
  tasks: Task[];
}

const StatCard: React.FC<{ title: string; value: number; icon: JSX.Element; color: string }> = ({ title, value, icon, color }) => (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm flex items-center space-x-4">
        <div className={`p-3 rounded-full ${color}`}>
            {icon}
        </div>
        <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{value}</p>
        </div>
    </div>
);

const Dashboard: React.FC<DashboardProps> = ({ user, tasks }) => {
  // FIX: Used Role enum for comparison instead of string literal 'admin'.
  const userTasks = user.role === Role.COMPANY_ADMIN ? tasks : tasks.filter(t => t.assignee.id === user.id);
  const now = new Date();

  const completedTasks = userTasks.filter(t => t.status === TaskStatus.COMPLETED).length;
  const onGoingTasks = userTasks.filter(t => t.status === TaskStatus.IN_PROGRESS || t.status === TaskStatus.IN_REVIEW).length;
  const overdueTasks = userTasks.filter(t => t.dueDate < now && t.status !== TaskStatus.COMPLETED).length;

  const taskStatusData = Object.values(TaskStatus).map(status => ({
      name: status.replace(' Task', ''), // Shorten names for mobile
      tasks: tasks.filter(t => t.status === status).length
  }));

  return (
    <div className="space-y-6">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">Welcome back, {user.name.split(' ')[0]}!</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <StatCard title="Completed Tasks" value={completedTasks} color="bg-green-100 text-green-600 dark:bg-green-500/20 dark:text-green-400" icon={<CheckIcon />} />
        <StatCard title="Ongoing Tasks" value={onGoingTasks} color="bg-blue-100 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400" icon={<ClockIcon />} />
        <StatCard title="Overdue Tasks" value={overdueTasks} color="bg-red-100 text-red-600 dark:bg-red-500/20 dark:text-red-400" icon={<WarningIcon />} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">Task Status Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={taskStatusData}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="name" fontSize={12} tick={{ fill: '#94a3b8' }} />
              <YAxis tick={{ fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(30, 41, 59, 0.9)',
                  borderColor: '#475569',
                  color: '#e2e8f0',
                }}
                itemStyle={{ color: '#e2e8f0' }}
              />
              <Legend wrapperStyle={{ color: '#e2e8f0' }} />
              <Bar dataKey="tasks" fill="#38bdf8" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">Upcoming Deadlines</h3>
            <ul className="space-y-3">
                {tasks
                    .filter(t => t.status !== TaskStatus.COMPLETED && t.dueDate > now)
                    .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
                    .slice(0, 5)
                    .map(task => (
                        <li key={task.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md">
                            <div>
                                <p className="font-medium text-gray-800 dark:text-gray-200 truncate pr-2">{task.title}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">To: {task.assignee.name.split(' ')[0]}</p>
                            </div>
                            <p className="text-sm font-semibold text-sky-600 dark:text-sky-400 flex-shrink-0">{task.dueDate.toLocaleDateString()}</p>
                        </li>
                    ))
                }
            </ul>
        </div>
      </div>
    </div>
  );
};

// SVG Icons
const CheckIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
    </svg>
);
const ClockIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const WarningIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
);


export default Dashboard;
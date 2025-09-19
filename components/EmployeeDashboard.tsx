import React from 'react';
import { User, Task, TaskStatus, AttendanceRecord, LeaveRequest, LeaveType, LeaveRequestStatus, Priority, LeavePolicy } from '../types';

interface EmployeeDashboardProps {
  user: User;
  tasks: Task[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  onClockIn: () => void;
  onClockOut: () => void;
  onApplyLeave: () => void;
  onSelectTask: (task: Task) => void;
  isClockedIn: boolean;
  settings: {
    showAttendance: boolean;
    showTasks: boolean;
    showLeave: boolean;
  };
  // FIX: Add leavePolicy to props
  leavePolicy: LeavePolicy;
}

const StatCard: React.FC<{ title: string; value: string; icon: JSX.Element; }> = ({ title, value, icon }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm flex items-center space-x-4">
        <div className="p-3 rounded-full bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400">
            {icon}
        </div>
        <div>
            <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">{title}</p>
            <p className="text-xl font-bold text-gray-800 dark:text-gray-200">{value}</p>
        </div>
    </div>
);

const getPriorityClasses = (priority: Priority) => {
    switch(priority) {
        case Priority.URGENT: return 'border-red-500 bg-red-50 dark:bg-red-500/10';
        case Priority.HIGH: return 'border-orange-500 bg-orange-50 dark:bg-orange-500/10';
        case Priority.MEDIUM: return 'border-yellow-500 bg-yellow-50 dark:bg-yellow-500/10';
        case Priority.LOW: return 'border-green-500 bg-green-50 dark:bg-green-500/10';
        default: return 'border-gray-300 bg-gray-50 dark:border-gray-600 dark:bg-gray-700/20';
    }
}

const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({ user, tasks, attendanceRecords, leaveRequests, onClockIn, onClockOut, onApplyLeave, onSelectTask, isClockedIn, settings, leavePolicy }) => {
  
  const now = new Date();
  const myTasks = tasks.filter(t => t.status !== TaskStatus.COMPLETED);
  const overdueTasks = myTasks.filter(t => t.dueDate < now);
  const upcomingTasks = myTasks.filter(t => t.dueDate >= now).sort((a,b) => a.dueDate.getTime() - b.dueDate.getTime());
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const presentDaysThisMonth = new Set(
    attendanceRecords
      .filter(r => {
        const recordDate = new Date(r.clockInTime);
        return recordDate.getMonth() === currentMonth && recordDate.getFullYear() === currentYear;
      })
      .map(r => r.clockInTime.toDateString())
  ).size;

  const calculateLeaveTaken = (leaveType: LeaveType) => {
    return leaveRequests
      .filter(req => req.user.id === user.id && req.leaveType === leaveType && req.status === LeaveRequestStatus.APPROVED)
      .reduce((acc, req) => {
        const start = new Date(req.startDate);
        const end = new Date(req.endDate);
        const diffTime = Math.abs(end.getTime() - start.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        return acc + diffDays;
      }, 0);
  };
  
  const annualLeaveTaken = calculateLeaveTaken(LeaveType.ANNUAL);
  const sickLeaveTaken = calculateLeaveTaken(LeaveType.SICK);
  // FIX: Use the leavePolicy from props instead of a removed constant.
  const annualLeaveBalance = (leavePolicy?.[LeaveType.ANNUAL] || 0) - annualLeaveTaken;
  const sickLeaveBalance = (leavePolicy?.[LeaveType.SICK] || 0) - sickLeaveTaken;
  
  const showStatsGrid = settings.showAttendance || settings.showLeave;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">Hello, {user.name.split(' ')[0]}!</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Here’s what’s on your plate today.</p>
        </div>
        <div className="flex space-x-2 w-full sm:w-auto">
           {isClockedIn ? 
              <button onClick={onClockOut} className="w-full text-center px-4 py-2 bg-red-500 text-white font-semibold rounded-lg shadow hover:bg-red-600 transition-all transform active:scale-95">Clock Out</button>
              :
              <button onClick={onClockIn} className="w-full text-center px-4 py-2 bg-green-500 text-white font-semibold rounded-lg shadow hover:bg-green-600 transition-all transform active:scale-95">Clock In</button>
            }
          <button onClick={onApplyLeave} className="w-full text-center px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95">Apply Leave</button>
        </div>
      </div>
      
      {showStatsGrid && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {settings.showAttendance && <StatCard title="Present This Month" value={`${presentDaysThisMonth} Days`} icon={<CalendarIcon />} />}
          {settings.showLeave && <StatCard title="Annual Leave Balance" value={`${annualLeaveBalance} Days`} icon={<BeachIcon />} />}
          {settings.showLeave && <StatCard title="Sick Leave Balance" value={`${sickLeaveBalance} Days`} icon={<HealthIcon />} />}
        </div>
      )}

      {settings.showTasks && (
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-4">My Tasks ({myTasks.length})</h3>
          {myTasks.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">You have no pending tasks. Great job!</p>
          ) : (
            <div className="space-y-4">
              {overdueTasks.length > 0 && (
                  <div>
                      <h4 className="text-sm font-bold text-red-600 dark:text-red-400 mb-2">OVERDUE ({overdueTasks.length})</h4>
                      <ul className="space-y-2">
                          {overdueTasks.map(task => (
                              <TaskItem key={task.id} task={task} onSelectTask={onSelectTask} isOverdue={true} />
                          ))}
                      </ul>
                  </div>
              )}
              {upcomingTasks.length > 0 && (
                  <div>
                      <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 mb-2">UPCOMING ({upcomingTasks.length})</h4>
                      <ul className="space-y-2">
                          {upcomingTasks.map(task => (
                            <TaskItem key={task.id} task={task} onSelectTask={onSelectTask} />
                          ))}
                      </ul>
                  </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const TaskItem: React.FC<{task: Task, onSelectTask: (task: Task) => void, isOverdue?: boolean}> = ({ task, onSelectTask, isOverdue }) => {
    const priorityClasses = getPriorityClasses(task.priority);
    const daysOverdue = isOverdue ? Math.ceil((new Date().getTime() - task.dueDate.getTime()) / (1000 * 3600 * 24)) : 0;
    
    return (
        <li onClick={() => onSelectTask(task)} className={`p-3 rounded-md flex items-center justify-between cursor-pointer hover:shadow-md transition-shadow border-l-4 ${priorityClasses}`}>
            <div>
                <p className="font-medium text-gray-800 dark:text-gray-200">{task.title}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">From: {task.creator.name}</p>
            </div>
            {isOverdue ? (
                <p className="text-sm font-semibold text-red-600 dark:text-red-400 flex-shrink-0">{daysOverdue} day{daysOverdue > 1 ? 's' : ''} overdue</p>
            ) : (
                <p className="text-sm font-semibold text-gray-600 dark:text-gray-300 flex-shrink-0">Due: {task.dueDate.toLocaleDateString()}</p>
            )}
        </li>
    );
};

// SVG Icons
const CalendarIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const BeachIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const HealthIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;

export default EmployeeDashboard;
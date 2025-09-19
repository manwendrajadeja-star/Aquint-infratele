import React, { useState, useMemo } from 'react';
import { Task, Project, User, AttendanceRecord, LeaveRequest, ApprovalRequest, TaskStatus, Priority, ProjectType, ProjectStatus, LeaveRequestStatus, LeaveType, ApprovalStatus } from '../types';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

// Props for the main Reports component
interface ReportsProps {
  tasks: Task[];
  projects: Project[];
  users: User[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  approvalRequests: ApprovalRequest[];
}

// --- Helper Functions ---

// Generic function to export data array to a CSV file
const exportToCSV = (items: any[], fileName: string) => {
    if (!items || items.length === 0) {
        alert("No data available for export with the current filters.");
        return;
    }
    const header = Object.keys(items[0]);
    const csvContent = [
        header.join(','),
        ...items.map(item =>
            header
                .map(fieldName => {
                    let field = item[fieldName];
                    if (field === null || field === undefined) return '';
                    let stringField = String(field);
                    // Escape quotes and wrap in quotes if it contains a comma
                    if (stringField.includes(',')) {
                        return `"${stringField.replace(/"/g, '""')}"`;
                    }
                    return stringField;
                })
                .join(',')
        )
    ].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", fileName);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

// --- Reusable Components ---

const ReportCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border dark:border-slate-700 flex flex-col">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-3">{title}</h3>
        {children}
    </div>
);

const FilterRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-sm">
        <label className="font-medium text-gray-600 dark:text-gray-400 mb-1 sm:mb-0">{label}</label>
        {children}
    </div>
);

const SelectFilter: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
    <select {...props} className="form-input text-sm w-full sm:w-48" />
);

const DateFilter: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
    <input type="date" {...props} className="form-input text-sm w-full sm:w-48" />
);

// --- Report Modules ---

const TasksReportModule: React.FC<{ tasks: Task[], users: User[] }> = ({ tasks, users }) => {
    const [filters, setFilters] = useState({ status: 'all', priority: 'all', assigneeId: 'all' });

    const filteredTasks = useMemo(() => tasks.filter(t => 
        (filters.status === 'all' || t.status === filters.status) &&
        (filters.priority === 'all' || t.priority === filters.priority) &&
        (filters.assigneeId === 'all' || t.assignee.id === filters.assigneeId)
    ), [tasks, filters]);

    const taskStatusData = Object.values(TaskStatus).map(status => ({
        name: status,
        value: filteredTasks.filter(t => t.status === status).length,
    })).filter(d => d.value > 0);

    const handleExport = () => {
        const dataToExport = filteredTasks.map(t => ({
            id: t.id,
            title: t.title,
            status: t.status,
            priority: t.priority,
            assignee: t.assignee.name,
            creator: t.creator.name,
            due_date: t.dueDate.toLocaleDateString(),
            completed: t.creatorApproved && t.assigneeApproved,
            description: t.description,
        }));
        exportToCSV(dataToExport, 'tasks_report.csv');
    };

    return (
        <ReportCard title="Tasks Report">
            <div className="space-y-3 mb-4">
                <FilterRow label="Status"><SelectFilter value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
                    <option value="all">All Statuses</option>
                    {Object.values(TaskStatus).map(s => <option key={s} value={s}>{s}</option>)}
                </SelectFilter></FilterRow>
                <FilterRow label="Priority"><SelectFilter value={filters.priority} onChange={e => setFilters({...filters, priority: e.target.value})}>
                    <option value="all">All Priorities</option>
                    {Object.values(Priority).map(p => <option key={p} value={p}>{p}</option>)}
                </SelectFilter></FilterRow>
                <FilterRow label="Assignee"><SelectFilter value={filters.assigneeId} onChange={e => setFilters({...filters, assigneeId: e.target.value})}>
                    <option value="all">All Assignees</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </SelectFilter></FilterRow>
            </div>
            <div className="h-48 mb-4"><ResponsiveContainer>
                <PieChart><Pie data={taskStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={60} fill="#8884d8" label>
                    {taskStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie><Tooltip /></PieChart>
            </ResponsiveContainer></div>
            <button onClick={handleExport} className="mt-auto w-full bg-sky-500 text-white font-semibold py-2 rounded-lg hover:bg-sky-600 transition-colors">Export ({filteredTasks.length})</button>
        </ReportCard>
    );
};

const AttendanceReportModule: React.FC<{ records: AttendanceRecord[], users: User[] }> = ({ records, users }) => {
    const [filters, setFilters] = useState({ userId: 'all', startDate: '', endDate: '' });

    const filteredRecords = useMemo(() => records.filter(r => {
        const recordDate = r.clockInTime.getTime();
        const start = filters.startDate ? new Date(filters.startDate).getTime() : 0;
        const end = filters.endDate ? new Date(filters.endDate).setHours(23,59,59,999) : Infinity;
        return (filters.userId === 'all' || r.userId === filters.userId) && (recordDate >= start && recordDate <= end);
    }), [records, filters]);

    const handleExport = () => {
        const dataToExport = filteredRecords.map(r => ({
            employee_name: users.find(u => u.id === r.userId)?.name || 'N/A',
            date: r.clockInTime.toLocaleDateString(),
            clock_in: r.clockInTime.toLocaleTimeString(),
            clock_out: r.clockOutTime?.toLocaleTimeString() || 'N/A',
            duration_hours: r.duration,
            clock_in_location: r.clockInLocation?.address || 'N/A'
        }));
        exportToCSV(dataToExport, 'attendance_report.csv');
    };

    return (
        <ReportCard title="Attendance Report">
            <div className="space-y-3 mb-4">
                <FilterRow label="Employee"><SelectFilter value={filters.userId} onChange={e => setFilters({...filters, userId: e.target.value})}>
                    <option value="all">All Employees</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </SelectFilter></FilterRow>
                <FilterRow label="Start Date"><DateFilter value={filters.startDate} onChange={e => setFilters({...filters, startDate: e.target.value})} /></FilterRow>
                <FilterRow label="End Date"><DateFilter value={filters.endDate} onChange={e => setFilters({...filters, endDate: e.target.value})} /></FilterRow>
            </div>
             <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4 flex-1">Visualizations for attendance coming soon.</p>
            <button onClick={handleExport} className="mt-auto w-full bg-sky-500 text-white font-semibold py-2 rounded-lg hover:bg-sky-600 transition-colors">Export ({filteredRecords.length})</button>
        </ReportCard>
    );
};

const ProjectsReportModule: React.FC<{ projects: Project[], users: User[] }> = ({ projects, users }) => {
    const [filters, setFilters] = useState({ type: 'all', status: 'all', managerId: 'all' });
    
    const filteredProjects = useMemo(() => projects.filter(p => 
        (filters.type === 'all' || p.projectType === filters.type) &&
        (filters.status === 'all' || p.status === filters.status) &&
        (filters.managerId === 'all' || p.projectManager.id === filters.managerId)
    ), [projects, filters]);

    const handleExport = () => {
        const dataToExport = filteredProjects.map(p => ({
            code: p.code,
            name: p.name,
            type: p.projectType,
            status: p.projectType === ProjectType.BID ? p.biddingStage : p.status,
            client: p.clientName,
            project_manager: p.projectManager.name,
            amount: p.amount,
            start_date: p.startDate.toLocaleDateString(),
            percent_complete: p.percentComplete
        }));
        exportToCSV(dataToExport, 'projects_report.csv');
    };

    return (
        <ReportCard title="Projects Report">
            <div className="space-y-3 mb-4">
                <FilterRow label="Type"><SelectFilter value={filters.type} onChange={e => setFilters({...filters, type: e.target.value})}>
                    <option value="all">All Types</option>
                    {Object.values(ProjectType).map(s => <option key={s} value={s}>{s}</option>)}
                </SelectFilter></FilterRow>
                <FilterRow label="Status"><SelectFilter value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
                    <option value="all">All Statuses</option>
                    {Object.values(ProjectStatus).map(p => <option key={p} value={p}>{p}</option>)}
                </SelectFilter></FilterRow>
                <FilterRow label="Manager"><SelectFilter value={filters.managerId} onChange={e => setFilters({...filters, managerId: e.target.value})}>
                    <option value="all">All Managers</option>
                    {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </SelectFilter></FilterRow>
            </div>
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4 flex-1">Visualizations for projects coming soon.</p>
            <button onClick={handleExport} className="mt-auto w-full bg-sky-500 text-white font-semibold py-2 rounded-lg hover:bg-sky-600 transition-colors">Export ({filteredProjects.length})</button>
        </ReportCard>
    );
};

// Main Component
const Reports: React.FC<ReportsProps> = (props) => {
    return (
        <div className="space-y-6">
            <header>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">Data Export & Reports</h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">Select a data module, apply filters, and export the data as a CSV file.</p>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <TasksReportModule tasks={props.tasks} users={props.users} />
                <ProjectsReportModule projects={props.projects} users={props.users} />
                <AttendanceReportModule records={props.attendanceRecords} users={props.users} />
            </div>

            <style>{`
              .form-input {
                  padding: 0.5rem 0.75rem;
                  border-radius: 0.5rem;
                  outline: none;
                  background-color: white;
                  border: 1px solid #D1D5DB;
              }
              .dark .form-input {
                  background-color: #374151;
                  border-color: #4B5563;
                  color: #E5E7EB;
              }
              .form-input:focus {
                  box-shadow: 0 0 0 1px #0ea5e9;
                  border-color: #0ea5e9;
              }
              .recharts-wrapper .recharts-surface {
                overflow: visible;
              }
            `}</style>
        </div>
    );
};

export default Reports;
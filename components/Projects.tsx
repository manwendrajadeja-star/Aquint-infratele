import React, { useState } from 'react';
import { User, Project, ProjectStatus, ProjectType, Role } from '../types';
import BiddingDashboard from './BiddingDashboard';

interface ProjectsProps {
  currentUser: User;
  projects: Project[];
  onOpenCreateModal: (projectType: ProjectType) => void;
  onSelectProject: (project: Project) => void;
  activeFilter: ProjectType;
  biddingStages: string[];
  onUpdateProjectStage: (projectId: string, newStage: string) => void;
  allUsers: User[];
}

const getStatusClasses = (status: ProjectStatus | string) => {
    switch (status) {
        case ProjectStatus.IN_PROGRESS:
        case 'Bid processing stage':
        case 'Bid submitted stage':
            return 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300';
        case ProjectStatus.COMPLETED:
        case 'Win bid':
            return 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300';
        case ProjectStatus.ON_HOLD:
        case 'Advertising stage':
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300';
        case 'Lost bid':
        case 'Not participate':
            return 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-300';
        case ProjectStatus.NOT_STARTED:
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
        default:
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
};

const Projects: React.FC<ProjectsProps> = ({ currentUser, projects, onOpenCreateModal, onSelectProject, activeFilter, biddingStages, onUpdateProjectStage, allUsers }) => {
  const [viewMode, setViewMode] = useState<'table' | 'kanban' | 'dashboard'>(
    activeFilter === ProjectType.BID ? 'dashboard' : 'kanban'
  );

  const filteredProjects = projects.filter(p => p.projectType === activeFilter);

  return (
    <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">
                {activeFilter === ProjectType.ACTIVE ? 'Live Projects' : 'Bidding Stage'}
            </h2>
            <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center p-1 bg-gray-200 dark:bg-slate-700 rounded-lg">
                    {activeFilter === ProjectType.BID && <ToggleButton active={viewMode === 'dashboard'} onClick={() => setViewMode('dashboard')}><DashboardIcon /></ToggleButton>}
                    <ToggleButton active={viewMode === 'table'} onClick={() => setViewMode('table')}><TableViewIcon /></ToggleButton>
                    <ToggleButton active={viewMode === 'kanban'} onClick={() => setViewMode('kanban')}><KanbanViewIcon /></ToggleButton>
                </div>
                {/* FIX: Used Role enum for comparison instead of string literal 'admin'. */}
                {currentUser.role === Role.COMPANY_ADMIN && (
                    <button 
                        onClick={() => onOpenCreateModal(activeFilter)} 
                        className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95 w-full sm:w-auto"
                    >
                        + Create Project
                    </button>
                )}
            </div>
        </div>

        {viewMode === 'table' ? (
            <TableView projects={filteredProjects} onSelectProject={onSelectProject} />
        ) : viewMode === 'kanban' ? (
            <KanbanView 
                projects={filteredProjects} 
                onSelectProject={onSelectProject} 
                projectType={activeFilter} 
                biddingStages={biddingStages}
                onUpdateProjectStage={onUpdateProjectStage}
            />
        ) : (
             <BiddingDashboard 
                projects={filteredProjects} 
                users={allUsers} 
                biddingStages={biddingStages} 
            />
        )}
    </div>
  );
};

const ToggleButton: React.FC<{active: boolean, onClick: () => void, children: React.ReactNode}> = ({ active, onClick, children }) => (
    <button onClick={onClick} className={`px-3 py-1 text-sm font-semibold rounded-md transition-colors focus:outline-none ${active ? 'bg-white dark:bg-slate-800 shadow text-sky-600 dark:text-sky-400' : 'text-gray-600 dark:text-gray-300 hover:bg-white/50 dark:hover:bg-slate-600/50'}`}>
        {children}
    </button>
);

const TableView: React.FC<{projects: Project[], onSelectProject: (project: Project) => void}> = ({ projects, onSelectProject }) => (
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600 dark:text-gray-400">
                <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-slate-700">
                    <tr>
                        <th scope="col" className="px-6 py-3">Code</th>
                        <th scope="col" className="px-6 py-3">Project Name</th>
                        <th scope="col" className="px-6 py-3">Client</th>
                        <th scope="col" className="px-6 py-3">Manager/Rep</th>
                        <th scope="col" className="px-6 py-3">Amount</th>
                        <th scope="col" className="px-6 py-3">Status</th>
                        <th scope="col" className="px-6 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {projects.map(project => {
                        const status = project.projectType === ProjectType.BID ? project.biddingStage : project.status;
                        return (
                            <tr key={project.id} className="bg-white dark:bg-slate-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-700/60">
                                <td className="px-6 py-4 font-mono text-gray-500 dark:text-gray-400">{project.code}</td>
                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{project.name}</td>
                                <td className="px-6 py-4">{project.clientName}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center space-x-2">
                                        <img src={project.projectManager.avatar} alt={project.projectManager.name} className="w-6 h-6 rounded-full" />
                                        <span>{project.projectManager.name}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4 font-medium">₹{project.amount.toLocaleString('en-IN')}</td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusClasses(status || '')}`}>
                                        {status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <button onClick={() => onSelectProject(project)} className="font-medium text-sky-600 dark:text-sky-400 hover:underline">Details</button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    </div>
);

interface KanbanViewProps {
    projects: Project[];
    onSelectProject: (project: Project) => void;
    projectType: ProjectType;
    biddingStages: string[];
    onUpdateProjectStage: (projectId: string, newStage: string) => void;
}

const KanbanView: React.FC<KanbanViewProps> = ({ projects, onSelectProject, projectType, biddingStages, onUpdateProjectStage }) => {
    const columns = projectType === ProjectType.BID ? biddingStages : Object.values(ProjectStatus);
    
    const isDraggable = projectType === ProjectType.BID;

    const handleDragStart = (e: React.DragEvent, projectId: string) => {
        if (isDraggable) {
            e.dataTransfer.setData("projectId", projectId);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        if (isDraggable) {
            e.preventDefault();
        }
    };

    const handleDrop = (e: React.DragEvent, status: ProjectStatus | string) => {
        const projectId = e.dataTransfer.getData("projectId");
        if (projectId && isDraggable) {
            onUpdateProjectStage(projectId, status as string);
        }
    };

    return (
        <div className="flex overflow-x-auto space-x-4 pb-4">
            {columns.map(status => {
                 const columnProjects = projects.filter(p => 
                    (projectType === ProjectType.BID ? p.biddingStage : p.status) === status
                );
                return (
                    <div 
                        key={status}
                        className="bg-gray-100 dark:bg-slate-800/50 rounded-lg p-4 w-72 flex-shrink-0"
                        onDrop={isDraggable ? e => handleDrop(e, status) : undefined}
                        onDragOver={isDraggable ? handleDragOver : undefined}
                    >
                        <h3 className="font-bold text-lg text-gray-700 dark:text-gray-300 mb-4 pb-2 border-b-2 border-sky-400 capitalize">{status} ({columnProjects.length})</h3>
                        <div className="h-full space-y-3">
                            {columnProjects.map(project => (
                                <div key={project.id}
                                    draggable={isDraggable}
                                    onDragStart={isDraggable ? e => handleDragStart(e, project.id) : undefined}
                                    onClick={() => onSelectProject(project)}
                                    className={`bg-white dark:bg-slate-800 p-3 rounded-lg shadow-sm hover:shadow-md dark:hover:bg-slate-700/60 transition-all border-l-4 border-sky-500 ${isDraggable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'}`}
                                >
                                    <h4 className="font-semibold text-gray-800 dark:text-gray-200">{project.name}</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{project.clientName}</p>
                                    <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
                                        <span>{project.code}</span>
                                        <div className="flex items-center -space-x-2">
                                            {[project.projectManager, ...project.associatedEmployees].slice(0, 3).map(u => (
                                                <img key={u.id} src={u.avatar} alt={u.name} className="w-5 h-5 rounded-full border-2 border-white dark:border-slate-800"/>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )
            })}
        </div>
    );
};

// Icons
const TableViewIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" /></svg>;
const KanbanViewIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" /></svg>;
const DashboardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>;

export default Projects;
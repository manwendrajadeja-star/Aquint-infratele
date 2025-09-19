import React, { useState, useMemo, useRef, useEffect } from 'react';
import { User, Project, ProjectMilestone, ProjectTask, ProjectSubTask, ProjectAttachment, ProjectStatus, ProjectFolder, ProjectType, Attachment, ProjectIssue, IssueStatus, DPR, DPRStatus, Role } from '../types';
import StructureEditorModal from './StructureEditorModal';
import IssueDetailModal from './IssueDetailModal';
import { generateText } from '../services/geminiService';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';


interface ProjectDetailProps {
  project: Project;
  onBack: () => void;
  onUpdateProject: (updatedProject: Project) => void;
  currentUser: User;
  allUsers: User[];
  onOpenDPRModal: () => void;
  dprs: DPR[];
}

// --- Project Dashboard for Overview Tab ---
const ProjectDashboard: React.FC<{ project: Project }> = ({ project }) => {
    const {
        pendingTasks,
        completedTasks,
        openIssues,
        taskStatusData
    } = useMemo(() => {
        const allTasksAndSubtasks: (ProjectTask | ProjectSubTask)[] = [];
        project.milestones.forEach(milestone => {
            milestone.tasks.forEach(task => {
                if (task.subTasks && task.subTasks.length > 0) {
                    allTasksAndSubtasks.push(...task.subTasks);
                } else {
                    allTasksAndSubtasks.push(task);
                }
            });
        });

        const completed = allTasksAndSubtasks.filter(t => t.percentComplete === 100).length;
        const pending = allTasksAndSubtasks.length - completed;
        const issues = project.issues?.filter(i => i.status === IssueStatus.OPEN || i.status === IssueStatus.IN_PROGRESS).length || 0;

        const notStarted = allTasksAndSubtasks.filter(t => t.percentComplete === 0).length;
        const inProgress = allTasksAndSubtasks.filter(t => t.percentComplete > 0 && t.percentComplete < 100).length;

        const statusData = [
            { name: 'Completed', value: completed },
            { name: 'In Progress', value: inProgress },
            { name: 'Not Started', value: notStarted },
        ].filter(d => d.value > 0);

        return {
            pendingTasks: pending,
            completedTasks: completed,
            openIssues: issues,
            taskStatusData: statusData
        };
    }, [project]);
    
    const COLORS = ['#34d399', '#facc15', '#9ca3af']; // Green, Yellow, Gray

    const StatCard = ({ title, value, icon }: { title: string, value: number, icon: JSX.Element }) => (
        <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg flex items-center gap-4 border dark:border-slate-700">
            <div className="p-3 rounded-full bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400">
                {icon}
            </div>
            <div>
                <p className="text-2xl font-bold text-gray-800 dark:text-gray-200">{value}</p>
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{title}</p>
            </div>
        </div>
    );
    
    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard title="Pending Tasks" value={pendingTasks} icon={<PendingTasksIcon />} />
                <StatCard title="Completed Tasks" value={completedTasks} icon={<CompletedTasksIcon />} />
                <StatCard title="Open Issues" value={openIssues} icon={<IssuesIcon />} />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                <div className="lg:col-span-3">
                     <InfoCard title="Task Status Breakdown">
                        <ResponsiveContainer width="100%" height={250}>
                             <PieChart>
                                <Pie data={taskStatusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} fill="#8884d8" label>
                                    {taskStatusData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: 'rgba(30, 41, 59, 0.9)', borderColor: '#475569' }} />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    </InfoCard>
                </div>
                <div className="lg:col-span-2">
                    <InfoCard title="Scope / Description">
                        <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap h-[250px] overflow-y-auto">
                            {project.description || 'No description provided.'}
                        </p>
                    </InfoCard>
                </div>
            </div>
        </div>
    );
};

// --- NEW Work Breakdown Components ---

const ProgressBar: React.FC<{ progress: number }> = ({ progress }) => (
    <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2.5">
        <div 
            className="bg-sky-500 h-2.5 rounded-full transition-all duration-300" 
            style={{ width: `${progress}%` }}
        ></div>
    </div>
);

const EditableProgress: React.FC<{ value: number, onCommit: (value: number) => void, canUpdate: boolean, hasQuantity: boolean }> = ({ value, onCommit, canUpdate, hasQuantity }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [currentValue, setCurrentValue] = useState(value);
    
    const isUpdatable = canUpdate && !hasQuantity;

    useEffect(() => {
        setCurrentValue(value);
    }, [value]);

    const handleCommit = () => {
        if (currentValue !== value) {
            onCommit(currentValue);
        }
        setIsEditing(false);
    };

    if (!isUpdatable) {
        return <span className="font-semibold text-sky-600 dark:text-sky-400 w-12 text-right">{value}%</span>;
    }

    return (
        <div className="flex items-center gap-2 w-full sm:w-48">
            {isEditing ? (
                 <input 
                    type="range" 
                    min="0" max="100" step="1" 
                    value={currentValue} 
                    onChange={e => setCurrentValue(Number(e.target.value))}
                    onMouseUp={handleCommit}
                    onBlur={handleCommit}
                    className="w-full accent-sky-500" 
                    autoFocus
                />
            ) : (
                <div className="flex-1" />
            )}
           
            <span 
                className="font-semibold text-sky-600 dark:text-sky-400 w-12 text-right cursor-pointer"
                onClick={() => setIsEditing(!isEditing)}
            >
                {currentValue}%
            </span>
        </div>
    );
};

const ItemDetails: React.FC<{ item: ProjectTask | ProjectSubTask }> = ({ item }) => {
    const completedQty = item.completedQuantity || 0;
    const totalQty = item.quantity || 0;
    const rate = item.rate || 0;
    const balanceQty = totalQty - completedQty;
    const completedAmount = completedQty * rate;

    return (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs border-t dark:border-slate-700/50 pt-3">
            <div>
                <h5 className="flex items-center gap-1.5 font-semibold text-gray-500 dark:text-gray-400 mb-1"><CubeIcon /> Quantity</h5>
                <ul className="space-y-1 pl-5">
                    <li className="flex justify-between"><span>Total:</span> <span className="font-mono">{totalQty}</span></li>
                    <li className="flex justify-between text-green-600 dark:text-green-400"><span>Completed:</span> <span className="font-mono">{completedQty}</span></li>
                    <li className="flex justify-between"><span>Balance:</span> <span className="font-mono">{balanceQty}</span></li>
                </ul>
            </div>
            <div>
                <h5 className="flex items-center gap-1.5 font-semibold text-gray-500 dark:text-gray-400 mb-1"><CashIcon /> Financials</h5>
                <ul className="space-y-1 pl-5">
                    <li className="flex justify-between"><span>Rate:</span> <span className="font-mono">₹{rate.toLocaleString()}</span></li>
                    <li className="flex justify-between text-green-600 dark:text-green-400"><span>Completed:</span> <span className="font-mono">₹{completedAmount.toLocaleString()}</span></li>
                    <li className="flex justify-between font-bold text-gray-800 dark:text-gray-200"><span>Total:</span> <span className="font-mono">₹{(item.totalAmount || 0).toLocaleString()}</span></li>
                </ul>
            </div>
        </div>
    );
};


const SubTaskItem: React.FC<{ subTask: ProjectSubTask; onUpdate: (id: string, value: number) => void; canUpdate: boolean }> = ({ subTask, onUpdate, canUpdate }) => {
    return (
        <div className="bg-gray-50 dark:bg-slate-800/60 rounded-lg p-3">
            <div className="flex justify-between items-center">
                <span className="font-medium text-gray-800 dark:text-gray-200 text-sm" title={subTask.name}>{subTask.name}</span>
            </div>
             <div className="flex items-center gap-2 mt-2">
                <ProgressBar progress={subTask.percentComplete} />
                <EditableProgress value={subTask.percentComplete} onCommit={(val) => onUpdate(subTask.id, val)} canUpdate={canUpdate} hasQuantity={!!subTask.quantity} />
            </div>
            {(subTask.quantity || subTask.rate) && <ItemDetails item={subTask} />}
        </div>
    );
};

const TaskItem: React.FC<{ 
    task: ProjectTask; 
    onUpdate: (id: string, value: number, type: 'task' | 'subtask') => void; 
    canUpdate: boolean;
}> = ({ task, onUpdate, canUpdate }) => {
    const [isExpanded, setIsExpanded] = useState(true);
    const hasSubTasks = task.subTasks && task.subTasks.length > 0;

    return (
        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border dark:border-slate-700/50">
            <div 
                className={`flex items-center gap-2 p-3 ${hasSubTasks ? 'cursor-pointer' : ''}`}
                onClick={() => hasSubTasks && setIsExpanded(!isExpanded)}
            >
                {hasSubTasks ? <ChevronDownIcon className={`w-5 h-5 transition-transform flex-shrink-0 ${isExpanded ? '' : '-rotate-90'}`} /> : <div className="w-5 h-5 flex-shrink-0" />}
                <span className="font-semibold text-gray-800 dark:text-gray-200 truncate flex-1" title={task.name}>{task.name}</span>
                <span className="font-semibold text-gray-700 dark:text-gray-300 tabular-nums text-sm">₹{task.totalAmount?.toLocaleString() || '-'}</span>
            </div>
            
            {!hasSubTasks && (
                <div className="px-3 pb-3">
                    <div className="flex items-center gap-2">
                        <ProgressBar progress={task.percentComplete} />
                        <EditableProgress value={task.percentComplete} onCommit={(val) => onUpdate(task.id, val, 'task')} canUpdate={canUpdate} hasQuantity={!!task.quantity} />
                    </div>
                    {(task.quantity || task.rate) && <ItemDetails item={task} />}
                </div>
            )}
            
            {isExpanded && hasSubTasks && (
                <div className="pl-6 pr-2 pb-2 space-y-2">
                    {task.subTasks.map(subTask => (
                        <SubTaskItem key={subTask.id} subTask={subTask} onUpdate={(id, val) => onUpdate(id, val, 'subtask')} canUpdate={canUpdate} />
                    ))}
                </div>
            )}
        </div>
    );
};

const MilestoneItem: React.FC<{ 
    milestone: ProjectMilestone; 
    onUpdate: (id: string, value: number, type: 'task' | 'subtask') => void; 
    canUpdate: boolean;
}> = ({ milestone, onUpdate, canUpdate }) => {
    const [isExpanded, setIsExpanded] = useState(true);

    return (
         <div className="bg-gray-100 dark:bg-slate-700/50 rounded-lg">
            <div className="flex items-center gap-4 p-3 pr-4 cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <ChevronDownIcon className={`w-5 h-5 transition-transform flex-shrink-0 ${isExpanded ? '' : '-rotate-90'}`} />
                <span className="font-bold text-lg text-gray-800 dark:text-gray-200 truncate flex-1" title={milestone.name}>{milestone.name}</span>
                <div className="flex items-center gap-4 flex-shrink-0">
                    <span className="font-semibold text-gray-700 dark:text-gray-300 tabular-nums">₹{milestone.totalAmount?.toLocaleString() || '-'}</span>
                    <div className="flex items-center gap-2 w-48">
                        <ProgressBar progress={milestone.percentComplete} />
                        <span className="font-bold text-sky-600 dark:text-sky-400 w-12 text-right">{milestone.percentComplete}%</span>
                    </div>
                </div>
            </div>
            {isExpanded && (
                <div className="p-2 space-y-2">
                    {milestone.tasks.map(task => (
                        <TaskItem key={task.id} task={task} onUpdate={onUpdate} canUpdate={canUpdate} />
                    ))}
                </div>
            )}
        </div>
    );
};

const recalculateProgress = (proj: Project): Project => {
    const newProject = JSON.parse(JSON.stringify(proj));

    newProject.milestones.forEach((milestone: ProjectMilestone) => {
        let milestoneTotalAmount = 0;
        let milestoneCompletedAmount = 0;

        milestone.tasks.forEach((task: ProjectTask) => {
            let taskTotalAmount = 0;
            let taskCompletedAmount = 0;

            if (task.subTasks && task.subTasks.length > 0) {
                task.subTasks.forEach((subTask: ProjectSubTask) => {
                    if (subTask.quantity && subTask.quantity > 0) {
                        subTask.percentComplete = Math.round(((subTask.completedQuantity || 0) / subTask.quantity) * 100);
                    }
                    subTask.totalAmount = (subTask.quantity || 0) * (subTask.rate || 0);
                    const subTaskCompletedAmount = (subTask.completedQuantity || 0) * (subTask.rate || 0);
                    taskTotalAmount += subTask.totalAmount;
                    taskCompletedAmount += subTaskCompletedAmount;
                });
                task.totalAmount = taskTotalAmount;
                task.percentComplete = taskTotalAmount > 0 ? Math.round((taskCompletedAmount / taskTotalAmount) * 100) : 0;
            } else {
                 if (task.quantity && task.quantity > 0) {
                    task.percentComplete = Math.round(((task.completedQuantity || 0) / task.quantity) * 100);
                }
                task.totalAmount = (task.quantity || 0) * (task.rate || 0);
                taskCompletedAmount = (task.completedQuantity || 0) * (task.rate || 0);
            }
            milestoneTotalAmount += task.totalAmount;
            milestoneCompletedAmount += taskCompletedAmount;
        });

        milestone.totalAmount = milestoneTotalAmount;
        milestone.percentComplete = milestoneTotalAmount > 0 ? Math.round((milestoneCompletedAmount / milestoneTotalAmount) * 100) : 0;
    });
    
    const totalProjectAmount = newProject.milestones.reduce((sum: number, m: ProjectMilestone) => sum + (m.totalAmount || 0), 0);
    const completedProjectAmount = newProject.milestones.reduce((sum: number, m: ProjectMilestone) => sum + ((m.totalAmount || 0) * (m.percentComplete / 100)), 0);
    newProject.percentComplete = totalProjectAmount > 0 ? Math.round((completedProjectAmount / totalProjectAmount) * 100) : 0;
    
    return newProject;
};


const WorkBreakdown: React.FC<{ project: Project; onUpdateProject: (project: Project) => void; canUpdate: boolean }> = ({ project, onUpdateProject, canUpdate }) => {

    const handleProgressChange = (id: string, value: number, type: 'task' | 'subtask') => {
        const updatedProject = JSON.parse(JSON.stringify(project));
        let found = false;
        for (const milestone of updatedProject.milestones) {
            for (const task of milestone.tasks) {
                if (type === 'task' && task.id === id) {
                    task.percentComplete = value; found = true; break;
                }
                if (task.subTasks) {
                    for (const subTask of task.subTasks) {
                        if (type === 'subtask' && subTask.id === id) {
                            subTask.percentComplete = value; found = true; break;
                        }
                    }
                }
                if (found) break;
            }
            if (found) break;
        }
        const recalculatedProject = recalculateProgress(updatedProject);
        onUpdateProject(recalculatedProject);
    };

    return (
        <div className="space-y-3 mt-1">
            {project.milestones.map(milestone => (
                <MilestoneItem key={milestone.id} milestone={milestone} onUpdate={handleProgressChange} canUpdate={canUpdate} />
            ))}
        </div>
    );
};

const RiskIndicator: React.FC<{ risk: 'Low' | 'Medium' | 'High' }> = ({ risk }) => {
    const colors = {
        Low: { bg: 'bg-green-100 dark:bg-green-500/20', text: 'text-green-800 dark:text-green-300' },
        Medium: { bg: 'bg-yellow-100 dark:bg-yellow-500/20', text: 'text-yellow-800 dark:text-yellow-300' },
        High: { bg: 'bg-red-100 dark:bg-red-500/20', text: 'text-red-800 dark:text-red-300' },
    };
    const riskColor = colors[risk] || colors.Medium;
    return (
        <span className={`px-2 py-1 text-xs font-bold rounded-full ${riskColor.bg} ${riskColor.text}`}>
            {risk} Risk
        </span>
    );
};

const exportToCSV = (items: any[], fileName: string) => {
    if (!items || items.length === 0) {
        return; // Don't alert if one of the exports is empty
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
                    // Escape quotes and wrap in quotes if it contains a comma or newline
                    if (stringField.includes(',') || stringField.includes('\n') || stringField.includes('"')) {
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

const ProjectDetail: React.FC<ProjectDetailProps> = ({ project, onBack, onUpdateProject, currentUser, allUsers, onOpenDPRModal, dprs }) => {
  const [view, setView] = useState<'overview' | 'work_breakdown' | 'dpr_history'>('overview');
  // FIX: Used Role enum for comparison instead of string literal 'admin'.
  const canUpdate = currentUser.role === Role.COMPANY_ADMIN || currentUser.id === project.projectManager.id || project.associatedEmployees.some(e => e.id === currentUser.id);

  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isStructureModalOpen, setIsStructureModalOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<ProjectIssue | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<any | null>(null);
  const [isLoadingSuggestion, setIsLoadingSuggestion] = useState(false);

  useEffect(() => {
    const recalculated = recalculateProgress(project);
    if (JSON.stringify(recalculated.milestones) !== JSON.stringify(project.milestones) || recalculated.percentComplete !== project.percentComplete) {
        onUpdateProject(recalculated);
    }
  }, [project, onUpdateProject]);

  const handleExport = () => {
    const wbsDataToExport: any[] = [];
    project.milestones.forEach(milestone => {
        milestone.tasks.forEach(task => {
            if (!task.subTasks || task.subTasks.length === 0) {
                wbsDataToExport.push({
                    "Milestone": milestone.name, "Task": task.name, "Sub-task": "",
                    "Progress %": task.percentComplete, "Total Qty": task.quantity || 0,
                    "Completed Qty": task.completedQuantity || 0, "Balance Qty": (task.quantity || 0) - (task.completedQuantity || 0),
                    "Rate": task.rate || 0, "Total Amount": task.totalAmount || 0,
                    "Completed Amount": (task.completedQuantity || 0) * (task.rate || 0)
                });
            } else {
                task.subTasks.forEach(subTask => {
                    wbsDataToExport.push({
                        "Milestone": milestone.name, "Task": task.name, "Sub-task": subTask.name,
                        "Progress %": subTask.percentComplete, "Total Qty": subTask.quantity || 0,
                        "Completed Qty": subTask.completedQuantity || 0, "Balance Qty": (subTask.quantity || 0) - (subTask.completedQuantity || 0),
                        "Rate": subTask.rate || 0, "Total Amount": subTask.totalAmount || 0,
                        "Completed Amount": (subTask.completedQuantity || 0) * (subTask.rate || 0)
                    });
                });
            }
        });
    });
    
    const issueDataToExport = (project.issues || []).map(issue => ({
        "ID": issue.id, "Title": issue.title, "Description": issue.description,
        "Status": issue.status, "Reporter": issue.reporter.name,
        "Created At": issue.createdAt.toISOString().split('T')[0],
        "Comments": issue.comments.map(c => `${c.author.name} (${c.createdAt.toLocaleString()}): ${c.content}`).join(" | ")
    }));

    exportToCSV(wbsDataToExport, `${project.code}_Work_Breakdown.csv`);
    exportToCSV(issueDataToExport, `${project.code}_Issues.csv`);

    if(wbsDataToExport.length > 0 || issueDataToExport.length > 0) {
      alert("Exporting Work Breakdown and Issues as separate CSV files.");
    } else {
      alert("No data to export.");
    }
  };


  const handleOpenIssueModal = (issue: ProjectIssue | null) => {
    setSelectedIssue(issue);
    setIsIssueModalOpen(true);
  };

  const handleSaveNewIssue = (newIssue: ProjectIssue) => {
    const updatedProject = {
        ...project,
        issues: [...(project.issues || []), newIssue],
    };
    onUpdateProject(updatedProject);
  };

  const handleUpdateIssue = (updatedIssue: ProjectIssue) => {
    const updatedProject = {
        ...project,
        issues: project.issues?.map(i => i.id === updatedIssue.id ? updatedIssue : i) || [],
    };
    onUpdateProject(updatedProject);
  };

  const breadcrumb = useMemo(() => {
    const trail: { id: string | null; name: string }[] = [];
    let currentId = currentFolderId;
    while (currentId !== null) {
      const folder = project.folders.find(f => f.id === currentId);
      if (!folder) break;
      trail.unshift({ id: folder.id, name: folder.name });
      currentId = folder.parentId;
    }
    return [{ id: null, name: 'Documents' }, ...trail];
  }, [currentFolderId, project.folders]);

  const currentFolders = useMemo(() => {
    return project.folders.filter(f => f.parentId === currentFolderId).sort((a, b) => a.name.localeCompare(b.name));
  }, [currentFolderId, project.folders]);

  const currentFiles = useMemo(() => {
    return project.attachments.filter(a => a.folderId === currentFolderId).sort((a, b) => a.name.localeCompare(b.name));
  }, [currentFolderId, project.attachments]);


  const handleCreateFolder = () => {
    if (!newFolderName.trim()) return;
    const newFolder: ProjectFolder = {
      id: `proj-folder-${Date.now()}`,
      name: newFolderName.trim(),
      parentId: currentFolderId,
    };
    onUpdateProject({ ...project, folders: [...project.folders, newFolder] });
    setNewFolderName('');
    setIsCreatingFolder(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const newAttachment: ProjectAttachment = {
      id: `proj-att-${Date.now()}`,
      name: file.name,
      url: '#', // Mock URL
      type: file.type || 'file',
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      folderId: currentFolderId,
    };
    onUpdateProject({ ...project, attachments: [...project.attachments, newAttachment] });
    if(e.target) e.target.value = ''; // Reset file input
  };
  
  const handleBreadcrumbClick = (folderId: string | null) => {
    setCurrentFolderId(folderId);
  }
  
  const handleSaveStructure = (newMilestones: ProjectMilestone[]) => {
    const updatedProject = {
        ...project,
        milestones: newMilestones,
        percentComplete: 0, 
    };
    const recalculatedProject = recalculateProgress(updatedProject);
    onUpdateProject(recalculatedProject);
    setIsStructureModalOpen(false);
  };
  
  const getAiSuggestions = async () => {
    setIsLoadingSuggestion(true);
    setAiAnalysis(null);
    
    const projectSummary = `
        Project: ${project.name}, Progress: ${project.percentComplete}%, Total Value: ₹${project.milestones.reduce((acc, m) => acc + (m.totalAmount || 0), 0).toLocaleString()}
        Breakdown:
        ${project.milestones.map(m => `- Milestone: ${m.name} (Progress: ${m.percentComplete}%, Value: ₹${(m.totalAmount || 0).toLocaleString()})
          ${m.tasks.map(t => `  - Task: ${t.name} (Progress: ${t.percentComplete}%, Value: ₹${(t.totalAmount || 0).toLocaleString()})`).join('\n')}
        `).join('\n')}
    `;

    const prompt = `Analyze the following project data: ${projectSummary}. Provide a JSON response with keys "overallRisk" (Low, Medium, or High), "riskReasoning" (string), "keyMilestones" (array of objects with name, progress, value, and risk), and "recommendation" (string).`;

    try {
        const response = await generateText(prompt, 'writing');
        setAiAnalysis(JSON.parse(response));
    } catch (error) {
        console.error("Failed to get AI suggestions:", error);
        setAiAnalysis({ error: 'Sorry, I was unable to generate suggestions at this time.' });
    } finally {
        setIsLoadingSuggestion(false);
    }
  };

  const representative = project.representativeId ? allUsers.find(u => u.id === project.representativeId) : null;
  const statusDisplay = project.projectType === ProjectType.BID ? project.biddingStage : project.status;
  
  const renderCurrentView = () => {
    switch(view) {
        case 'work_breakdown':
            return (
                 <InfoCard title="Work Breakdown & Progress">
                  <div className="flex justify-end items-center mb-2 gap-2 flex-wrap">
                      <button
                          onClick={handleExport}
                          className="flex items-center gap-1 text-sm font-semibold text-gray-600 dark:text-gray-300 hover:text-sky-600 dark:hover:text-sky-400 px-3 py-1 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                      >
                          <ExportIcon />
                          Export
                      </button>
                      {canUpdate && (
                          <button
                              onClick={() => setIsStructureModalOpen(true)}
                              className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline px-3 py-1 rounded-md hover:bg-sky-50 dark:hover:bg-sky-500/10 transition-colors"
                          >
                              {project.milestones && project.milestones.length > 0 ? 'Edit Structure' : '+ Define Structure'}
                          </button>
                      )}
                  </div>
                  {project.milestones && project.milestones.length > 0 ? (
                      <WorkBreakdown project={project} onUpdateProject={onUpdateProject} canUpdate={canUpdate} />
                  ) : (
                      <div className="text-center text-gray-500 dark:text-gray-400 py-6 border-2 border-dashed dark:border-slate-600 rounded-lg">
                          <p className="font-semibold">This project has no defined structure.</p>
                          <p className="text-sm">Milestones, tasks, and sub-tasks need to be created to track progress.</p>
                          {canUpdate && (
                               <button onClick={() => setIsStructureModalOpen(true)} className="mt-4 px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95 text-sm">
                                  Define Project Structure
                              </button>
                          )}
                      </div>
                  )}
                   <div className="mt-6 pt-4 border-t dark:border-slate-600">
                      <div className="flex justify-between items-center mb-2">
                          <h4 className="text-md font-semibold text-gray-700 dark:text-gray-300">Issues ({project.issues?.length || 0})</h4>
                           <button onClick={() => handleOpenIssueModal(null)} className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline px-3 py-1 rounded-md hover:bg-sky-50 dark:hover:bg-sky-500/10 transition-colors">
                              + Report New Issue
                          </button>
                      </div>
                      <ul className="space-y-2">
                          {(project.issues || []).map(issue => (
                          <li key={issue.id} onClick={() => handleOpenIssueModal(issue)} className="p-3 rounded-md flex items-center justify-between cursor-pointer bg-gray-50 dark:bg-slate-700/50 hover:bg-gray-100 dark:hover:bg-slate-700">
                              <div>
                                  <p className="font-medium text-gray-800 dark:text-gray-200">{issue.title}</p>
                                  <p className="text-sm text-gray-500 dark:text-gray-400">
                                      Reported by {issue.reporter.name} on {new Date(issue.createdAt).toLocaleDateString()}
                                  </p>
                              </div>
                              <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getIssueStatusClasses(issue.status)}`}>
                                  {issue.status}
                              </span>
                          </li>
                          ))}
                          {(!project.issues || project.issues.length === 0) && (
                              <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">No issues reported for this project.</p>
                          )}
                      </ul>
                  </div>
              </InfoCard>
            );
        case 'dpr_history':
            return <DPRHistory dprs={dprs} project={project} />;
        default: // overview
             return (
                 <div className="space-y-6">
                     {project.projectType === ProjectType.BID ? (
                          <InfoCard title={'Project Details'}>
                             <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{project.description || 'No description provided.'}</p>
                         </InfoCard>
                     ) : (
                         <ProjectDashboard project={project} />
                     )}
                 </div>
            );
    }
  }


  return (
    <>
    <div className="space-y-6">
      <header>
        <button onClick={onBack} className="flex items-center text-sm text-sky-600 dark:text-sky-400 font-semibold hover:underline mb-4">
          <BackIcon />
          <span>Back to All Projects</span>
        </button>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div className="flex-1">
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">{project.name}</h2>
              <p className="text-gray-500 dark:text-gray-400 mb-2">{project.code} | {project.clientName}</p>
              {project.projectType === ProjectType.ACTIVE && (
                <div className="w-full max-w-md">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Overall Project Progress</span>
                    <span className="text-base font-bold text-sky-600 dark:text-sky-400">{project.percentComplete}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-3.5">
                    <div
                      className="bg-sky-500 h-3.5 rounded-full transition-all duration-500 ease-out"
                      style={{ width: `${project.percentComplete}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
            <div className="flex flex-col sm:flex-row items-end sm:items-center gap-4 self-start sm:self-center">
                <span className={`px-3 py-1.5 text-sm font-semibold rounded-full ${getStatusClasses(statusDisplay || '')}`}>
                    {statusDisplay}
                </span>
                {project.projectType === ProjectType.ACTIVE && (
                    <button onClick={onOpenDPRModal} className="flex items-center gap-2 bg-green-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-green-600 transition-colors shadow-sm">
                        <DPRSubmitIcon />
                        Submit DPR
                    </button>
                )}
            </div>
        </div>
      </header>
       <div className="border-b border-gray-200 dark:border-gray-700">
            <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                <TabButton label="Overview" isActive={view === 'overview'} onClick={() => setView('overview')} />
                <TabButton label="Work Breakdown" isActive={view === 'work_breakdown'} onClick={() => setView('work_breakdown')} />
                <TabButton label="DPR History" isActive={view === 'dpr_history'} onClick={() => setView('dpr_history')} />
            </nav>
        </div>


      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
            {renderCurrentView()}
        </div>

        <aside className="space-y-6 lg:col-span-1">
            <InfoCard title="AI-Powered Suggestions">
                {isLoadingSuggestion ? (
                    <div className="text-center p-4 text-sm text-gray-500 dark:text-gray-400">Analyzing project data...</div>
                ) : aiAnalysis ? (
                    aiAnalysis.error ? (
                        <p className="text-sm text-red-500">{aiAnalysis.error}</p>
                    ) : (
                    <div className="space-y-4">
                        <div>
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Overall Risk Assessment</h4>
                            <div className="flex items-start gap-2 p-2 bg-gray-100 dark:bg-slate-700 rounded-md">
                                <RiskIndicator risk={aiAnalysis.overallRisk} />
                                <p className="text-sm text-gray-600 dark:text-gray-400 flex-1">{aiAnalysis.riskReasoning}</p>
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Key Milestones at a Glance</h4>
                            <div className="space-y-3">
                                {aiAnalysis.keyMilestones.map((milestone: any) => (
                                    <div key={milestone.name}>
                                        <div className="flex justify-between text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                            <span className="truncate pr-2">{milestone.name}</span>
                                            <span>{milestone.progress}%</span>
                                        </div>
                                        <div className="w-full bg-gray-200 dark:bg-slate-600 rounded-full h-2">
                                            <div
                                                className={`h-2 rounded-full transition-all duration-500 ${milestone.risk === 'High' ? 'bg-red-500' : milestone.risk === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'}`}
                                                style={{ width: `${milestone.progress}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-1">Recommendation</h4>
                            <p className="text-sm text-gray-600 dark:text-gray-400 p-2 bg-sky-50 dark:bg-sky-500/10 rounded-md">{aiAnalysis.recommendation}</p>
                        </div>
                    </div>
                    )
                ) : (
                    <div className="flex flex-col items-center justify-center p-4">
                        <p className="text-sm text-center text-gray-500 dark:text-gray-400 mb-3">
                            Get insights on project risks and potential bottlenecks based on current progress and task values.
                        </p>
                        <button onClick={getAiSuggestions} className="px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95 text-sm">
                            Analyze Project
                        </button>
                    </div>
                )}
            </InfoCard>
            <InfoCard title="Project Details">
                {project.projectType === ProjectType.BID ? (
                     <ul className="text-sm space-y-2">
                        <DetailItem label="Service Name" value={project.serviceName || 'N/A'} />
                        <DetailItem label="Tender Amount" value={`₹${project.amount.toLocaleString('en-IN')}`} />
                        <DetailItem label="Location" value={project.location} />
                        <DetailItem label="Submission Date" value={project.bidSubmissionDate ? new Date(project.bidSubmissionDate).toLocaleDateString() : 'N/A'} />
                        <DetailItem label="EMD" value={project.emd || 'N/A'} />
                     </ul>
                ) : (
                    <ul className="text-sm space-y-2">
                        <DetailItem label="Budget" value={`₹${project.amount.toLocaleString('en-IN')}`} />
                        <DetailItem label="Location" value={project.location} />
                        <DetailItem label="Start Date" value={new Date(project.startDate).toLocaleDateString()} />
                        <DetailItem label="End Date" value={project.endDate ? new Date(project.endDate).toLocaleDateString() : 'N/A'} />
                    </ul>
                )}
            </InfoCard>
            
            {project.projectType === ProjectType.BID ? (
                <InfoCard title="Representative">
                    {representative ? <TeamMember user={representative} role="Bid Representative" /> : <p className="text-sm text-gray-500">No representative assigned.</p>}
                </InfoCard>
            ) : (
                 <InfoCard title="Team">
                    <ul className="space-y-2">
                        <TeamMember user={project.projectManager} role="Project Manager" />
                        {project.associatedEmployees.map(user => <TeamMember key={user.id} user={user} role="Team Member" />)}
                    </ul>
                </InfoCard>
            )}

            <InfoCard title="Documents">
                <div className="flex justify-between items-center mb-2">
                    <nav aria-label="breadcrumb" className="text-sm text-gray-500 dark:text-gray-400">
                        {breadcrumb.map((crumb, index) => (
                            <React.Fragment key={crumb.id || 'root'}>
                                <button onClick={() => handleBreadcrumbClick(crumb.id)} className="hover:underline disabled:no-underline disabled:cursor-default" disabled={index === breadcrumb.length-1}>
                                    {crumb.name}
                                </button>
                                {index < breadcrumb.length - 1 && <span className="mx-1">/</span>}
                            </React.Fragment>
                        ))}
                    </nav>
                     {canUpdate && (
                        <div className="flex gap-1">
                            <button onClick={() => setIsCreatingFolder(true)} className="p-1.5 text-gray-500 hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700" title="New Folder"><FolderPlusIcon /></button>
                            <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                            <button onClick={() => fileInputRef.current?.click()} className="p-1.5 text-gray-500 hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700" title="Upload File"><UploadIcon /></button>
                        </div>
                    )}
                </div>

                <div className="space-y-1">
                    {isCreatingFolder && (
                        <div className="flex items-center gap-2 p-2 bg-sky-50 dark:bg-sky-500/10 rounded-md">
                            <FolderIcon />
                            <input
                                type="text"
                                value={newFolderName}
                                onChange={e => setNewFolderName(e.target.value)}
                                placeholder="Folder name"
                                className="flex-1 bg-transparent text-sm focus:outline-none"
                                autoFocus
                                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleCreateFolder(); } if (e.key === 'Escape') setIsCreatingFolder(false); }}
                            />
                            <button onClick={handleCreateFolder} className="text-green-600 hover:text-green-800"><CheckIcon/></button>
                            <button onClick={() => setIsCreatingFolder(false)} className="text-red-500 hover:text-red-700"><CloseIcon/></button>
                        </div>
                    )}

                    {currentFolders.map(folder => (
                        <button key={folder.id} onClick={() => setCurrentFolderId(folder.id)} className="w-full flex items-center gap-2 p-2 text-sm text-left font-medium text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700/50">
                            <FolderIcon />
                            <span>{folder.name}</span>
                        </button>
                    ))}
                    {currentFiles.map(file => (
                        <div key={file.id} className="flex items-center gap-2 p-2 text-sm text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700/50">
                           <FileIcon />
                           <span className="flex-1 truncate">{file.name}</span>
                           <span className="text-xs text-gray-400">{file.size}</span>
                           <a href={file.url} download className="text-gray-400 hover:text-sky-500 ml-2"><DownloadIcon/></a>
                        </div>
                    ))}
                    {!isCreatingFolder && currentFolders.length === 0 && currentFiles.length === 0 && (
                        <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-4">This folder is empty.</p>
                    )}
                </div>
            </InfoCard>
        </aside>
      </div>
    </div>
    {isStructureModalOpen && (
        <StructureEditorModal
            isOpen={isStructureModalOpen}
            onClose={() => setIsStructureModalOpen(false)}
            project={project}
            onSave={handleSaveStructure}
        />
    )}
    {isIssueModalOpen && (
        <IssueDetailModal
            isOpen={isIssueModalOpen}
            onClose={() => setIsIssueModalOpen(false)}
            issue={selectedIssue}
            project={project}
            onSaveNew={handleSaveNewIssue}
            onUpdate={handleUpdateIssue}
            currentUser={currentUser}
        />
    )}
    </>
  );
};

const DPRHistory: React.FC<{ dprs: DPR[]; project: Project }> = ({ dprs, project }) => {
    
     const getTaskName = (dpr: DPR) => {
        for (const milestone of project.milestones) {
            if (milestone.id === dpr.milestoneId) {
                for (const task of milestone.tasks) {
                    if (task.id === dpr.taskId) return task.name;
                    const subTask = task.subTasks.find(st => st.id === dpr.taskId);
                    if (subTask) return `${task.name} > ${subTask.name}`;
                }
            }
        }
        return 'Unknown Task';
    };

    const getStatusColor = (status: DPRStatus) => {
        switch (status) {
            case DPRStatus.PENDING: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-400';
            case DPRStatus.APPROVED: return 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400';
            case DPRStatus.REJECTED: return 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400';
        }
    };
    
    return (
        <InfoCard title="Daily Progress Report History">
            <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                {dprs.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(dpr => (
                    <div key={dpr.id} className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="font-semibold text-gray-800 dark:text-gray-200">Report for {getTaskName(dpr)}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    Submitted by {dpr.submittedBy.name} on {new Date(dpr.date).toLocaleDateString()}
                                </p>
                            </div>
                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(dpr.status)}`}>{dpr.status}</span>
                        </div>
                        <p className="text-sm mt-2">
                           <span className="font-medium text-gray-600 dark:text-gray-400">Quantity Completed: </span> 
                           <span className="font-bold text-gray-800 dark:text-gray-100">{dpr.completedToday}</span>
                        </p>
                    </div>
                ))}
                {dprs.length === 0 && <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-8">No DPRs have been submitted for this project yet.</p>}
            </div>
        </InfoCard>
    );
};

// --- Sub-components ---
const TabButton: React.FC<{ label: string, isActive: boolean, onClick: () => void }> = ({ label, isActive, onClick }) => (
    <button onClick={onClick} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm focus:outline-none ${isActive ? 'border-sky-500 text-sky-600 dark:text-sky-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'}`}>
        {label}
    </button>
);
const InfoCard: React.FC<{title: string, children: React.ReactNode}> = ({ title, children }) => (
    <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
        <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-3">{title}</h3>
        {children}
    </div>
);
const DetailItem: React.FC<{label: string, value: string}> = ({ label, value }) => (
    <li className="flex justify-between items-center">
        <span className="text-gray-500 dark:text-gray-400">{label}</span>
        <span className="font-semibold text-gray-800 dark:text-gray-200">{value}</span>
    </li>
);
const TeamMember: React.FC<{user: User, role: string}> = ({ user, role }) => (
    <li className="flex items-center space-x-3">
        <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
        <div>
            <p className="font-medium text-gray-800 dark:text-gray-200 text-sm">{user.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{role}</p>
        </div>
    </li>
);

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

const getIssueStatusClasses = (status: IssueStatus) => {
    switch (status) {
        case IssueStatus.OPEN:
            return 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300';
        case IssueStatus.IN_PROGRESS:
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-300';
        case IssueStatus.RESOLVED:
            return 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300';
        case IssueStatus.CLOSED:
            return 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300';
        default:
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
};

// --- Icons ---
const CubeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7v10l8 4" /></svg>;
const CashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
const PendingTasksIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const CompletedTasksIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const IssuesIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>;
const ExportIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const FolderIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-sky-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>;
const FolderPlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2-2H5a2 2 0 01-2-2z" /></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const FileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;
const DPRSubmitIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;


if (!document.getElementById('form-input-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'form-input-styles';
    styleElement.innerHTML = `
      .form-input {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border-radius: 0.5rem;
          outline: none;
          background-color: transparent;
          border: 1px solid #D1D5DB; /* light mode border */
      }
      .dark .form-input {
          border-color: #4B5563; /* dark mode border */
          color: #E5E7EB; /* dark mode text */
      }
      .form-input:focus {
          box-shadow: 0 0 0 1px #0ea5e9;
          border-color: #0ea5e9;
      }
      .tabular-nums { font-variant-numeric: tabular-nums; }
    `;
    document.head.appendChild(styleElement);
}

export default ProjectDetail;
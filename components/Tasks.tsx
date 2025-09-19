import React, { useState } from 'react';
import { Task, TaskStatus, Priority } from '../types';

interface TaskCardProps {
  task: Task;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onClick: () => void;
}

const getPriorityClass = (priority: Priority) => {
    switch (priority) {
        case Priority.URGENT: return 'bg-red-500';
        case Priority.HIGH: return 'bg-orange-500';
        case Priority.MEDIUM: return 'bg-yellow-500';
        case Priority.LOW: return 'bg-green-500';
        default: return 'bg-gray-400';
    }
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onDragStart, onClick }) => (
    <div
        draggable
        onDragStart={(e) => onDragStart(e, task.id)}
        onClick={onClick}
        className="bg-white dark:bg-slate-800 p-4 mb-4 rounded-lg shadow-sm cursor-pointer hover:shadow-md dark:hover:bg-slate-700/60 hover:border-sky-600 transition-all duration-200 border-l-4 border-sky-500"
    >
        <div className="flex justify-between items-start mb-2">
            <h4 className="font-semibold text-gray-800 dark:text-gray-200 pr-2">{task.title}</h4>
            <span className={`px-2 py-1 text-xs font-bold text-white rounded-full flex-shrink-0`}>
                {task.priority}
            </span>
        </div>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">{task.description}</p>
        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center space-x-2">
                <img src={task.assignee.avatar} alt={task.assignee.name} className="w-6 h-6 rounded-full"/>
                <span>{task.assignee.name}</span>
            </div>
            <span>{task.dueDate.toLocaleDateString()}</span>
        </div>
    </div>
);

interface KanbanColumnProps {
  status: TaskStatus;
  tasks: Task[];
  onDragStart: (e: React.DragEvent<HTMLDivElement>, taskId: string) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>, status: TaskStatus) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onSelectTask: (task: Task) => void;
}

const KanbanColumn: React.FC<KanbanColumnProps> = ({ status, tasks, onDragStart, onDrop, onDragOver, onSelectTask }) => (
    <div 
        className="bg-gray-100 dark:bg-slate-800/50 rounded-lg p-4 w-full md:w-1/4 flex-shrink-0"
        onDrop={(e) => onDrop(e, status)}
        onDragOver={onDragOver}
    >
        <h3 className="font-bold text-lg text-gray-700 dark:text-gray-300 mb-4 pb-2 border-b-2 border-sky-400">{status} ({tasks.length})</h3>
        <div className="h-full">
            {tasks.map(task => (
                <TaskCard key={task.id} task={task} onDragStart={onDragStart} onClick={() => onSelectTask(task)} />
            ))}
        </div>
    </div>
);

interface TasksProps {
  tasks: Task[];
  title: string;
  onTaskStatusChange: (taskId: string, newStatus: TaskStatus) => void;
  onOpenCreateTaskModal: () => void;
  onSelectTask: (task: Task) => void;
}

const Tasks: React.FC<TasksProps> = ({ tasks, title, onTaskStatusChange, onOpenCreateTaskModal, onSelectTask }) => {
    const [searchQuery, setSearchQuery] = useState('');
    
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, taskId: string) => {
        e.dataTransfer.setData("taskId", taskId);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, newStatus: TaskStatus) => {
        const taskId = e.dataTransfer.getData("taskId");
        if (taskId) {
            onTaskStatusChange(taskId, newStatus);
        }
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault(); // Necessary to allow dropping
    };

    const columns = Object.values(TaskStatus);

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        task.description.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
                 <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">{title}</h2>
                 <div className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto">
                    <div className="relative w-full sm:w-auto">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                            <svg className="w-5 h-5 text-gray-400" viewBox="0 0 24 24" fill="none">
                                <path d="M21 21L15 15M17 10C17 13.866 13.866 17 10 17C6.13401 17 3 13.866 3 10C3 6.13401 6.13401 3 10 3C13.866 3 17 6.13401 17 10Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                            </svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full sm:w-64 pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white dark:bg-slate-800 dark:text-gray-200 text-sm"
                        />
                    </div>
                    <button 
                        onClick={onOpenCreateTaskModal}
                        className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-all duration-200 transform active:scale-95 w-full sm:w-auto">
                         Create Task
                     </button>
                 </div>
            </div>
            <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                {columns.map(status => (
                    <KanbanColumn
                        key={status}
                        status={status}
                        tasks={filteredTasks.filter(t => t.status === status)}
                        onDragStart={handleDragStart}
                        onDrop={handleDrop}
                        onDragOver={handleDragOver}
                        onSelectTask={onSelectTask}
                    />
                ))}
            </div>
        </div>
    );
};

export default Tasks;
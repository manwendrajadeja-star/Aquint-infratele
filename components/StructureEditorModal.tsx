import React, { useState, useEffect } from 'react';
import { Project, ProjectMilestone, ProjectTask, ProjectSubTask } from '../types';

interface StructureEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project;
  onSave: (milestones: ProjectMilestone[]) => void;
}

// Editable types without fields that are calculated or assigned on save
type EditableSubTask = Omit<ProjectSubTask, 'id' | 'percentComplete' | 'totalAmount'>;
type EditableTask = Omit<ProjectTask, 'id' | 'percentComplete' | 'totalAmount'> & { subTasks: EditableSubTask[] };
type EditableMilestone = Omit<ProjectMilestone, 'id' | 'percentComplete' | 'totalAmount'> & { tasks: EditableTask[] };

const StructureEditorModal: React.FC<StructureEditorModalProps> = ({ isOpen, onClose, project, onSave }) => {
  const [milestones, setMilestones] = useState<EditableMilestone[]>([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
        // Deep copy to avoid mutating original project state until save
        setMilestones(JSON.parse(JSON.stringify(project.milestones || [])));
        requestAnimationFrame(() => setShow(true));
    } else {
        setShow(false);
    }
  }, [isOpen, project.milestones]);

  const handleClose = () => {
    setShow(false);
    setTimeout(onClose, 300);
  };

  // --- Immutable state update handlers ---
  const handleMilestoneChange = (mIndex: number, name: string) => {
    setMilestones(current => current.map((m, i) => i === mIndex ? { ...m, name } : m));
  };
  
  const handleTaskChange = (mIndex: number, tIndex: number, field: 'name' | 'quantity' | 'rate', value: string | number) => {
    setMilestones(current => current.map((m, i) => {
        if (i !== mIndex) return m;
        return {
            ...m,
            tasks: m.tasks.map((t, j) => {
                if (j !== tIndex) return t;
                const new_value = field === 'name' ? value : Number(value) || undefined;
                return { ...t, [field]: new_value };
            })
        };
    }));
  };

  const handleSubTaskChange = (mIndex: number, tIndex: number, stIndex: number, field: 'name' | 'quantity' | 'rate', value: string | number) => {
      setMilestones(current => current.map((m, i) => {
          if (i !== mIndex) return m;
          return {
              ...m,
              tasks: m.tasks.map((t, j) => {
                  if (j !== tIndex) return t;
                  return {
                      ...t,
                      subTasks: t.subTasks.map((st, k) => {
                          if (k !== stIndex) return st;
                          const new_value = field === 'name' ? value : Number(value) || undefined;
                          return { ...st, [field]: new_value };
                      })
                  };
              })
          };
      }));
  };

  // --- Add/Remove handlers ---
  const addMilestone = () => {
    setMilestones([...milestones, { name: '', tasks: [] }]);
  };

  const removeMilestone = (mIndex: number) => {
    setMilestones(milestones.filter((_, i) => i !== mIndex));
  };
  
  const addTask = (mIndex: number) => {
    const newMilestones = JSON.parse(JSON.stringify(milestones));
    newMilestones[mIndex].tasks.push({ name: '', subTasks: [] });
    setMilestones(newMilestones);
  };
  
  const removeTask = (mIndex: number, tIndex: number) => {
     const newMilestones = JSON.parse(JSON.stringify(milestones));
     newMilestones[mIndex].tasks = newMilestones[mIndex].tasks.filter((_, i) => i !== tIndex);
     setMilestones(newMilestones);
  };

  const addSubTask = (mIndex: number, tIndex: number) => {
    const newMilestones = JSON.parse(JSON.stringify(milestones));
    newMilestones[mIndex].tasks[tIndex].subTasks.push({ name: '' });
    setMilestones(newMilestones);
  };

  const removeSubTask = (mIndex: number, tIndex: number, stIndex: number) => {
     const newMilestones = JSON.parse(JSON.stringify(milestones));
     newMilestones[mIndex].tasks[tIndex].subTasks = newMilestones[mIndex].tasks[tIndex].subTasks.filter((_, i) => i !== stIndex);
     setMilestones(newMilestones);
  };
  
  const handleSave = () => {
      const finalStructure: ProjectMilestone[] = milestones
        .filter(m => m.name.trim() !== '')
        .map((m, mIndex) => ({
            id: project.milestones?.[mIndex]?.id || `m-${Date.now()}-${mIndex}`,
            name: m.name,
            percentComplete: 0,
            totalAmount: 0,
            tasks: m.tasks
                .filter(t => t.name.trim() !== '')
                .map((t, tIndex) => ({
                    id: project.milestones?.[mIndex]?.tasks?.[tIndex]?.id || `t-${Date.now()}-${mIndex}-${tIndex}`,
                    name: t.name,
                    percentComplete: 0,
                    quantity: t.quantity,
                    rate: t.rate,
                    totalAmount: 0,
                    subTasks: t.subTasks
                        .filter(st => st.name.trim() !== '')
                        .map((st, stIndex) => ({
                            id: project.milestones?.[mIndex]?.tasks?.[tIndex]?.subTasks?.[stIndex]?.id || `st-${Date.now()}-${mIndex}-${tIndex}-${stIndex}`,
                            name: st.name,
                            quantity: st.quantity,
                            rate: st.rate,
                            totalAmount: 0,
                            percentComplete: 0,
                        }))
                }))
        }));
      onSave(finalStructure);
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-60' : 'bg-opacity-0'}`} onClick={handleClose}>
        <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
            <header className="p-4 border-b dark:border-gray-700 flex-shrink-0">
                <h2 className="text-xl font-bold dark:text-gray-200">Define Project Structure</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Add milestones, tasks, and sub-tasks. Empty fields will be ignored on save.</p>
            </header>
            <main className="p-6 space-y-4 overflow-y-auto">
                {milestones.map((milestone, mIndex) => (
                    <div key={mIndex} className="p-4 border dark:border-slate-600 rounded-lg bg-gray-50 dark:bg-slate-700/50 space-y-3">
                        {/* Milestone */}
                        <div className="flex items-center gap-3">
                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-500 text-white flex items-center justify-center font-bold text-sm">M</div>
                            <input type="text" value={milestone.name} onChange={e => handleMilestoneChange(mIndex, e.target.value)} placeholder="Milestone Name" className="form-input font-bold text-lg flex-1" />
                            <button onClick={() => removeMilestone(mIndex)} className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 rounded-full"><TrashIcon /></button>
                        </div>
                        
                        {/* Tasks */}
                        <div className="pl-8 space-y-3">
                            {milestone.tasks.map((task, tIndex) => {
                                const hasSubtasks = task.subTasks && task.subTasks.length > 0;
                                return (
                                <div key={tIndex} className="p-3 border-l-2 dark:border-slate-500 space-y-2">
                                    {/* Task Name */}
                                    <div className="flex items-center gap-3">
                                        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-sky-500 text-white flex items-center justify-center font-semibold text-xs">T</div>
                                        <input type="text" value={task.name} onChange={e => handleTaskChange(mIndex, tIndex, 'name', e.target.value)} placeholder="Task Name" className="form-input font-semibold flex-1" />
                                        <button onClick={() => removeTask(mIndex, tIndex)} className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 rounded-full"><TrashIcon /></button>
                                    </div>
                                    {/* Task Financials (if no subtasks) */}
                                    {!hasSubtasks && (
                                        <div className="pl-9 flex items-center gap-2">
                                            <input type="number" value={task.quantity || ''} onChange={e => handleTaskChange(mIndex, tIndex, 'quantity', e.target.value)} placeholder="Qty" className="form-input w-24 text-sm" />
                                            <span className="text-gray-400 dark:text-gray-500">x</span>
                                            <input type="number" value={task.rate || ''} onChange={e => handleTaskChange(mIndex, tIndex, 'rate', e.target.value)} placeholder="Rate" className="form-input w-28 text-sm" />
                                            <span className="text-gray-400 dark:text-gray-500">=</span>
                                            <div className="w-32 text-right p-2 rounded-md bg-gray-100 dark:bg-slate-600 text-sm font-semibold text-gray-800 dark:text-gray-200">₹{((task.quantity || 0) * (task.rate || 0)).toLocaleString()}</div>
                                        </div>
                                    )}
                                    
                                    {/* Sub-tasks */}
                                    <div className="pl-9 space-y-2">
                                        {task.subTasks.map((subTask, stIndex) => (
                                            <div key={stIndex} className="space-y-2 pt-2 border-t border-gray-200 dark:border-slate-600 first:border-t-0 first:pt-0">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-teal-500 text-white flex items-center justify-center font-medium text-xs">S</div>
                                                    <input type="text" value={subTask.name} onChange={e => handleSubTaskChange(mIndex, tIndex, stIndex, 'name', e.target.value)} placeholder="Sub-task Name" className="form-input text-sm flex-1" />
                                                    <button onClick={() => removeSubTask(mIndex, tIndex, stIndex)} className="p-1 text-red-500 hover:bg-red-100 dark:hover:bg-red-500/20 rounded-full"><TrashIcon /></button>
                                                </div>
                                                <div className="pl-9 flex items-center gap-2">
                                                    <input type="number" value={subTask.quantity || ''} onChange={e => handleSubTaskChange(mIndex, tIndex, stIndex, 'quantity', e.target.value)} placeholder="Qty" className="form-input w-24 text-sm" />
                                                    <span className="text-gray-400 dark:text-gray-500">x</span>
                                                    <input type="number" value={subTask.rate || ''} onChange={e => handleSubTaskChange(mIndex, tIndex, stIndex, 'rate', e.target.value)} placeholder="Rate" className="form-input w-28 text-sm" />
                                                    <span className="text-gray-400 dark:text-gray-500">=</span>
                                                    <div className="w-32 text-right p-2 rounded-md bg-gray-100 dark:bg-slate-600 text-sm font-semibold text-gray-800 dark:text-gray-200">₹{((subTask.quantity || 0) * (subTask.rate || 0)).toLocaleString()}</div>
                                                </div>
                                            </div>
                                        ))}
                                        <button onClick={() => addSubTask(mIndex, tIndex)} className="text-xs font-semibold text-sky-600 dark:text-sky-400 hover:underline pl-9">+ Add Sub-task</button>
                                    </div>
                                </div>
                                );
                            })}
                            <button onClick={() => addTask(mIndex)} className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline">+ Add Task</button>
                        </div>
                    </div>
                ))}

                 <button onClick={addMilestone} className="w-full text-center text-sm font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 p-2 rounded-md border border-dashed border-sky-400 dark:border-sky-700 hover:bg-sky-100 dark:hover:bg-sky-500/20">+ Add Milestone</button>
            </main>
            <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t dark:border-gray-700 flex-shrink-0">
                <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-transparent rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600">Cancel</button>
                <button type="button" onClick={handleSave} className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600">Save Structure</button>
            </footer>
        </div>
        <style>{`
          .form-input {
              width: 100%;
              padding: 0.5rem 0.75rem;
              border-radius: 0.375rem;
              outline: none;
              background-color: white;
              border: 1px solid #D1D5DB;
              color: #1f2937;
          }
          .dark .form-input {
              background-color: #374151;
              border-color: #4B5563;
              color: #E5E7EB;
          }
          .form-input::placeholder {
              color: #9ca3af;
          }
          .dark .form-input::placeholder {
              color: #6b7280;
          }
          .form-input:focus {
              box-shadow: 0 0 0 1px #3b82f6;
              border-color: #3b82f6;
          }
        `}</style>
    </div>
  );
};

const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);


export default StructureEditorModal;

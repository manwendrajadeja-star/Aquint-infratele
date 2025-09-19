import React, { useState, useEffect, useMemo } from 'react';
import { User, Project, Attachment, DPR, ProjectTask, ProjectSubTask } from '../types';

interface CreateDPRModalProps {
  isOpen: boolean;
  onClose: () => void;
  project: Project | null;
  currentUser: User;
  onSave: (dprData: Omit<DPR, 'id' | 'companyId' | 'submittedBy' | 'status'>) => void;
}

const CreateDPRModal: React.FC<CreateDPRModalProps> = ({ isOpen, onClose, project, currentUser, onSave }) => {
    const [show, setShow] = useState(false);
    const [selectedMilestoneId, setSelectedMilestoneId] = useState('');
    const [selectedTaskId, setSelectedTaskId] = useState('');
    const [completedToday, setCompletedToday] = useState<number | ''>('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [attachments, setAttachments] = useState<File[]>([]);

    useEffect(() => {
        if (isOpen) {
            setShow(true);
            if (project?.milestones?.[0]) {
                setSelectedMilestoneId(project.milestones[0].id);
            }
        } else {
            setShow(false);
        }
    }, [isOpen, project]);

    const resetForm = () => {
        setSelectedMilestoneId(project?.milestones?.[0]?.id || '');
        setSelectedTaskId('');
        setCompletedToday('');
        setDate(new Date().toISOString().split('T')[0]);
        setAttachments([]);
    };

    const handleClose = () => {
        setShow(false);
        setTimeout(() => {
            resetForm();
            onClose();
        }, 300);
    };
    
    const selectedTaskOrSubtask = useMemo(() => {
        if (!project || !selectedTaskId) return null;
        for (const m of project.milestones) {
            for (const t of m.tasks) {
                if (t.id === selectedTaskId) return t;
                const st = t.subTasks.find(s => s.id === selectedTaskId);
                if (st) return st;
            }
        }
        return null;
    }, [project, selectedTaskId]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!project || !selectedMilestoneId || !selectedTaskId || !completedToday) {
            alert('Please fill out all fields.');
            return;
        }
        const balance = (selectedTaskOrSubtask?.quantity || 0) - (selectedTaskOrSubtask?.completedQuantity || 0);
        if (Number(completedToday) > balance) {
            alert(`'Completed Today' quantity cannot exceed the balance of ${balance}.`);
            return;
        }

        const attachmentData: Attachment[] = attachments.map((file, index) => ({
            id: `dpr-attach-${Date.now()}-${index}`,
            name: file.name, url: '#', type: file.type, size: `${(file.size / 1024).toFixed(1)} KB`,
        }));

        onSave({
            projectId: project.id,
            milestoneId: selectedMilestoneId,
            taskId: selectedTaskId,
            date: new Date(date),
            completedToday: Number(completedToday),
            attachments: attachmentData
        });
    };

    if (!isOpen || !project) return null;

    const availableTasks = project.milestones.find(m => m.id === selectedMilestoneId)?.tasks || [];

    return (
        <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
            <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="flex flex-col h-full">
                    <header className="p-4 border-b dark:border-gray-700">
                        <h2 className="text-xl font-bold dark:text-gray-200">Daily Progress Report</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Project: {project.name}</p>
                    </header>
                    <main className="p-6 space-y-4 overflow-y-auto">
                         <div>
                            <label className="label">Milestone</label>
                            <select value={selectedMilestoneId} onChange={e => { setSelectedMilestoneId(e.target.value); setSelectedTaskId(''); }} className="form-input">
                                {project.milestones.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
                            </select>
                        </div>
                         <div>
                            <label className="label">Task / Sub-task</label>
                            <select value={selectedTaskId} onChange={e => setSelectedTaskId(e.target.value)} className="form-input">
                                <option value="">Select a task...</option>
                                {availableTasks.map(t => (
                                    <optgroup key={t.id} label={t.name}>
                                        {t.subTasks.length > 0 ? t.subTasks.map(st => <option key={st.id} value={st.id}>{st.name}</option>) : <option value={t.id}>{t.name}</option>}
                                    </optgroup>
                                ))}
                            </select>
                        </div>

                        {selectedTaskOrSubtask && selectedTaskOrSubtask.quantity && (
                            <div className="grid grid-cols-3 gap-3 text-sm text-center">
                                <InfoBox label="Total Qty" value={selectedTaskOrSubtask.quantity} />
                                <InfoBox label="Total Completed" value={selectedTaskOrSubtask.completedQuantity || 0} />
                                <InfoBox label="Balance" value={selectedTaskOrSubtask.quantity - (selectedTaskOrSubtask.completedQuantity || 0)} />
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-4">
                             <div>
                                <label className="label">Completed Today*</label>
                                <input type="number" value={completedToday} onChange={e => setCompletedToday(Number(e.target.value))} className="form-input" required />
                            </div>
                            <div>
                                <label className="label">Date*</label>
                                <input type="date" value={date} onChange={e => setDate(e.target.value)} className="form-input" required />
                            </div>
                        </div>
                         <div>
                            <label className="label">Attachments</label>
                            <input type="file" multiple onChange={e => setAttachments(Array.from(e.target.files || []))} className="form-input" />
                        </div>
                    </main>
                     <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-between items-center border-t dark:border-gray-700">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Submitted by: {currentUser.name}</p>
                        <div className="flex gap-2">
                             <button type="button" onClick={handleClose} className="btn-secondary">Cancel</button>
                            <button type="submit" className="btn-primary">Submit for Approval</button>
                        </div>
                    </footer>
                </form>
            </div>
             <style>{`
              .label { display: block; margin-bottom: 4px; font-size: 0.875rem; font-weight: 500; color: #4b5563; }
              .dark .label { color: #d1d5db; }
              .form-input { width: 100%; padding: 0.5rem 0.75rem; border-radius: 0.5rem; outline: none; background-color: white; border: 1px solid #D1D5DB; }
              .dark .form-input { background-color: #374151; border-color: #4B5563; color: #E5E7EB; }
              .dark .form-input option, .dark .form-input optgroup { background-color: #374151; }
              .form-input:focus { box-shadow: 0 0 0 2px #3b82f6; border-color: #3b82f6; }
              .btn-primary { padding: 0.5rem 1rem; border-radius: 0.5rem; background-color: #0ea5e9; color: white; font-weight: 600; }
              .btn-primary:hover { background-color: #0284c7; }
              .btn-secondary { padding: 0.5rem 1rem; border-radius: 0.5rem; background-color: #e5e7eb; font-weight: 600; }
              .dark .btn-secondary { background-color: #4b5563; color: #e5e7eb; }
              .btn-secondary:hover { background-color: #d1d5db; }
              .dark .btn-secondary:hover { background-color: #6b7280; }
            `}</style>
        </div>
    );
};

const InfoBox: React.FC<{label: string, value: number}> = ({ label, value }) => (
    <div className="p-2 bg-gray-100 dark:bg-slate-700 rounded-md">
        <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
        <p className="font-bold text-lg text-gray-800 dark:text-gray-200">{value}</p>
    </div>
);


export default CreateDPRModal;
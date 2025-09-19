import React, { useState, useMemo, useEffect } from 'react';
import { User, OnboardingProcess, OffboardingProcess, ProcessStatus, ChecklistItem, FormConfiguration, FormName, Role } from '../types';

// Props for the main component
interface HRManagementProps {
    onboardingProcesses: OnboardingProcess[];
    offboardingProcesses: OffboardingProcess[];
    onUpdateOnboardingProcess: (process: OnboardingProcess) => void;
    onUpdateOffboardingProcess: (process: OffboardingProcess) => void;
    currentUser: User;
    allUsers: User[];
    formConfigurations: Record<FormName, FormConfiguration>;
}

// Props for the detail modal
interface ProcessDetailModalProps {
    isOpen: boolean;
    onClose: () => void;
    process: OnboardingProcess | OffboardingProcess | null;
    onUpdate: (process: OnboardingProcess | OffboardingProcess) => void;
    currentUser: User;
    allUsers: User[];
}

// --- Helper Components for Modal ---
const CheckCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const EmptyCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" /></svg>;

const AcknowledgementStatusDisplay: React.FC<{ label: string; user: User | undefined; isAcknowledged: boolean }> = ({ label, user, isAcknowledged }) => (
    <div className="flex items-center gap-3 text-sm">
        {isAcknowledged ? <CheckCircleIcon className="w-5 h-5 text-green-500 flex-shrink-0" /> : <EmptyCircleIcon className="w-5 h-5 text-gray-400 flex-shrink-0" />}
        <div className="flex-1">
            <span className="font-medium text-gray-800 dark:text-gray-200">{label}</span>
            <span className="text-gray-500 dark:text-gray-400"> - {user?.name || 'N/A'}</span>
        </div>
        <span className={`font-semibold ${isAcknowledged ? 'text-green-600 dark:text-green-400' : 'text-yellow-600 dark:text-yellow-400'}`}>
            {isAcknowledged ? 'Acknowledged' : 'Pending'}
        </span>
    </div>
);


// --- Detail Modal ---
const ProcessDetailModal: React.FC<ProcessDetailModalProps> = ({ isOpen, onClose, process, onUpdate, currentUser, allUsers }) => {
    const [show, setShow] = useState(false);

    useEffect(() => {
        if (isOpen) {
            requestAnimationFrame(() => setShow(true));
        } else {
            setShow(false);
        }
    }, [isOpen]);

    const handleClose = () => {
        setShow(false);
        setTimeout(onClose, 300);
    };

    const progress = useMemo(() => {
        if (!process) return 0;
        const completed = process.checklist.filter(item => item.isCompleted).length;
        return process.checklist.length > 0 ? Math.round((completed / process.checklist.length) * 100) : 0;
    }, [process]);

    const isChecklistComplete = progress === 100;

    if (!isOpen || !process) return null;

    const handleChecklistItem = (itemId: string, isCompleted: boolean) => {
        const updatedChecklist = process.checklist.map(item => {
            if (item.id === itemId) {
                return { 
                    ...item, 
                    isCompleted,
                    completedAt: isCompleted ? new Date() : undefined,
                    completedBy: isCompleted ? currentUser : undefined,
                };
            }
            return item;
        });

        const completedCount = updatedChecklist.filter(i => i.isCompleted).length;
        const totalCount = updatedChecklist.length;
        let newStatus = process.status;
        
        if (process.status !== ProcessStatus.COMPLETED) {
            if (completedCount === 0 && totalCount > 0) {
                 newStatus = ProcessStatus.IN_PROGRESS;
            } else if (completedCount > 0) {
                 newStatus = ProcessStatus.IN_PROGRESS;
            }
        }

        onUpdate({ ...process, checklist: updatedChecklist, status: newStatus });
    };

    const handleAcknowledge = () => {
        let updatedProcess = { ...process };
        let isNowComplete = false;

        if (currentUser.id === process.user.id) {
            updatedProcess.employeeAcknowledged = true;
            if (updatedProcess.managerAcknowledged) {
                isNowComplete = true;
            }
        // FIX: Used Role enum for comparison instead of string literal 'admin'.
        } else if (currentUser.role === Role.COMPANY_ADMIN) {
            updatedProcess.managerAcknowledged = true;
            if (updatedProcess.employeeAcknowledged) {
                isNowComplete = true;
            }
        }

        if (isNowComplete) {
            updatedProcess.status = ProcessStatus.COMPLETED;
        }
        
        onUpdate(updatedProcess);
    };
    
    const isOffboarding = 'endDate' in process;
    const adminUser = allUsers.find(u => u.role === Role.COMPANY_ADMIN);

    return (
        <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
            <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b dark:border-gray-700">
                    <h2 className="text-xl font-bold dark:text-gray-200">{isOffboarding ? 'Offboarding' : 'Onboarding'} Checklist for {process.user.name}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {isOffboarding ? `Last Day: ${new Date(process.endDate).toLocaleDateString()}` : `Joining Date: ${new Date(process.startDate).toLocaleDateString()}`}
                    </p>
                </header>
                <main className="p-6 space-y-3 overflow-y-auto">
                    {process.checklist.map(item => (
                        <div key={item.id} className={`p-3 rounded-md flex items-start gap-3 transition-colors ${item.isCompleted ? 'bg-green-50 dark:bg-green-500/10' : 'bg-gray-50 dark:bg-slate-700/50'}`}>
                            <input
                                type="checkbox"
                                checked={item.isCompleted}
                                onChange={e => handleChecklistItem(item.id, e.target.checked)}
                                className="mt-1 h-5 w-5 rounded border-gray-300 text-sky-600 focus:ring-sky-500"
                                id={`item-${item.id}`}
                            />
                            <div className="flex-1">
                                <label htmlFor={`item-${item.id}`} className={`font-medium ${item.isCompleted ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-800 dark:text-gray-200'}`}>
                                    {item.title}
                                </label>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{item.description}</p>
                                
                                {item.customFields && Object.keys(item.customFields).length > 0 && (
                                    <div className="mt-2 pt-2 border-t border-gray-200 dark:border-slate-600 space-y-1">
                                        {Object.entries(item.customFields).map(([label, value]) => (
                                            value && <div key={label} className="text-xs">
                                                <span className="font-semibold text-gray-600 dark:text-gray-400">{label}: </span>
                                                <span className="text-gray-500 dark:text-gray-300">{String(value)}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                
                                <div className="text-xs text-gray-400 dark:text-gray-500 mt-1 flex items-center gap-4">
                                    <span>Due: {new Date(item.dueDate).toLocaleDateString()}</span>
                                    <span>Dept: {item.assignedTo}</span>
                                    {item.isCompleted && item.completedBy && (
                                        <span>Completed by {item.completedBy.name}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}

                    {isChecklistComplete && process.status !== ProcessStatus.COMPLETED && (
                        <div className="mt-4 pt-4 border-t dark:border-slate-600 space-y-3">
                            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Final Acknowledgement</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">This process requires acknowledgement from both the employee and HR/management to be marked as complete.</p>
                            <div className="space-y-2 p-3 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                                <AcknowledgementStatusDisplay label="Employee" user={process.user} isAcknowledged={process.employeeAcknowledged} />
                                <AcknowledgementStatusDisplay label="Manager/HR" user={adminUser} isAcknowledged={process.managerAcknowledged} />
                            </div>
                            
                            {currentUser.id === process.user.id && !process.employeeAcknowledged && (
                                <button onClick={handleAcknowledge} className="w-full bg-sky-500 text-white font-semibold py-2 rounded-lg hover:bg-sky-600 transition-all">Acknowledge & Finalize</button>
                            )}
                            {/* FIX: Used Role enum for comparison instead of string literal 'admin'. */}
                            {currentUser.role === Role.COMPANY_ADMIN && !process.managerAcknowledged && (
                                <button onClick={handleAcknowledge} className="w-full bg-green-500 text-white font-semibold py-2 rounded-lg hover:bg-green-600 transition-all">Acknowledge & Complete Process</button>
                            )}
                        </div>
                    )}
                    {process.status === ProcessStatus.COMPLETED && (
                         <div className="mt-4 pt-4 border-t dark:border-slate-600 text-center">
                             <p className="font-semibold text-green-600 dark:text-green-400">This process was successfully completed.</p>
                         </div>
                    )}
                </main>
                 <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end">
                    <button onClick={handleClose} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200">Close</button>
                </footer>
            </div>
        </div>
    );
};

// --- Process Card ---
const ProcessCard: React.FC<{ process: OnboardingProcess | OffboardingProcess, onClick: () => void }> = ({ process, onClick }) => {
    const progress = useMemo(() => {
        const completed = process.checklist.filter(item => item.isCompleted).length;
        return process.checklist.length > 0 ? Math.round((completed / process.checklist.length) * 100) : 0;
    }, [process.checklist]);
    
    const statusColors = {
        [ProcessStatus.NOT_STARTED]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        [ProcessStatus.IN_PROGRESS]: 'bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300',
        [ProcessStatus.COMPLETED]: 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300',
    }

    return (
        <div onClick={onClick} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border dark:border-slate-700 cursor-pointer hover:shadow-md hover:border-sky-500 dark:hover:border-sky-400 transition-all">
            <div className="flex justify-between items-start">
                <div>
                    <p className="font-semibold text-lg text-gray-800 dark:text-gray-200">{process.user.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">{process.user.department}</p>
                </div>
                 <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[process.status]}`}>{process.status}</span>
            </div>
            <div className="mt-4">
                <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">Progress</span>
                    <span className="font-medium text-gray-800 dark:text-gray-200">{progress}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                    <div className="bg-sky-500 h-2 rounded-full" style={{width: `${progress}%`}}></div>
                </div>
            </div>
        </div>
    );
};

// --- Main Component ---
const HRManagement: React.FC<HRManagementProps> = ({ onboardingProcesses, offboardingProcesses, onUpdateOnboardingProcess, onUpdateOffboardingProcess, currentUser, allUsers, formConfigurations }) => {
    const [activeTab, setActiveTab] = useState<'onboarding' | 'offboarding'>('onboarding');
    const [selectedProcess, setSelectedProcess] = useState<OnboardingProcess | OffboardingProcess | null>(null);

    const processesToDisplay = useMemo(() => {
        // FIX: Used Role enum for comparison instead of string literal 'admin'.
        if (currentUser.role === Role.COMPANY_ADMIN) {
            return { onboarding: onboardingProcesses, offboarding: offboardingProcesses };
        }
        return {
            onboarding: onboardingProcesses.filter(p => p.user.id === currentUser.id),
            offboarding: offboardingProcesses.filter(p => p.user.id === currentUser.id),
        };
    }, [currentUser, onboardingProcesses, offboardingProcesses]);

    const handleUpdateProcess = (process: OnboardingProcess | OffboardingProcess) => {
        if ('startDate' in process) {
            onUpdateOnboardingProcess(process);
        } else if ('endDate' in process) {
            onUpdateOffboardingProcess(process);
        }
        setSelectedProcess(process);
    };

    return (
        <>
            <div className="space-y-6">
                <header>
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">HR Management</h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">Manage employee onboarding and offboarding checklists.</p>
                </header>

                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                        <TabButton label={`Onboarding (${processesToDisplay.onboarding.length})`} isActive={activeTab === 'onboarding'} onClick={() => setActiveTab('onboarding')} />
                        <TabButton label={`Offboarding (${processesToDisplay.offboarding.length})`} isActive={activeTab === 'offboarding'} onClick={() => setActiveTab('offboarding')} />
                    </nav>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {activeTab === 'onboarding' && processesToDisplay.onboarding.map(p => <ProcessCard key={p.id} process={p} onClick={() => setSelectedProcess(p)} />)}
                    {activeTab === 'offboarding' && processesToDisplay.offboarding.map(p => <ProcessCard key={p.id} process={p} onClick={() => setSelectedProcess(p)} />)}
                </div>
            </div>
            
            <ProcessDetailModal
                isOpen={!!selectedProcess}
                onClose={() => setSelectedProcess(null)}
                process={selectedProcess}
                onUpdate={handleUpdateProcess}
                currentUser={currentUser}
                allUsers={allUsers}
            />
        </>
    );
};

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
  <button
    onClick={onClick}
    className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm focus:outline-none ${
      isActive
        ? 'border-sky-500 text-sky-600 dark:text-sky-400'
        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'
    }`}
  >
    {label}
  </button>
);

export default HRManagement;
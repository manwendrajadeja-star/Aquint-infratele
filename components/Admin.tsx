import React, { useState, useEffect } from 'react';
import { User, LeaveRequest, LeaveRequestStatus, LeavePolicy, Shift, OfficeLocation, AttendanceCorrectionRequest, CorrectionRequestStatus, ApprovalWorkflow, ApproverType, ApprovalWorkflowStep, FormName, FormConfiguration, FORM_NAME_MAP, FormField, FormFieldType, Company, Role } from '../types';
import UserFormModal from './UserFormModal';
import { COMPANY_DATA } from '../constants';

interface AdminProps {
  users: User[];
  onSaveUser: (user: User) => void;
  leaveRequests: LeaveRequest[];
  onUpdateLeaveRequest: (requestId: string, status: LeaveRequestStatus) => void;
  biddingStages: string[];
  onSetBiddingStages: (stages: string[]) => void;
  formConfigurations: Record<FormName, FormConfiguration>;
  onSetFormConfigurations: (configs: Record<FormName, FormConfiguration>) => void;
  companies: Company[];
  onAddCompany: (name: string) => void;
}

type AdminView = 'users' | 'leave_requests' | 'leave_policy' | 'attendance_settings' | 'backups' | 'shifts' | 'locations' | 'corrections' | 'approval_workflows' | 'form_customization' | 'company_management' | 'feature_toggles' | 'credentials_vault';

const Admin: React.FC<AdminProps> = ({ users, onSaveUser, leaveRequests: initialLeaveRequests, onUpdateLeaveRequest, biddingStages, onSetBiddingStages, formConfigurations, onSetFormConfigurations, companies, onAddCompany }) => {
  const [leaveRequests, setLeaveRequests] = useState(initialLeaveRequests);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<AdminView>('users');

  // State for new settings
  const [leavePolicy, setLeavePolicy] = useState<LeavePolicy>(COMPANY_DATA['company-1'].leavePolicy);
  const [shifts, setShifts] = useState<Shift[]>(COMPANY_DATA['company-1'].shifts);
  const [locations, setLocations] = useState<OfficeLocation[]>(COMPANY_DATA['company-1'].officeLocations);
  const [correctionRequests, setCorrectionRequests] = useState<AttendanceCorrectionRequest[]>(COMPANY_DATA['company-1'].attendanceCorrectionRequests);
  const [approvalWorkflows, setApprovalWorkflows] = useState<ApprovalWorkflow[]>(COMPANY_DATA['company-1'].approvalWorkflows);
  
  const [attendanceSettings, setAttendanceSettings] = useState({
    requireSelfie: true,
    enableGeotagging: true,
    enforceGeofencing: false,
  });
  
  // Sync local leave request state if props change (e.g., company switch)
  useEffect(() => {
    setLeaveRequests(initialLeaveRequests);
  }, [initialLeaveRequests]);


  const handleDeleteUser = (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
        // This should also be propagated up, but for now, it's a mock alert
        alert('User deletion should be handled via onSaveUser/onSetUsers prop (mock).');
    }
  };

  const handleBackup = (type: string) => {
    alert(`${type} backup initiated successfully (mock). A download would start in a real application.`);
  };

  const handleOpenAddModal = () => {
    setEditingUser(null);
    setIsUserModalOpen(true);
  };
  
  const handleOpenEditModal = (user: User) => {
    setEditingUser(user);
    setIsUserModalOpen(true);
  };
  
  const handleSaveUser = (user: User) => {
    onSaveUser(user);
    setIsUserModalOpen(false);
  };
  
  const handleLeaveAction = (requestId: string, status: LeaveRequestStatus) => {
      onUpdateLeaveRequest(requestId, status);
      setLeaveRequests(leaveRequests.map(req => req.id === requestId ? {...req, status} : req));
  };
   
  const handleCorrectionAction = (requestId: string, status: CorrectionRequestStatus) => {
    setCorrectionRequests(prev => prev.filter(req => req.id !== requestId));
    alert(`Mock: Request ${requestId} has been ${status.toLowerCase()}.`);
  };

  const handlePolicyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setLeavePolicy(prev => ({...prev, [name]: Number(value) }));
  };
  
  const handleSaveSettings = (type: 'policy' | 'attendance') => {
      alert(`Mock Save: ${type} settings have been updated.`);
  };

  const handleSaveWorkflow = (workflow: ApprovalWorkflow) => {
    setApprovalWorkflows(prev => {
        const exists = prev.some(w => w.id === workflow.id);
        if (exists) {
            return prev.map(w => w.id === workflow.id ? workflow : w);
        }
        return [...prev, workflow];
    });
  };
  
  const PlaceholderView: React.FC<{title: string}> = ({title}) => (
      <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm text-center">
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">{title}</h3>
          <p className="mt-2 text-gray-500 dark:text-gray-400">This feature is a placeholder for future development.</p>
      </div>
  );

  const renderContent = () => {
    switch(activeView) {
      case 'users':
        return <UserManagement users={users} onAdd={handleOpenAddModal} onEdit={handleOpenEditModal} onDelete={handleDeleteUser} />;
      case 'leave_requests':
        return <LeaveRequests leaveRequests={leaveRequests} onAction={handleLeaveAction} />;
      case 'corrections':
        return <AttendanceCorrections correctionRequests={correctionRequests} onAction={handleCorrectionAction} />;
      case 'approval_workflows':
        return <ApprovalWorkflowManagement workflows={approvalWorkflows} onSave={handleSaveWorkflow} allUsers={users} />;
      case 'leave_policy':
        return <LeavePolicySettings policy={leavePolicy} onChange={handlePolicyChange} onSave={() => handleSaveSettings('policy')} />;
      case 'shifts':
        return <ShiftManagement shifts={shifts} />;
      case 'attendance_settings':
        return <AttendanceSettings settings={attendanceSettings} setSettings={setAttendanceSettings} onSave={() => handleSaveSettings('attendance')} />;
      case 'form_customization':
        return <FormCustomizationManagement 
                    biddingStages={biddingStages} 
                    onSetBiddingStages={onSetBiddingStages}
                    formConfigs={formConfigurations}
                    onSetFormConfigs={onSetFormConfigurations}
                />;
      case 'company_management':
        return <CompanyManagement companies={companies} onAddCompany={onAddCompany} />;
      case 'locations':
        return <OfficeLocations locations={locations} />;
      case 'backups':
        return <DataBackups onBackup={handleBackup} />;
      case 'feature_toggles':
        return <PlaceholderView title="Feature Toggles" />;
      case 'credentials_vault':
        return <PlaceholderView title="Credentials Vault" />;
      default:
        return null;
    }
  };

  return (
    <div>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6">Company Admin Panel</h2>
        <div className="flex flex-col md:flex-row gap-6">
            <AdminNav activeView={activeView} setActiveView={setActiveView} />
            <div className="flex-1">
                {renderContent()}
            </div>
        </div>
        <UserFormModal 
            isOpen={isUserModalOpen}
            onClose={() => setIsUserModalOpen(false)}
            onSave={handleSaveUser}
            userToEdit={editingUser}
            customFieldsConfig={formConfigurations.user}
            companies={companies}
        />
    </div>
  );
};

const AdminNav: React.FC<{ activeView: string; setActiveView: (view: AdminView) => void }> = ({ activeView, setActiveView }) => {
    const navGroups = {
        "User & Company": [
            { id: 'users', label: 'Manage Users', icon: <UsersIcon/> },
            { id: 'company_management', label: 'Company Profile', icon: <CompanyIcon /> },
            { id: 'credentials_vault', label: 'Credentials Vault', icon: <VaultIcon /> },
        ],
        "Leave & Attendance": [
            { id: 'leave_requests', label: 'Leave Requests', icon: <LeaveIcon /> },
            { id: 'corrections', label: 'Attendance Corrections', icon: <CorrectionIcon /> },
            { id: 'leave_policy', label: 'Leave Policy', icon: <PolicyIcon /> },
            { id: 'shifts', label: 'Shift Management', icon: <ShiftIcon /> },
            { id: 'attendance_settings', label: 'Attendance Settings', icon: <SettingsIcon /> },
            { id: 'locations', label: 'Office Locations', icon: <LocationIcon /> },
        ],
        "System & Processes": [
            { id: 'approval_workflows', label: 'Approval Workflows', icon: <WorkflowIcon/> },
            { id: 'form_customization', label: 'Form Customization', icon: <FormIcon/> },
            { id: 'feature_toggles', label: 'Feature Toggles', icon: <ToggleIcon /> },
            { id: 'backups', label: 'Data & Backups', icon: <BackupIcon /> }
        ]
    };

    return (
        <nav className="w-full md:w-64 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm self-start">
            {Object.entries(navGroups).map(([groupTitle, items]) => (
                <div key={groupTitle} className="mb-4">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider px-3 mb-2">{groupTitle}</h3>
                    <ul className="space-y-1">
                        {items.map(item => (
                            <li key={item.id}>
                                <button 
                                    onClick={() => setActiveView(item.id as AdminView)}
                                    className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-all duration-200 transform active:scale-95 ${activeView === item.id ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </nav>
    );
};

// --- Sub-components for Admin Views ---

const CompanyManagement: React.FC<{ companies: Company[], onAddCompany: (name: string) => void }> = ({ companies, onAddCompany }) => {
    // This view is simplified for Company Admin. Master Admin has full control.
    // Here it just shows the profile of the current company.
    const currentCompany = companies[0]; // Assuming the list is pre-filtered for the current tenant
    if (!currentCompany) return <div>Loading company data...</div>;

    return (
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Company Profile</h3>
            <dl className="divide-y divide-gray-200 dark:divide-gray-700">
                <div className="py-3 grid grid-cols-3 gap-4"><dt className="text-gray-500">Name</dt><dd className="col-span-2 font-medium dark:text-white">{currentCompany.name}</dd></div>
                <div className="py-3 grid grid-cols-3 gap-4"><dt className="text-gray-500">Status</dt><dd className="col-span-2 capitalize"><span className={`px-2 py-1 text-xs rounded-full ${currentCompany.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{currentCompany.status}</span></dd></div>
                <div className="py-3 grid grid-cols-3 gap-4"><dt className="text-gray-500">Plan</dt><dd className="col-span-2 capitalize dark:text-white">{currentCompany.plan}</dd></div>
                <div className="py-3 grid grid-cols-3 gap-4"><dt className="text-gray-500">Member Since</dt><dd className="col-span-2 dark:text-white">{currentCompany.createdAt.toLocaleDateString()}</dd></div>
            </dl>
        </div>
    );
};

const UserManagement: React.FC<{users: User[], onAdd: () => void, onEdit: (user: User) => void, onDelete: (id: string) => void}> = ({ users, onAdd, onEdit, onDelete }) => (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
          <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">User Management</h3>
          <button onClick={onAdd} className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95 w-full sm:w-auto">
            + Add User
          </button>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600 dark:text-gray-400">
                <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-slate-700">
                    <tr>
                        <th scope="col" className="px-6 py-3">Name</th>
                        <th scope="col" className="px-6 py-3">Role</th>
                        <th scope="col" className="px-6 py-3">Department</th>
                        <th scope="col" className="px-6 py-3 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.filter(u => u.role !== Role.MASTER_ADMIN).map(user => (
                        <tr key={user.id} className="bg-white dark:bg-slate-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-700">
                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white flex items-center space-x-3">
                                <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full" />
                                <span>{user.name}</span>
                            </td>
                            <td className="px-6 py-4 capitalize">{user.role}</td>
                            <td className="px-6 py-4">{user.department}</td>
                            <td className="px-6 py-4 text-right space-x-2">
                                <button onClick={() => onEdit(user)} className="font-medium text-sky-600 dark:text-sky-400 hover:underline">Edit</button>
                                <button onClick={() => onDelete(user.id)} className="font-medium text-red-600 dark:text-red-400 hover:underline">Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

// The rest of the sub-components remain unchanged...
// LeaveRequests, AttendanceCorrections, ApprovalWorkflowManagement, etc.

const LeaveRequests: React.FC<{leaveRequests: LeaveRequest[], onAction: (id: string, status: LeaveRequestStatus) => void}> = ({ leaveRequests, onAction }) => (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Leave Requests</h3>
        <div className="space-y-3">
            {leaveRequests.filter(req => req.status === LeaveRequestStatus.PENDING).map(req => (
                <div key={req.id} className="p-4 border dark:border-gray-700 rounded-lg">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-semibold text-gray-800 dark:text-gray-200">{req.user.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{req.leaveType} | {req.startDate.toLocaleDateString()} - {req.endDate.toLocaleDateString()}</p>
                        </div>
                        <span className="text-xs font-bold bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">{req.status}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 bg-gray-50 dark:bg-slate-700/50 p-2 rounded">{req.reason}</p>
                    <div className="flex justify-end space-x-2 mt-3">
                        <button onClick={() => onAction(req.id, LeaveRequestStatus.REJECTED)} className="px-3 py-1 text-sm font-semibold bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-transform transform active:scale-95">Reject</button>
                        <button onClick={() => onAction(req.id, LeaveRequestStatus.APPROVED)} className="px-3 py-1 text-sm font-semibold bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-transform transform active:scale-95">Approve</button>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const AttendanceCorrections: React.FC<{correctionRequests: AttendanceCorrectionRequest[], onAction: (id: string, status: CorrectionRequestStatus) => void}> = ({ correctionRequests, onAction }) => (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Pending Attendance Corrections</h3>
        <div className="space-y-3">
            {correctionRequests.length > 0 ? correctionRequests.map(req => (
                <div key={req.id} className="p-4 border dark:border-gray-700 rounded-lg">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-semibold text-gray-800 dark:text-gray-200">{req.user.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Date: {req.date.toLocaleDateString()}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Requested Timings: {req.requestedClockInTime} - {req.requestedClockOutTime}</p>
                        </div>
                        <span className="text-xs font-bold bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">{req.status}</span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 bg-gray-50 dark:bg-slate-700/50 p-2 rounded">{req.reason}</p>
                    <div className="flex justify-end space-x-2 mt-3">
                        <button onClick={() => onAction(req.id, CorrectionRequestStatus.REJECTED)} className="px-3 py-1 text-sm font-semibold bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-transform transform active:scale-95">Reject</button>
                        <button onClick={() => onAction(req.id, CorrectionRequestStatus.APPROVED)} className="px-3 py-1 text-sm font-semibold bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-transform transform active:scale-95">Approve</button>
                    </div>
                </div>
            )) : <p className="text-gray-500 dark:text-gray-400 text-center py-4">No pending correction requests.</p>}
        </div>
    </div>
);

const ApprovalWorkflowManagement: React.FC<{workflows: ApprovalWorkflow[], onSave: (workflow: ApprovalWorkflow) => void, allUsers: User[]}> = ({ workflows, onSave, allUsers }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWorkflow, setEditingWorkflow] = useState<ApprovalWorkflow | null>(null);

    const handleOpenModal = (workflow: ApprovalWorkflow | null) => {
        setEditingWorkflow(workflow);
        setIsModalOpen(true);
    };
    
    const handleSaveAndClose = (workflow: ApprovalWorkflow) => {
        onSave(workflow);
        setIsModalOpen(false);
    }

    return (
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
              <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">Approval Workflows</h3>
              <button onClick={() => handleOpenModal(null)} className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95 w-full sm:w-auto">
                + Create Workflow
              </button>
            </div>
            <div className="space-y-3">
                {workflows.map(wf => (
                    <div key={wf.id} className="p-4 border dark:border-gray-700 rounded-lg flex justify-between items-center">
                        <div>
                            <p className="font-semibold text-gray-800 dark:text-gray-200">{wf.name}</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">{wf.steps.length} steps: {wf.steps.map(s => s.stageName).join(' → ')}</p>
                        </div>
                        <button onClick={() => handleOpenModal(wf)} className="font-medium text-sky-600 dark:text-sky-400 hover:underline">Edit</button>
                    </div>
                ))}
            </div>
            {isModalOpen && (
                <WorkflowFormModal 
                    isOpen={isModalOpen}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSaveAndClose}
                    workflowToEdit={editingWorkflow}
                    allUsers={allUsers}
                />
            )}
        </div>
    );
};

const WorkflowFormModal: React.FC<{
    isOpen: boolean,
    onClose: () => void,
    onSave: (workflow: ApprovalWorkflow) => void,
    workflowToEdit: ApprovalWorkflow | null,
    allUsers: User[]
}> = ({ isOpen, onClose, onSave, workflowToEdit, allUsers }) => {
    const [workflow, setWorkflow] = useState<ApprovalWorkflow>(
        workflowToEdit || { id: `wf-${Date.now()}`, name: '', steps: [] }
    );
    const [show, setShow] = useState(false);
    
    useEffect(() => {
        if(isOpen) {
            setWorkflow(workflowToEdit || { id: `wf-${Date.now()}`, name: '', steps: [] });
            requestAnimationFrame(() => setShow(true));
        } else {
            setShow(false);
        }
    }, [isOpen, workflowToEdit]);
    
    const handleClose = () => {
        setShow(false);
        setTimeout(onClose, 300); // Wait for animation
    }

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setWorkflow(prev => ({...prev, name: e.target.value}));
    };

    const handleStepChange = (index: number, field: keyof ApprovalWorkflowStep, value: any) => {
        const newSteps = [...workflow.steps];
        const step = { ...newSteps[index], [field]: value };

        if (field === 'approverType') {
            step.approverId = '';
        }
        
        newSteps[index] = step;
        setWorkflow(prev => ({...prev, steps: newSteps}));
    };
    
    const addStep = () => {
        const newStep: ApprovalWorkflowStep = {
            id: `step-${Date.now()}`,
            stageName: `Step ${workflow.steps.length + 1}`,
            approverType: ApproverType.MANAGER,
            approverId: ''
        };
        setWorkflow(prev => ({ ...prev, steps: [...prev.steps, newStep] }));
    };

    const removeStep = (index: number) => {
        setWorkflow(prev => ({ ...prev, steps: prev.steps.filter((_, i) => i !== index) }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(workflow);
    };

    if (!isOpen) return null;

    return (
         <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
            <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit} className="flex flex-col h-full">
                    <header className="p-4 border-b dark:border-gray-700">
                        <h2 className="text-xl font-bold dark:text-gray-200">{workflowToEdit ? 'Edit' : 'Create'} Approval Workflow</h2>
                    </header>
                    <main className="p-6 space-y-4 overflow-y-auto">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Workflow Name</label>
                            <input type="text" value={workflow.name} onChange={handleNameChange} placeholder="e.g., Travel Reimbursement" className="form-input" required />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200 pt-2 border-t dark:border-gray-600 mt-4">Workflow Steps</h3>
                        <div className="space-y-4">
                            {workflow.steps.map((step, index) => (
                                <div key={step.id} className="p-3 border dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-slate-700 space-y-2">
                                    <div className="flex justify-between items-center">
                                       <p className="font-semibold text-gray-700 dark:text-gray-300">Step {index + 1}</p>
                                       <button type="button" onClick={() => removeStep(index)} className="text-red-500 hover:text-red-700 text-sm">Remove</button>
                                    </div>
                                    <input type="text" value={step.stageName} onChange={(e) => handleStepChange(index, 'stageName', e.target.value)} placeholder="Stage Name" className="form-input" />
                                    <div className="flex gap-2">
                                        <select value={step.approverType} onChange={e => handleStepChange(index, 'approverType', e.target.value as ApproverType)} className="form-input w-1/2">
                                            {Object.values(ApproverType).map(type => <option key={type} value={type}>{type}</option>)}
                                        </select>
                                        {step.approverType === ApproverType.SPECIFIC_USER && (
                                            <select value={step.approverId} onChange={e => handleStepChange(index, 'approverId', e.target.value)} className="form-input w-1/2">
                                                <option value="">Select User...</option>
                                                {allUsers.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                                            </select>
                                        )}
                                         {step.approverType === ApproverType.ROLE && (
                                            <select value={step.approverId} onChange={e => handleStepChange(index, 'approverId', e.target.value)} className="form-input w-1/2">
                                                <option value="">Select Role...</option>
                                                <option value="admin">Admin</option>
                                                <option value="employee">Employee</option>
                                            </select>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                         <button type="button" onClick={addStep} className="w-full text-center text-sm font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 p-2 rounded-md border border-dashed border-sky-400 dark:border-sky-700 hover:bg-sky-100 dark:hover:bg-sky-500/20">+ Add Step</button>
                    </main>
                    <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2">
                        <button type="button" onClick={handleClose} className="px-4 py-2 text-gray-700 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-all transform active:scale-95">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-all transform active:scale-95">Save Workflow</button>
                    </footer>
                </form>
            </div>
        </div>
    );
}

const LeavePolicySettings: React.FC<{policy: LeavePolicy, onChange: (e: React.ChangeEvent<HTMLInputElement>) => void, onSave: () => void}> = ({ policy, onChange, onSave }) => (
     <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Leave Policy Settings</h3>
        <div className="space-y-4">
            {Object.entries(policy).map(([type, days]) => (
                <div key={type}>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{type} (days per year)</label>
                    <input type="number" name={type} value={days} onChange={onChange} className="form-input" />
                </div>
            ))}
        </div>
        <div className="mt-6 flex justify-end">
            <button onClick={onSave} className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95">Save Policy</button>
        </div>
    </div>
);

const AttendanceSettings: React.FC<{settings: any, setSettings: any, onSave: () => void}> = ({ settings, setSettings, onSave }) => (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Attendance Settings</h3>
        <div className="space-y-4">
            <ToggleSwitch label="Require Selfie on Clock-in/out" enabled={settings.requireSelfie} onChange={() => setSettings((s: any) => ({...s, requireSelfie: !s.requireSelfie}))} />
            <ToggleSwitch label="Enable Geotagging for Attendance" enabled={settings.enableGeotagging} onChange={() => setSettings((s: any) => ({...s, enableGeotagging: !s.enableGeotagging}))} />
            <ToggleSwitch label="Enforce Geofencing (Clock-in from office locations only)" enabled={settings.enforceGeofencing} onChange={() => setSettings((s: any) => ({...s, enforceGeofencing: !s.enforceGeofencing}))} />
        </div>
        <div className="mt-6 flex justify-end">
            <button onClick={onSave} className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95">Save Settings</button>
        </div>
    </div>
);

const ShiftManagement: React.FC<{shifts: Shift[]}> = ({ shifts }) => (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Shift Timings</h3>
        <ul className="space-y-2">
            {shifts.map(shift => (
                <li key={shift.id} className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md flex justify-between items-center">
                    <span className="font-semibold text-gray-800 dark:text-gray-200">{shift.name}</span>
                    <span className="text-gray-600 dark:text-gray-300">{shift.startTime} - {shift.endTime}</span>
                </li>
            ))}
        </ul>
    </div>
);

const OfficeLocations: React.FC<{locations: OfficeLocation[]}> = ({ locations }) => (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Office Locations (for Geofencing)</h3>
         <ul className="space-y-2">
            {locations.map(loc => (
                <li key={loc.id} className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md">
                    <p className="font-semibold text-gray-800 dark:text-gray-200">{loc.name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Lat: {loc.latitude}, Long: {loc.longitude}, Radius: {loc.radius}m</p>
                </li>
            ))}
        </ul>
    </div>
);


const FormCustomizationManagement: React.FC<{
    biddingStages: string[], 
    onSetBiddingStages: (stages: string[]) => void,
    formConfigs: Record<FormName, FormConfiguration>,
    onSetFormConfigs: (configs: Record<FormName, FormConfiguration>) => void
}> = ({ biddingStages, onSetBiddingStages, formConfigs, onSetFormConfigs }) => {
    const [selectedForm, setSelectedForm] = useState<FormName>('task');
    const [isFieldModalOpen, setIsFieldModalOpen] = useState(false);
    const [editingField, setEditingField] = useState<FormField | null>(null);

    const handleSaveField = (field: FormField) => {
        const newConfig = { ...formConfigs };
        const fields = newConfig[selectedForm];
        const existingIndex = fields.findIndex(f => f.id === field.id);

        if (existingIndex > -1) {
            fields[existingIndex] = field;
        } else {
            fields.push(field);
        }
        onSetFormConfigs(newConfig);
        setIsFieldModalOpen(false);
        setEditingField(null);
    };

    const handleDeleteField = (fieldId: string) => {
        if(window.confirm("Are you sure you want to delete this field?")) {
            const newConfig = { ...formConfigs };
            newConfig[selectedForm] = newConfig[selectedForm].filter(f => f.id !== fieldId);
            onSetFormConfigs(newConfig);
        }
    };
    
    return (
        <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm space-y-4">
            <div>
                <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">Form Customization</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Add, edit, or remove fields from creation forms across the application.</p>
            </div>
            
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select a form to customize:</label>
                <select value={selectedForm} onChange={e => setSelectedForm(e.target.value as FormName)} className="form-input">
                    {Object.entries(FORM_NAME_MAP).map(([key, name]) => (
                        <option key={key} value={key}>{name}</option>
                    ))}
                </select>
            </div>

            <div className="p-4 border dark:border-gray-700 rounded-lg">
                 <div className="flex justify-between items-center mb-3">
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Custom Fields</h4>
                    <button onClick={() => { setEditingField(null); setIsFieldModalOpen(true); }} className="bg-sky-500 text-white font-semibold px-3 py-1 text-sm rounded-lg shadow hover:bg-sky-600 transition-all transform active:scale-95">
                        + Add Field
                    </button>
                 </div>
                <ul className="space-y-2">
                    {formConfigs[selectedForm].map(field => (
                        <li key={field.id} className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md flex justify-between items-center">
                            <div>
                                <span className="font-semibold dark:text-gray-200">{field.label}</span>
                                <span className="ml-2 text-xs text-gray-500 dark:text-gray-400">({field.type}{field.required ? ', Required' : ''})</span>
                            </div>
                            <div className="space-x-2">
                                <button onClick={() => { setEditingField(field); setIsFieldModalOpen(true); }} className="text-sky-600 dark:text-sky-400 hover:underline text-sm font-medium">Edit</button>
                                <button onClick={() => handleDeleteField(field.id)} className="text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                            </div>
                        </li>
                    ))}
                     {formConfigs[selectedForm].length === 0 && <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-3">No custom fields defined for this form.</p>}
                </ul>
            </div>
             {isFieldModalOpen && (
                <FieldEditorModal 
                    isOpen={isFieldModalOpen}
                    onClose={() => setIsFieldModalOpen(false)}
                    onSave={handleSaveField}
                    fieldToEdit={editingField}
                />
            )}
        </div>
    );
};

const FieldEditorModal: React.FC<{isOpen: boolean, onClose: () => void, onSave: (field: FormField) => void, fieldToEdit: FormField | null}> = ({ isOpen, onClose, onSave, fieldToEdit }) => {
    const [field, setField] = useState<FormField>(fieldToEdit || { id: `field-${Date.now()}`, label: '', type: FormFieldType.TEXT, required: false, options: [] });
    const [optionsStr, setOptionsStr] = useState(field.options?.join(', ') || '');

    useEffect(() => {
        setField(fieldToEdit || { id: `field-${Date.now()}`, label: '', type: FormFieldType.TEXT, required: false, options: [] });
        setOptionsStr(fieldToEdit?.options?.join(', ') || '');
    }, [fieldToEdit, isOpen]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setField(prev => ({...prev, [name]: value}));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalField = {...field};
        if (field.type === FormFieldType.SELECT) {
            finalField.options = optionsStr.split(',').map(s => s.trim()).filter(Boolean);
        } else {
            delete finalField.options;
        }
        onSave(finalField);
    }
    
    if(!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md" onClick={e => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <header className="p-4 border-b dark:border-gray-700"><h2 className="text-xl font-bold dark:text-gray-200">{fieldToEdit ? 'Edit' : 'Add'} Custom Field</h2></header>
                    <main className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Field Label</label>
                            <input type="text" name="label" value={field.label} onChange={handleChange} className="form-input" required />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Field Type</label>
                            <select name="type" value={field.type} onChange={handleChange} className="form-input">
                                {Object.values(FormFieldType).map(t => <option key={t} value={t}>{t}</option>)}
                            </select>
                        </div>
                        {field.type === FormFieldType.SELECT && (
                             <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Options (comma-separated)</label>
                                <input type="text" value={optionsStr} onChange={e => setOptionsStr(e.target.value)} className="form-input" placeholder="Option 1, Option 2, Option 3" />
                            </div>
                        )}
                        <div className="flex items-center">
                            <input id="required" type="checkbox" name="required" checked={field.required} onChange={e => setField(p => ({...p, required: e.target.checked}))} className="h-4 w-4 rounded mr-2" />
                            <label htmlFor="required" className="text-sm font-medium text-gray-700 dark:text-gray-300">This field is required</label>
                        </div>
                    </main>
                    <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-sm rounded-lg text-white bg-sky-500 hover:bg-sky-600">Save Field</button>
                    </footer>
                </form>
            </div>
        </div>
    )
};

const DataBackups: React.FC<{onBackup: (type: string) => void}> = ({ onBackup }) => (
    <div className="bg-white dark:bg-slate-800 p-4 sm:p-6 rounded-lg shadow-sm">
        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-4">Data & Backups</h3>
        <div className="space-y-3">
            <div className="p-3 border dark:border-gray-700 rounded-lg flex justify-between items-center">
                <div>
                    <p className="font-semibold dark:text-gray-200">User Data Backup</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Backup all user profiles, tasks, and messages.</p>
                </div>
                <button onClick={() => onBackup('Full')} className="bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-all transform active:scale-95">Backup Now</button>
            </div>
             <div className="p-3 border dark:border-gray-700 rounded-lg flex justify-between items-center">
                <div>
                    <p className="font-semibold dark:text-gray-200">Task History Export</p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Export all tasks to a CSV file.</p>
                </div>
                <button onClick={() => onBackup('Tasks')} className="bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200 font-semibold px-4 py-2 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500 transition-all transform active:scale-95">Export CSV</button>
            </div>
        </div>
    </div>
);

// Helper Components
const ToggleSwitch: React.FC<{label: string, enabled: boolean, onChange: () => void}> = ({ label, enabled, onChange }) => (
    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md">
        <span className="font-medium text-gray-700 dark:text-gray-300">{label}</span>
        <button
            onClick={onChange}
            className={`${enabled ? 'bg-sky-500' : 'bg-gray-300 dark:bg-gray-600'} relative inline-flex items-center h-6 rounded-full w-11 transition-colors`}
        >
            <span className={`${enabled ? 'translate-x-6' : 'translate-x-1'} inline-block w-4 h-4 transform bg-white rounded-full transition-transform`} />
        </button>
    </div>
);

// --- SVG Icons ---
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm6-11a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
const LeaveIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 17l-5-5 5-5m10 10l5-5-5-5" /></svg>;
const PolicyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const SettingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const FormIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
const CompanyIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>;
const BackupIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const ShiftIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const LocationIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>;
const CorrectionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>;
const WorkflowIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" /></svg>;
const VaultIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0v4M5 9h14l1 12H4L5 9z" /></svg>;
const ToggleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>;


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
    `;
    document.head.appendChild(styleElement);
}

export default Admin;
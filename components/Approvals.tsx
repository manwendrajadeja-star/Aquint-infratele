

import React, { useState, useMemo } from 'react';
import { User, ApprovalRequest, ApprovalStatus, ApprovalAction, ApprovalWorkflow, ApproverType, DPR, DPRStatus, Project, Role } from '../types';

interface ApprovalsProps {
    currentUser: User;
    allUsers: User[];
    approvalRequests: ApprovalRequest[];
    workflows: ApprovalWorkflow[];
    onOpenNewRequestModal: () => void;
    onUpdateRequest: (requestId: string, newStatus: ApprovalStatus, partialUpdate: { currentStepIndex?: number, comment?: string }) => void;
    dprs: DPR[];
    projects: Project[];
    onUpdateDPR: (dprId: string, status: DPRStatus, comment?: string) => void;
}

const getStatusColor = (status: ApprovalStatus | DPRStatus) => {
    switch (status) {
        case ApprovalStatus.PENDING_APPROVAL:
        case DPRStatus.PENDING:
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-400';
        case ApprovalStatus.APPROVED:
        case DPRStatus.APPROVED:
            return 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400';
        case ApprovalStatus.REJECTED:
        case DPRStatus.REJECTED:
            return 'bg-red-100 text-red-800 dark:bg-red-500/20 dark:text-red-400';
        default:
            return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
};

const ApprovalCard: React.FC<{ 
    request: ApprovalRequest, 
    workflow?: ApprovalWorkflow, 
    onAction: (action: 'approve' | 'reject') => void, 
    canTakeAction: boolean
}> = ({ request, workflow, onAction, canTakeAction }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const currentStep = workflow?.steps[request.currentStepIndex];
    const statusText = request.status === ApprovalStatus.PENDING_APPROVAL
        ? `Pending - ${currentStep?.stageName || 'Final Review'}`
        : request.status;
    const requestTypeName = workflow?.name || 'Request';

    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border dark:border-slate-700">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center cursor-pointer" onClick={() => setIsExpanded(!isExpanded)}>
                <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">
                        {requestTypeName} from {request.requester.name}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        {request.details.amount && <>Amount: <span className="font-bold text-gray-700 dark:text-gray-100">₹{request.details.amount.toLocaleString()}</span> | </>}
                        Submitted: {new Date(request.history[0].timestamp).toLocaleDateString()}
                    </p>
                </div>
                <div className="flex items-center gap-2 mt-2 sm:mt-0">
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(request.status)}`}>
                        {statusText}
                    </span>
                    <ChevronDownIcon className={`w-5 h-5 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                </div>
            </div>

            {isExpanded && (
                <div className="mt-4 pt-4 border-t dark:border-slate-700 space-y-4">
                    <div>
                        <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">Details</h4>
                        <p className="text-sm text-gray-800 dark:text-gray-100 bg-gray-50 dark:bg-slate-700/50 p-2 rounded-md">{request.details.reason}</p>
                        {request.details.vendor && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Vendor: {request.details.vendor}</p>}
                    </div>
                     <div>
                        <h4 className="text-sm font-semibold text-gray-600 dark:text-gray-400 mb-1">History</h4>
                        <ul className="space-y-2 text-sm">
                            {request.history.map((entry, index) => (
                                <li key={index} className="flex items-start space-x-2">
                                    <img src={entry.actor.avatar} alt={entry.actor.name} className="w-6 h-6 rounded-full mt-1" />
                                    <div>
                                        <p className="dark:text-gray-300"><span className="font-semibold">{entry.actor.name}</span> {entry.action.toLowerCase()} this request.</p>
                                        <p className="text-xs text-gray-400">{new Date(entry.timestamp).toLocaleString()}</p>
                                        {entry.comment && <p className="italic text-gray-600 dark:text-gray-200 bg-gray-100 dark:bg-slate-600 p-1 rounded-sm mt-1">"{entry.comment}"</p>}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                    {canTakeAction && (
                        <div className="flex justify-end space-x-2">
                            <button onClick={() => onAction('reject')} className="px-3 py-1 text-sm font-semibold bg-red-100 text-red-700 rounded-md hover:bg-red-200">Reject</button>
                            <button onClick={() => onAction('approve')} className="px-3 py-1 text-sm font-semibold bg-green-100 text-green-700 rounded-md hover:bg-green-200">Approve</button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const DPRCard: React.FC<{ dpr: DPR; project?: Project; onAction: (action: 'approve' | 'reject') => void }> = ({ dpr, project, onAction }) => {
    const taskIdentifier = useMemo(() => {
        if (!project) return '...';
        for (const milestone of project.milestones) {
            if (milestone.id === dpr.milestoneId) {
                for (const task of milestone.tasks) {
                    if (task.id === dpr.taskId) return `${milestone.name} > ${task.name}`;
                    for (const subTask of task.subTasks) {
                        if (subTask.id === dpr.taskId) return `${milestone.name} > ${task.name} > ${subTask.name}`;
                    }
                }
            }
        }
        return 'Unknown Task';
    }, [dpr, project]);

    return (
        <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border dark:border-slate-700">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center">
                <div>
                    <p className="font-semibold text-gray-800 dark:text-gray-200">
                        DPR for {project?.name || '...'}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Submitted by {dpr.submittedBy.name} on {new Date(dpr.date).toLocaleDateString()}
                    </p>
                </div>
                 <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(dpr.status)}`}>{dpr.status}</span>
            </div>
             <div className="mt-4 pt-4 border-t dark:border-slate-700 space-y-2 text-sm">
                <p><span className="font-medium text-gray-600 dark:text-gray-400">Task:</span> {taskIdentifier}</p>
                <p><span className="font-medium text-gray-600 dark:text-gray-400">Quantity Completed Today:</span> <span className="font-bold text-gray-800 dark:text-gray-100">{dpr.completedToday}</span></p>
                {dpr.status === DPRStatus.PENDING && (
                    <div className="flex justify-end space-x-2 pt-2">
                        <button onClick={() => onAction('reject')} className="px-3 py-1 text-sm font-semibold bg-red-100 text-red-700 rounded-md hover:bg-red-200">Reject</button>
                        <button onClick={() => onAction('approve')} className="px-3 py-1 text-sm font-semibold bg-green-100 text-green-700 rounded-md hover:bg-green-200">Approve</button>
                    </div>
                )}
             </div>
        </div>
    );
}

const Approvals: React.FC<ApprovalsProps> = ({ currentUser, allUsers, approvalRequests, workflows, onOpenNewRequestModal, onUpdateRequest, dprs, projects, onUpdateDPR }) => {
    const [activeTab, setActiveTab] = useState('dprs');

    const myRequests = approvalRequests.filter(req => req.requester.id === currentUser.id);
    
    const userCanApprove = (request: ApprovalRequest): boolean => {
        const workflow = workflows.find(w => w.id === request.workflowId);
        if (!workflow || request.status !== ApprovalStatus.PENDING_APPROVAL) return false;

        const currentStep = workflow.steps[request.currentStepIndex];
        if (!currentStep) return false;

        switch (currentStep.approverType) {
            case ApproverType.MANAGER:
                return request.requester.managerId === currentUser.id;
            case ApproverType.SPECIFIC_USER:
                return currentStep.approverId === currentUser.id;
            // FIX: Map 'admin'/'employee' strings from approverId to Role enum values for correct comparison.
            case ApproverType.ROLE:
                if (currentStep.approverId === 'admin') {
                    return currentUser.role === Role.COMPANY_ADMIN;
                } else if (currentStep.approverId === 'employee') {
                    return currentUser.role === Role.MEMBER;
                }
                return false;
            default:
                return false;
        }
    };
    
    const actionRequiredRequests = approvalRequests.filter(userCanApprove);

    const actionRequiredDPRs = useMemo(() => dprs.filter(dpr => {
        const project = projects.find(p => p.id === dpr.projectId);
        return project && project.projectManager.id === currentUser.id && dpr.status === DPRStatus.PENDING;
    }), [dprs, projects, currentUser.id]);

    const handleAction = (request: ApprovalRequest, action: 'approve' | 'reject') => {
        const workflow = workflows.find(w => w.id === request.workflowId);
        if (!workflow) return;

        if (action === 'reject') {
            onUpdateRequest(request.id, ApprovalStatus.REJECTED, { comment: "Request rejected." });
        } else {
            const isLastStep = request.currentStepIndex === workflow.steps.length - 1;
            if (isLastStep) {
                onUpdateRequest(request.id, ApprovalStatus.APPROVED, { 
                    comment: `${workflow.steps[request.currentStepIndex].stageName} approved. Final approval.`,
                });
            } else {
                onUpdateRequest(request.id, ApprovalStatus.PENDING_APPROVAL, {
                    currentStepIndex: request.currentStepIndex + 1,
                    comment: `${workflow.steps[request.currentStepIndex].stageName} approved.`
                });
            }
        }
    };
    
    const renderList = (requests: ApprovalRequest[]) => {
        if (requests.length === 0) {
            return <p className="text-center text-gray-500 dark:text-gray-400 py-8">No requests found in this category.</p>;
        }
        return (
            <div className="space-y-3">
                {requests.map(req => {
                    const workflow = workflows.find(w => w.id === req.workflowId);
                    return (
                        <ApprovalCard 
                            key={req.id} 
                            request={req} 
                            workflow={workflow}
                            onAction={(action) => handleAction(req, action)}
                            canTakeAction={userCanApprove(req)}
                        />
                    )
                })}
            </div>
        );
    };

    const renderDPRList = (dprList: DPR[]) => {
         if (dprList.length === 0) {
            return <p className="text-center text-gray-500 dark:text-gray-400 py-8">No DPRs require your approval.</p>;
        }
        return (
            <div className="space-y-3">
                {dprList.map(dpr => {
                    const project = projects.find(p => p.id === dpr.projectId);
                    return (
                        <DPRCard
                            key={dpr.id}
                            dpr={dpr}
                            project={project}
                            onAction={(action) => onUpdateDPR(dpr.id, action === 'approve' ? DPRStatus.APPROVED : DPRStatus.REJECTED)}
                        />
                    );
                })}
            </div>
        );
    };
    
    const tabs = [
        { id: 'dprs', label: `DPRs (${actionRequiredDPRs.length})`},
        { id: 'action_required', label: `Other Requests (${actionRequiredRequests.length})` },
        { id: 'my_requests', label: `My Requests (${myRequests.length})` }
    ];
    
    // FIX: Used Role enum for comparison instead of string literal 'admin'.
    if (currentUser.role !== Role.COMPANY_ADMIN) {
       tabs.splice(1,1); // remove 'Other Requests' for employees
    }


    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">Approvals</h2>
                <button onClick={onOpenNewRequestModal} className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-colors w-full sm:w-auto">
                    + New General Request
                </button>
            </div>
            
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm focus:outline-none ${
                                activeTab === tab.id
                                ? 'border-sky-500 text-sky-600 dark:text-sky-400'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>
            
            <div>
                {activeTab === 'dprs' && renderDPRList(actionRequiredDPRs)}
                {activeTab === 'my_requests' && renderList(myRequests.sort((a,b) => b.history[0].timestamp.getTime() - a.history[0].timestamp.getTime()))}
                {activeTab === 'action_required' && renderList(actionRequiredRequests.sort((a,b) => a.history[0].timestamp.getTime() - b.history[0].timestamp.getTime()))}
            </div>
        </div>
    );
};

const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" {...props} fill="none" viewBox="0 0 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
  </svg>
);

export default Approvals;
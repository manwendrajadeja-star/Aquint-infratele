
import React, { useState, useCallback, useMemo, useEffect } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import Dashboard from './Dashboard';
import Tasks from './Tasks';
import Messages from './Messages';
import Admin from './Admin';
import AIAssistant from './AIAssistant';
import CreateTaskModal from './CreateTaskModal';
import TaskDetailModal from './TaskDetailModal';
import Attendance from './Attendance';
import ClockInModal from './ClockInModal';
import LeaveRequestModal from './LeaveRequestModal';
import EmployeeDashboard from './EmployeeDashboard';
import Settings from './Settings';
import Approvals from './Approvals';
import ApprovalRequestModal from './PaymentRequestModal';
import AnnouncementModal from './AnnouncementModal';
import CreateAnnouncementModal from './CreateAnnouncementModal';
import Projects from './Projects';
import CreateProjectModal from './CreateProjectModal';
import ProjectDetail from './ProjectDetail';
import IssueDetailModal from './IssueDetailModal';
import Reports from './Reports';
import HRManagement from './HRManagement';
import Documents from './Documents';
import Calendar from './Calendar';
import CreateEventModal from './CreateEventModal';
import EventDetailModal from './EventDetailModal';
import DigitalSignature from './DigitalSignature';
import NewSignatureRequestModal from './NewSignatureRequestModal';
import SignDocumentModal from './SignDocumentModal';
import Profile from './Profile';
import Forms from './Forms';
import CreateDPRModal from './CreateDPRModal';
import { User, Task, TaskStatus, AttendanceRecord, LeaveRequest, GeoLocation, LeaveRequestStatus, LeaveType, ApprovalRequest, ApprovalStatus, ApprovalAction, Attachment, ApprovalWorkflow, ApprovalHistoryEntry, Announcement, AnnouncementAcknowledgement, Project, ProjectType, FormConfiguration, FormName, OnboardingProcess, OffboardingProcess, Company, UserFolder, UserFile, CalendarEvent, Notification, SignatureRequest, Signee, SigneeStatus, SignatureRequestOverallStatus, SignatureAction, SignatureType, CustomForm, DPR, DPRStatus, ProjectMilestone, ProjectTask, ProjectSubTask, Role } from '../types';
import { Theme } from '../App';

interface AppLayoutProps {
  currentUser: User;
  onLogout: () => void;
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
  allUsers: User[];
  setAllUsers: React.Dispatch<React.SetStateAction<User[]>>;
  companies: Company[];
  allData: Record<string, any>;
  setAllData: React.Dispatch<React.SetStateAction<any>>;
}

interface DashboardSettings {
  showAttendance: boolean;
  showTasks: boolean;
  showLeave: boolean;
}

const AppLayout: React.FC<AppLayoutProps> = ({ currentUser, onLogout, theme, setTheme, allUsers, setAllUsers, companies, allData, setAllData }) => {
  const [currentCompanyId, setCurrentCompanyId] = useState<string>(currentUser.companyIds[0]);

  const [activeView, setActiveView] = useState('dashboard');
  const [dashboardSettings, setDashboardSettings] = useState<DashboardSettings>(() => {
    const saved = localStorage.getItem('dashboardSettings');
    return saved ? JSON.parse(saved) : {
      showAttendance: true,
      showTasks: true,
      showLeave: true,
    };
  });
  
  // When switching company or user's companies change, ensure a valid company is selected
  useEffect(() => {
    if (!currentUser.companyIds.includes(currentCompanyId)) {
      setCurrentCompanyId(currentUser.companyIds[0]);
    }
  }, [currentUser.companyIds, currentCompanyId]);


  // --- Data derivation and state management ---
  const currentCompanyData = useMemo(() => {
    return allData[currentCompanyId] || {
        tasks: [], attendanceRecords: [], leaveRequests: [], attendanceCorrectionRequests: [],
        approvalWorkflows: [], approvalRequests: [], announcements: [], projects: [],
        biddingStages: [], formConfigurations: { task: [], user: [], projectActive: [], projectBid: [], approvalRequest: [], checklistItem: [], dpr: [] },
        onboardingProcesses: [], offboardingProcesses: [], 
        leavePolicy: {[LeaveType.ANNUAL]:0, [LeaveType.SICK]:0, [LeaveType.UNPAID]:0}, 
        shifts: [], officeLocations: [], personalDocuments: {}, calendarEvents: [], notifications: [],
        signatureRequests: [], customForms: [], dprs: [],
    };
  }, [allData, currentCompanyId]);
  
  const userCompanies = useMemo(() => companies.filter(c => currentUser.companyIds.includes(c.id)), [currentUser.companyIds, companies]);
  const currentCompany = useMemo(() => userCompanies.find(c => c.id === currentCompanyId)!, [userCompanies, currentCompanyId]);
  
  const userDocuments = useMemo(() => {
      return currentCompanyData.personalDocuments?.[currentUser.id] || { files: [], folders: [] };
  }, [currentCompanyData.personalDocuments, currentUser.id]);
  
  const userNotifications = useMemo(() => 
    (currentCompanyData.notifications || [])
      .filter(n => n.userId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
  [currentCompanyData.notifications, currentUser.id]);


  const handleDataUpdate = (dataType: keyof (typeof allData)[string], data: any) => {
    setAllData(prevData => ({
        ...prevData,
        [currentCompanyId]: {
            ...prevData[currentCompanyId],
            [dataType]: data,
        }
    }));
  };
  
  // --- Modal states ---
  const [isAIAssistantOpen, setAIAssistantOpen] = useState(false);
  const [isCreateTaskModalOpen, setCreateTaskModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isClockInModalOpen, setClockInModalOpen] = useState(false);
  const [clockInType, setClockInType] = useState<'in' | 'out'>('in');
  const [isLeaveModalOpen, setLeaveModalOpen] = useState(false);
  const [isApprovalRequestModalOpen, setApprovalRequestModalOpen] = useState(false);
  const [isCreateAnnouncementModalOpen, setCreateAnnouncementModalOpen] = useState(false);
  const [isCreateProjectModalOpen, setCreateProjectModalOpen] = useState(false);
  const [projectTypeToCreate, setProjectTypeToCreate] = useState<ProjectType>(ProjectType.ACTIVE);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [isCreateEventModalOpen, setCreateEventModalOpen] = useState(false);
  const [selectedDateForEvent, setSelectedDateForEvent] = useState<Date | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isSignRequestModalOpen, setSignRequestModalOpen] = useState(false);
  const [signRequestToSign, setSignRequestToSign] = useState<SignatureRequest | null>(null);
  const [isDPRModalOpen, setIsDPRModalOpen] = useState(false);


  const handleSettingsChange = (newSettings: DashboardSettings) => {
    setDashboardSettings(newSettings);
    localStorage.setItem('dashboardSettings', JSON.stringify(newSettings));
  }
  
  const handleOpenCreateProjectModal = (projectType: ProjectType) => {
    setProjectTypeToCreate(projectType);
    setCreateProjectModalOpen(true);
  };
  
  const lastRecord = currentCompanyData.attendanceRecords
      .filter(r => r.userId === currentUser.id)
      .sort((a, b) => b.clockInTime.getTime() - a.clockInTime.getTime())[0];
  const isClockedIn = lastRecord ? !lastRecord.clockOutTime : false;

  const unreadAnnouncement = useMemo(() => {
    if (currentUser.role === Role.COMPANY_ADMIN) return null;
    return currentCompanyData.announcements
      .filter(anno => {
        const isTargeted = anno.target === 'all' || (anno.target === 'specific' && anno.targetUserIds?.includes(currentUser.id));
        const hasAcknowledged = anno.acknowledgements.some(ack => ack.userId === currentUser.id);
        return isTargeted && !hasAcknowledged;
      })
      .sort((a,b) => a.createdAt.getTime() - b.createdAt.getTime())[0];
  }, [currentCompanyData.announcements, currentUser]);

  // --- Notification Handlers ---
  const handleMarkNotificationAsRead = (notificationId: string) => {
    const newNotifications = currentCompanyData.notifications.map(n => 
        n.id === notificationId ? { ...n, isRead: true } : n
    );
    handleDataUpdate('notifications', newNotifications);
  };

  const handleMarkAllAsRead = () => {
    const newNotifications = currentCompanyData.notifications.map(n => 
        n.userId === currentUser.id ? { ...n, isRead: true } : n
    );
    handleDataUpdate('notifications', newNotifications);
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
        handleMarkNotificationAsRead(notification.id);
    }

    const { view, itemId } = notification.link;
    setActiveView(view);

    if (view.startsWith('tasks')) {
        const task = currentCompanyData.tasks.find(t => t.id === itemId);
        if (task) setSelectedTask(task);
    } else if (view.startsWith('projects')) {
        const project = currentCompanyData.projects.find(p => p.id === itemId);
        if (project) setSelectedProject(project);
    } else if (view === 'calendar') {
        const event = [...currentCompanyData.calendarEvents, ...currentCompanyData.tasks.map(t => ({...t, type: 'task-due-date'}))].find(e => e.id === itemId || `task-${e.id}` === itemId);
        // FIX: Use a type guard to correctly identify and handle task-derived events.
        // The 'event' object could be a real CalendarEvent or a Task object augmented with a 'type'.
        // Checking for a property unique to Task (like 'dueDate') safely distinguishes them.
        if (event) {
            if (event.type === 'task-due-date' && 'dueDate' in event) {
                const taskEvent = event as (Task & { type: 'task-due-date' });
                const calEvent: CalendarEvent = {
                    id: `task-${taskEvent.id}`, 
                    companyId: taskEvent.companyId, 
                    title: `Due: ${taskEvent.title}`, 
                    start: taskEvent.dueDate, 
                    end: taskEvent.dueDate, 
                    type: 'task-due-date', 
                    creator: taskEvent.creator, 
                    participants: [taskEvent.assignee], 
                    allDay: true
                };
                setSelectedEvent(calEvent);
            } else {
                // This is a regular CalendarEvent.
                setSelectedEvent(event as CalendarEvent);
            }
        }
    }
    // Other views like 'approvals' or 'admin' don't need an item selected, just navigating to the view is enough.
  };

  // --- Data Update Handlers ---
  const handleTaskStatusChange = useCallback((taskId: string, newStatus: TaskStatus) => {
    const task = currentCompanyData.tasks.find(t => t.id === taskId);
    if (!task) return;
    
    let updatedTask = { ...task, status: newStatus };
    if (newStatus === TaskStatus.COMPLETED) {
      updatedTask.assigneeApproved = true;
      updatedTask.creatorApproved = true;
    }

    const newTasks = currentCompanyData.tasks.map(t => t.id === taskId ? updatedTask : t);
    handleDataUpdate('tasks', newTasks);
  }, [currentCompanyData.tasks, currentCompanyId]);

  const handleUpdateTask = (updatedTask: Task) => {
    let finalTask = { ...updatedTask };
    if (finalTask.assigneeApproved && finalTask.creatorApproved && finalTask.status !== TaskStatus.COMPLETED) {
        finalTask.status = TaskStatus.COMPLETED;
    }
    const newTasks = currentCompanyData.tasks.map(t => (t.id === finalTask.id ? finalTask : t));
    handleDataUpdate('tasks', newTasks);
    if (selectedTask && selectedTask.id === finalTask.id) {
        setSelectedTask(finalTask);
    }
  };

  const handleAddTask = (taskData: Omit<Task, 'id' | 'status' | 'comments' | 'assigneeApproved' | 'creatorApproved' | 'creator' | 'companyId'>) => {
    const newTask: Task = {
      id: `task-${Date.now()}`,
      companyId: currentCompanyId,
      status: TaskStatus.UPCOMING,
      comments: [],
      creator: currentUser,
      assigneeApproved: false,
      creatorApproved: false,
      ...taskData,
    };
    handleDataUpdate('tasks', [newTask, ...currentCompanyData.tasks]);
  };
  
  const handleClockAction = (type: 'in' | 'out', selfie: string, location: GeoLocation) => {
      const now = new Date();
      if (type === 'in') {
          const newRecord: AttendanceRecord = {
              id: `att-${Date.now()}`,
              companyId: currentCompanyId,
              userId: currentUser.id,
              clockInTime: now,
              clockInSelfie: selfie,
              clockInLocation: location,
          };
          handleDataUpdate('attendanceRecords', [...currentCompanyData.attendanceRecords, newRecord]);
      } else {
          const lastRecord = currentCompanyData.attendanceRecords
              .filter(r => r.userId === currentUser.id && !r.clockOutTime)
              .sort((a, b) => b.clockInTime.getTime() - a.clockInTime.getTime())[0];

          if (lastRecord) {
              const durationMs = now.getTime() - lastRecord.clockInTime.getTime();
              const hours = Math.floor(durationMs / (1000 * 60 * 60));
              const minutes = Math.floor((durationMs % (1000 * 60 * 60)) / (1000 * 60));
              const updatedRecord = { ...lastRecord, clockOutTime: now, clockOutSelfie: selfie, clockOutLocation: location, duration: `${hours}h ${minutes}m` };
              handleDataUpdate('attendanceRecords', currentCompanyData.attendanceRecords.map(r => r.id === lastRecord.id ? updatedRecord : r));
          }
      }
      setClockInModalOpen(false);
  };
  
  const handleAddLeaveRequest = (data: { leaveType: LeaveType; startDate: Date; endDate: Date; reason: string }) => {
    const newRequest: LeaveRequest = {
      id: `leave-${Date.now()}`,
      companyId: currentCompanyId,
      user: currentUser,
      status: LeaveRequestStatus.PENDING,
      ...data,
    };
    handleDataUpdate('leaveRequests', [newRequest, ...currentCompanyData.leaveRequests]);
    setLeaveModalOpen(false);
  };
  
  const handleUpdateLeaveRequest = (requestId: string, status: LeaveRequestStatus) => {
      const newLeaveRequests = currentCompanyData.leaveRequests.map(req => req.id === requestId ? {...req, status} : req);
      handleDataUpdate('leaveRequests', newLeaveRequests);
  };
  
  const handleSaveApprovalRequest = (workflowId: string, details: { amount?: number; reason: string; vendor?: string; attachments?: Attachment[], customFields?: { [key: string]: any } }) => {
    const newRequest: ApprovalRequest = {
        id: `approval-${Date.now()}`,
        companyId: currentCompanyId,
        workflowId,
        requester: currentUser,
        details,
        status: ApprovalStatus.PENDING_APPROVAL,
        currentStepIndex: 0,
        history: [{ actor: currentUser, action: ApprovalAction.SUBMIT, timestamp: new Date() }]
    };
    handleDataUpdate('approvalRequests', [newRequest, ...currentCompanyData.approvalRequests]);
    setApprovalRequestModalOpen(false);
  };

  const handleUpdateApprovalRequest = (requestId: string, newStatus: ApprovalStatus, updatedRequest: { currentStepIndex?: number; comment?: string }) => {
    const newApprovalRequests = currentCompanyData.approvalRequests.map(req => {
        if (req.id === requestId) {
            const newHistoryEntry: ApprovalHistoryEntry = {
                actor: currentUser,
                action: newStatus === ApprovalStatus.REJECTED ? ApprovalAction.REJECT : ApprovalAction.APPROVE,
                timestamp: new Date(),
                comment: updatedRequest.comment
            };
            return { ...req, status: newStatus, currentStepIndex: updatedRequest.currentStepIndex ?? req.currentStepIndex, history: [...req.history, newHistoryEntry] };
        }
        return req;
    });
    handleDataUpdate('approvalRequests', newApprovalRequests);
  };

  const handleAcknowledgeAnnouncement = (announcementId: string, status: 'accepted' | 'denied') => {
    const newAnnouncements = currentCompanyData.announcements.map(anno => {
        if (anno.id === announcementId) {
            const newAck: AnnouncementAcknowledgement = { userId: currentUser.id, status, timestamp: new Date() };
            return { ...anno, acknowledgements: [...anno.acknowledgements, newAck] };
        }
        return anno;
    });
    handleDataUpdate('announcements', newAnnouncements);
  };

  const handleCreateAnnouncement = (data: Omit<Announcement, 'id' | 'author' | 'createdAt' | 'acknowledgements' | 'companyId'>) => {
    const newAnnouncement: Announcement = {
        id: `anno-${Date.now()}`,
        companyId: currentCompanyId,
        author: currentUser,
        createdAt: new Date(),
        acknowledgements: [],
        ...data
    };
    handleDataUpdate('announcements', [newAnnouncement, ...currentCompanyData.announcements]);
    setCreateAnnouncementModalOpen(false);
  };

  const handleSaveProject = (projectData: Omit<Project, 'id' | 'companyId'>) => {
    const newProject: Project = {
        id: `proj-${Date.now()}`,
        companyId: currentCompanyId,
        ...projectData,
    };
    handleDataUpdate('projects', [newProject, ...currentCompanyData.projects]);
    setCreateProjectModalOpen(false);
  };
  
  const handleUpdateProject = (updatedProject: Project) => {
      const newProjects = currentCompanyData.projects.map(p => p.id === updatedProject.id ? updatedProject : p);
      handleDataUpdate('projects', newProjects);
      if (selectedProject?.id === updatedProject.id) {
          setSelectedProject(updatedProject);
      }
  };

  const handleProjectBiddingStageChange = (projectId: string, newStage: string) => {
    const newProjects = currentCompanyData.projects.map(p => p.id === projectId ? { ...p, biddingStage: newStage } : p );
    handleDataUpdate('projects', newProjects);
  };

  const handleUpdateOnboardingProcess = useCallback((updatedProcess: OnboardingProcess) => {
      const newProcesses = currentCompanyData.onboardingProcesses.map(p => p.id === updatedProcess.id ? updatedProcess : p);
      handleDataUpdate('onboardingProcesses', newProcesses);
  }, [currentCompanyData.onboardingProcesses, currentCompanyId]);

  const handleUpdateOffboardingProcess = useCallback((updatedProcess: OffboardingProcess) => {
      const newProcesses = currentCompanyData.offboardingProcesses.map(p => p.id === updatedProcess.id ? updatedProcess : p);
      handleDataUpdate('offboardingProcesses', newProcesses);
  }, [currentCompanyData.offboardingProcesses, currentCompanyId]);
  
  const handleSetActiveView = (view: string) => {
    setActiveView(view);
    setSelectedProject(null);
    setSidebarOpen(false);
  };

  const handleAddCompany = (companyName: string) => {
      // This logic is now in MasterConsole
  };

  const handleSaveUser = (userToSave: User) => {
      setAllUsers(prevUsers => {
          const userExists = prevUsers.some(u => u.id === userToSave.id);
          if (userExists) {
              return prevUsers.map(u => u.id === userToSave.id ? userToSave : u);
          } else {
              const newUser = { ...userToSave, id: `user-${Date.now()}` };
              return [newUser, ...prevUsers];
          }
      });
  };

  const handleCreateFolder = useCallback((folderName: string, parentId: string | null) => {
    const newFolder: UserFolder = {
      id: `folder-${Date.now()}`,
      name: folderName,
      parentId: parentId,
    };
    
    const currentUserDocs = { ...userDocuments };
    currentUserDocs.folders = [...currentUserDocs.folders, newFolder];
    
    const newPersonalDocuments = { ...currentCompanyData.personalDocuments, [currentUser.id]: currentUserDocs };
    handleDataUpdate('personalDocuments', newPersonalDocuments);
  }, [userDocuments, currentUser.id, currentCompanyData.personalDocuments]);

  const handleUploadFile = useCallback((file: File, folderId: string | null) => {
    const newFile: UserFile = {
        id: `file-${Date.now()}`,
        name: file.name,
        type: file.type || 'file',
        size: `${(file.size / 1024).toFixed(1)} KB`,
        url: '#', // Mock URL
        folderId: folderId,
    };
    const currentUserDocs = { ...userDocuments };
    currentUserDocs.files = [...currentUserDocs.files, newFile];

    const newPersonalDocuments = { ...currentCompanyData.personalDocuments, [currentUser.id]: currentUserDocs };
    handleDataUpdate('personalDocuments', newPersonalDocuments);
  }, [userDocuments, currentUser.id, currentCompanyData.personalDocuments]);
  
  const handleOpenCreateEventModal = (date: Date | null) => {
    setSelectedDateForEvent(date);
    setCreateEventModalOpen(true);
  };

  const handleSaveCalendarEvent = useCallback((eventData: Omit<CalendarEvent, 'id' | 'companyId' | 'creator'>) => {
    const newEvent: CalendarEvent = {
        id: `event-${Date.now()}`,
        companyId: currentCompanyId,
        creator: currentUser,
        ...eventData,
    };
    handleDataUpdate('calendarEvents', [...currentCompanyData.calendarEvents, newEvent]);
    setCreateEventModalOpen(false);
    
    if (newEvent.participants.length > 0) {
        alert(`Event "${newEvent.title}" created! Notifications sent to: ${newEvent.participants.map(p => p.name).join(', ')}`);
    } else {
        alert(`Event "${newEvent.title}" created!`);
    }

  }, [currentCompanyId, currentUser, currentCompanyData.calendarEvents]);
  
  const handleCreateSignatureRequest = (document: UserFile, signeeIds: string[], message: string) => {
    const signees: Signee[] = signeeIds.map((id, index) => ({
        user: allUsers.find(u => u.id === id)!,
        status: SigneeStatus.PENDING_SIGNATURE,
        order: index + 1,
    }));

    const newRequest: SignatureRequest = {
        id: `sig-${Date.now()}`,
        companyId: currentCompanyId,
        document,
        requester: currentUser,
        signees,
        status: SignatureRequestOverallStatus.IN_PROGRESS,
        createdAt: new Date(),
        message,
        history: [{
            actor: currentUser,
            action: SignatureAction.CREATED,
            timestamp: new Date(),
        }]
    };
    handleDataUpdate('signatureRequests', [newRequest, ...currentCompanyData.signatureRequests]);
    setSignRequestModalOpen(false);
  };

  const handleSignDocument = (req: SignatureRequest, signatureData: string, signatureType: SignatureType, location: GeoLocation) => {
    const newSignatureRequests = currentCompanyData.signatureRequests.map(r => {
        if (r.id === req.id) {
            const updatedSignees = r.signees.map(s => {
                if (s.user.id === currentUser.id) {
                    return {
                        ...s,
                        status: SigneeStatus.SIGNED,
                        signedAt: new Date(),
                        signatureData,
                        signatureType,
                        location
                    };
                }
                return s;
            });

            const allSigned = updatedSignees.every(s => s.status === SigneeStatus.SIGNED);

            return {
                ...r,
                signees: updatedSignees,
                status: allSigned ? SignatureRequestOverallStatus.COMPLETED : r.status,
                history: [...r.history, {
                    actor: currentUser,
                    action: SignatureAction.SIGNED,
                    timestamp: new Date(),
                    location
                }]
            };
        }
        return r;
    });
    handleDataUpdate('signatureRequests', newSignatureRequests);
    setSignRequestToSign(null);
  };
  
  const handleUpdateSignatureRequest = (updatedRequest: SignatureRequest) => {
    const newSignatureRequests = currentCompanyData.signatureRequests.map(r => r.id === updatedRequest.id ? updatedRequest : r);
    handleDataUpdate('signatureRequests', newSignatureRequests);
  };

  const handleUpdateCustomForms = (forms: CustomForm[]) => {
    handleDataUpdate('customForms', forms);
  };

  const handleSaveDPR = (dprData: Omit<DPR, 'id' | 'companyId' | 'submittedBy' | 'status'>) => {
    const newDPR: DPR = {
      id: `dpr-${Date.now()}`,
      companyId: currentCompanyId,
      submittedBy: currentUser,
      status: DPRStatus.PENDING,
      ...dprData
    };
    handleDataUpdate('dprs', [newDPR, ...currentCompanyData.dprs]);
    setIsDPRModalOpen(false);
  };

  const handleUpdateDPRStatus = (dprId: string, status: DPRStatus, comment?: string) => {
      const dpr = currentCompanyData.dprs.find(d => d.id === dprId);
      if (!dpr) return;

      const updatedDPRs = currentCompanyData.dprs.map(d => 
          d.id === dprId ? { ...d, status, approverComment: comment } : d
      );
      handleDataUpdate('dprs', updatedDPRs);

      if (status === DPRStatus.APPROVED) {
          const projectToUpdate = currentCompanyData.projects.find(p => p.id === dpr.projectId);
          if (projectToUpdate) {
              let taskUpdated = false;
              const updatedMilestones = projectToUpdate.milestones.map(m => {
                  if (m.id === dpr.milestoneId) {
                      const updatedTasks = m.tasks.map(t => {
                          if (t.id === dpr.taskId) {
                              t.completedQuantity = (t.completedQuantity || 0) + dpr.completedToday;
                              taskUpdated = true;
                              return t;
                          }
                          const updatedSubTasks = t.subTasks.map(st => {
                              if (st.id === dpr.taskId) {
                                  st.completedQuantity = (st.completedQuantity || 0) + dpr.completedToday;
                                  taskUpdated = true;
                                  return st;
                              }
                              return st;
                          });
                          return { ...t, subTasks: updatedSubTasks };
                      });
                      return { ...m, tasks: updatedTasks };
                  }
                  return m;
              });

              if (taskUpdated) {
                  const updatedProject = { ...projectToUpdate, milestones: updatedMilestones };
                  handleUpdateProject(updatedProject);
              }
          }
      }
  };

  const renderView = () => {
    const props = {
        currentUser,
        allUsers: allUsers,
    };

    if (activeView.startsWith('projects') && selectedProject) {
      return <ProjectDetail project={selectedProject} onBack={() => setSelectedProject(null)} onUpdateProject={handleUpdateProject} onOpenDPRModal={() => setIsDPRModalOpen(true)} dprs={currentCompanyData.dprs.filter(d => d.projectId === selectedProject.id)} {...props} />;
    }

    switch (activeView) {
      case 'dashboard':
        if (currentUser.role === Role.COMPANY_ADMIN) {
          return <Dashboard user={currentUser} tasks={currentCompanyData.tasks} />;
        }
        return <EmployeeDashboard user={currentUser} tasks={currentCompanyData.tasks.filter(t => t.assignee.id === currentUser.id)} attendanceRecords={currentCompanyData.attendanceRecords.filter(r => r.userId === currentUser.id)} leaveRequests={currentCompanyData.leaveRequests.filter(r => r.user.id === currentUser.id)} onClockIn={() => { setClockInType('in'); setClockInModalOpen(true); }} onClockOut={() => { setClockInType('out'); setClockInModalOpen(true); }} onApplyLeave={() => setLeaveModalOpen(true)} onSelectTask={setSelectedTask} isClockedIn={isClockedIn} settings={dashboardSettings} leavePolicy={currentCompanyData.leavePolicy} />;
      case 'profile':
        return <Profile 
            currentUser={currentUser} 
            onSaveUser={handleSaveUser} 
            customFieldsConfig={currentCompanyData.formConfigurations.user}
        />;
      case 'tasks':
      case 'tasks-created':
      case 'tasks-assigned':
        let filteredTasks = currentCompanyData.tasks;
        let boardTitle = 'All Tasks';
        if (activeView === 'tasks-created') {
            filteredTasks = currentCompanyData.tasks.filter(t => t.creator.id === currentUser.id);
            boardTitle = 'Tasks Created By Me';
        } else if (activeView === 'tasks-assigned') {
            filteredTasks = currentCompanyData.tasks.filter(t => t.assignee.id === currentUser.id);
            boardTitle = 'Tasks Assigned To Me';
        }
        return <Tasks tasks={filteredTasks} title={boardTitle} onTaskStatusChange={handleTaskStatusChange} onOpenCreateTaskModal={() => setCreateTaskModalOpen(true)} onSelectTask={setSelectedTask} />;
      case 'attendance':
        return <Attendance currentUser={currentUser} attendanceRecords={currentCompanyData.attendanceRecords.filter(r => r.userId === currentUser.id)} leaveRequests={currentCompanyData.leaveRequests.filter(r => r.user.id === currentUser.id)} onClockIn={() => { setClockInType('in'); setClockInModalOpen(true); }} onClockOut={() => { setClockInType('out'); setClockInModalOpen(true); }} onApplyLeave={() => setLeaveModalOpen(true)} />;
      case 'approvals':
        return <Approvals approvalRequests={currentCompanyData.approvalRequests} workflows={currentCompanyData.approvalWorkflows} onOpenNewRequestModal={() => setApprovalRequestModalOpen(true)} onUpdateRequest={handleUpdateApprovalRequest} dprs={currentCompanyData.dprs} onUpdateDPR={handleUpdateDPRStatus} projects={currentCompanyData.projects} {...props} />;
      case 'projects-active':
      case 'projects-bidding':
        const filter = activeView === 'projects-bidding' ? ProjectType.BID : ProjectType.ACTIVE;
        return <Projects projects={currentCompanyData.projects} onOpenCreateModal={handleOpenCreateProjectModal} onSelectProject={setSelectedProject} activeFilter={filter} biddingStages={currentCompanyData.biddingStages} onUpdateProjectStage={handleProjectBiddingStageChange} {...props} />;
      case 'forms':
        return <Forms 
            currentUser={currentUser} 
            customForms={currentCompanyData.customForms} 
            onUpdateForms={handleUpdateCustomForms} 
            companyId={currentCompanyId}
        />;
      case 'hr-management':
        return <HRManagement onboardingProcesses={currentCompanyData.onboardingProcesses} offboardingProcesses={currentCompanyData.offboardingProcesses} onUpdateOnboardingProcess={handleUpdateOnboardingProcess} onUpdateOffboardingProcess={handleUpdateOffboardingProcess} formConfigurations={currentCompanyData.formConfigurations} {...props} />;
      case 'calendar':
        return <Calendar
                    currentUser={currentUser}
                    allUsers={allUsers}
                    tasks={currentCompanyData.tasks}
                    calendarEvents={currentCompanyData.calendarEvents}
                    onOpenCreateEventModal={handleOpenCreateEventModal}
                    onSelectEvent={setSelectedEvent}
                />;
      case 'documents':
        return <Documents 
            currentUser={currentUser}
            userFiles={userDocuments.files}
            userFolders={userDocuments.folders}
            onCreateFolder={handleCreateFolder}
            onUploadFile={handleUploadFile}
        />;
      case 'digital-signature':
        return <DigitalSignature 
                  currentUser={currentUser} 
                  allUsers={allUsers}
                  requests={currentCompanyData.signatureRequests}
                  onOpenNewRequest={() => setSignRequestModalOpen(true)}
                  onSignRequest={setSignRequestToSign}
                  onUpdateRequest={handleUpdateSignatureRequest}
                />;
      case 'messages':
        return <Messages 
            currentUser={currentUser} 
            users={allUsers} 
            announcements={currentCompanyData.announcements} 
            onOpenCreateTaskModal={() => setCreateTaskModalOpen(true)} 
            onOpenCreateAnnouncementModal={() => setCreateAnnouncementModalOpen(true)}
            personalFiles={userDocuments.files}
            personalFolders={userDocuments.folders}
         />;
      case 'admin':
        return <Admin users={allUsers} onSaveUser={handleSaveUser} leaveRequests={currentCompanyData.leaveRequests} onUpdateLeaveRequest={handleUpdateLeaveRequest} biddingStages={currentCompanyData.biddingStages} onSetBiddingStages={(stages) => handleDataUpdate('biddingStages', stages)} formConfigurations={currentCompanyData.formConfigurations} onSetFormConfigurations={(configs) => handleDataUpdate('formConfigurations', configs)} companies={companies} onAddCompany={handleAddCompany} />;
      case 'reports':
        return <Reports tasks={currentCompanyData.tasks} projects={currentCompanyData.projects} users={allUsers} attendanceRecords={currentCompanyData.attendanceRecords} leaveRequests={currentCompanyData.leaveRequests} approvalRequests={currentCompanyData.approvalRequests} />;
      case 'settings':
        return <Settings settings={dashboardSettings} onSettingsChange={handleSettingsChange} theme={theme} onThemeChange={setTheme} />;
      default:
        return <Dashboard user={currentUser} tasks={currentCompanyData.tasks} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-800 font-sans">
      <Sidebar user={currentUser} activeView={activeView} setActiveView={handleSetActiveView} isOpen={isSidebarOpen} setIsOpen={setSidebarOpen} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          user={currentUser} 
          onLogout={onLogout} 
          onToggleSidebar={() => setSidebarOpen(!isSidebarOpen)} 
          userCompanies={userCompanies} 
          currentCompany={currentCompany} 
          onSwitchCompany={setCurrentCompanyId} 
          notifications={userNotifications}
          onNotificationClick={handleNotificationClick}
          onMarkAllAsRead={handleMarkAllAsRead}
        />
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 dark:bg-gray-900 p-4 sm:p-6">
          {renderView()}
        </main>
      </div>

       {/* Modals */}
       {unreadAnnouncement && <AnnouncementModal announcement={unreadAnnouncement} onAcknowledge={(status) => handleAcknowledgeAnnouncement(unreadAnnouncement.id, status)} />}
       <CreateTaskModal isOpen={isCreateTaskModalOpen} onClose={() => setCreateTaskModalOpen(false)} onSave={handleAddTask} users={allUsers.filter(u => u.role === Role.MEMBER)} currentUser={currentUser} customFieldsConfig={currentCompanyData.formConfigurations.task} />
       <TaskDetailModal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} task={selectedTask} onUpdateTask={handleUpdateTask} currentUser={currentUser} />
       <ClockInModal isOpen={isClockInModalOpen} onClose={() => setClockInModalOpen(false)} onConfirm={handleClockAction} type={clockInType} />
       <LeaveRequestModal isOpen={isLeaveModalOpen} onClose={() => setLeaveModalOpen(false)} onSave={handleAddLeaveRequest} />
       <ApprovalRequestModal isOpen={isApprovalRequestModalOpen} onClose={() => setApprovalRequestModalOpen(false)} onSave={handleSaveApprovalRequest} workflows={currentCompanyData.approvalWorkflows} customFieldsConfig={currentCompanyData.formConfigurations.approvalRequest} />
       <CreateProjectModal isOpen={isCreateProjectModalOpen} onClose={() => setCreateProjectModalOpen(false)} onSave={handleSaveProject} users={allUsers} currentUser={currentUser} biddingStages={currentCompanyData.biddingStages} customFieldsConfig={{ active: currentCompanyData.formConfigurations.projectActive, bid: currentCompanyData.formConfigurations.projectBid }} initialProjectType={projectTypeToCreate} />
       <CreateAnnouncementModal isOpen={isCreateAnnouncementModalOpen} onClose={() => setCreateAnnouncementModalOpen(false)} onSave={handleCreateAnnouncement} allUsers={allUsers} />
       <CreateEventModal
          isOpen={isCreateEventModalOpen}
          onClose={() => setCreateEventModalOpen(false)}
          onSave={handleSaveCalendarEvent}
          selectedDate={selectedDateForEvent}
          currentUser={currentUser}
          allUsers={allUsers}
          userFiles={userDocuments.files}
          userFolders={userDocuments.folders}
       />
       <EventDetailModal isOpen={!!selectedEvent} onClose={() => setSelectedEvent(null)} event={selectedEvent} />
       <NewSignatureRequestModal
          isOpen={isSignRequestModalOpen}
          onClose={() => setSignRequestModalOpen(false)}
          onSave={handleCreateSignatureRequest}
          currentUser={currentUser}
          allUsers={allUsers}
       />
       <SignDocumentModal
          isOpen={!!signRequestToSign}
          onClose={() => setSignRequestToSign(null)}
          request={signRequestToSign}
          onSign={handleSignDocument}
       />
       <CreateDPRModal 
            isOpen={isDPRModalOpen}
            onClose={() => setIsDPRModalOpen(false)}
            project={selectedProject}
            currentUser={currentUser}
            onSave={handleSaveDPR}
       />
       <AIAssistant isOpen={isAIAssistantOpen} onClose={() => setAIAssistantOpen(false)} />
       
       <button onClick={() => setAIAssistantOpen(true)} className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 bg-sky-500 text-white p-4 rounded-full shadow-lg hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-transform transform hover:scale-110 active:scale-100 z-30" aria-label="Open AI Assistant">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
       </button>
    </div>
  );
};

export default AppLayout;
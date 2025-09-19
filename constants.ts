import { Company, User, Task, Priority, Frequency, TaskStatus, Comment, Attachment, AttendanceRecord, LeaveRequest, LeaveType, LeaveRequestStatus, LeavePolicy, Shift, OfficeLocation, AttendanceCorrectionRequest, CorrectionRequestStatus, ApprovalRequest, ApprovalStatus, ApprovalAction, ApprovalWorkflow, ApprovalWorkflowStep, ApproverType, Announcement, Project, ProjectStatus, ProjectType, ProjectMilestone, FormName, FormConfiguration, FormFieldType, IssueStatus, ProcessStatus, OnboardingProcess, OffboardingProcess, ChecklistTemplate, UserFile, UserFolder, CalendarEvent, Notification, SignatureRequest, SigneeStatus, SignatureRequestOverallStatus, SignatureAction, CustomForm, CustomFormFieldType, DPR, DPRStatus, Role } from './types';

export const COMPANIES: Company[] = [
  { id: 'company-1', name: 'Aquint Infratel', status: 'active', plan: 'pro', createdAt: new Date(Date.now() - 86400000 * 30) },
  { id: 'company-2', name: 'Nexus Innovations', status: 'active', plan: 'basic', createdAt: new Date(Date.now() - 86400000 * 15) },
];

export const USERS: User[] = [
  { 
    id: 'master-admin', 
    name: 'Master Admin', 
    avatar: 'https://picsum.photos/seed/master/40/40', 
    role: Role.MASTER_ADMIN,
    employeeId: 'M001',
    email: 'master@teamsync.dev',
    phone: '555-0000',
    department: 'Platform',
    password: 'password123',
    customFields: {},
    companyIds: []
  },
  { 
    id: 'user-1', 
    name: 'Admin User', 
    avatar: 'https://picsum.photos/seed/admin/40/40', 
    role: Role.COMPANY_ADMIN,
    employeeId: 'A001',
    email: 'admin@teamsync.dev',
    phone: '555-0101',
    department: 'Management',
    password: 'password123',
    customFields: { 'Office Location': 'HQ' },
    shiftId: 'shift-1',
    companyIds: ['company-1', 'company-2']
  },
  { 
    id: 'user-2', 
    name: 'Emily Carter', 
    avatar: 'https://picsum.photos/seed/emily/40/40', 
    role: Role.MEMBER,
    employeeId: 'E002',
    email: 'emily.c@teamsync.dev',
    phone: '555-0102',
    department: 'Marketing',
    password: 'password123',
    customFields: { 'LinkedIn Profile': 'linkedin.com/in/emilycarter' },
    shiftId: 'shift-1',
    managerId: 'user-1',
    companyIds: ['company-1']
  },
  { 
    id: 'user-3', 
    name: 'James Rodriguez', 
    avatar: 'https://picsum.photos/seed/james/40/40', 
    role: Role.MEMBER,
    employeeId: 'E003',
    email: 'james.r@teamsync.dev',
    phone: '555-0103',
    department: 'Engineering',
    password: 'password123',
    customFields: { 'GitHub Username': 'j-rodriguez' },
    shiftId: 'shift-2',
    managerId: 'user-1',
    companyIds: ['company-1']
  },
  { 
    id: 'user-4', 
    name: 'Olivia Chen', 
    avatar: 'https://picsum.photos/seed/olivia/40/40', 
    role: Role.MEMBER,
    employeeId: 'E004',
    email: 'olivia.c@teamsync.dev',
    phone: '555-0104',
    department: 'Design',
    password: 'password123',
    customFields: {},
    shiftId: 'shift-1',
    managerId: 'user-1',
    companyIds: ['company-1']
  },
  { 
    id: 'user-5', 
    name: 'Ben Thompson', 
    avatar: 'https://picsum.photos/seed/ben/40/40', 
    role: Role.MEMBER,
    employeeId: 'E005',
    email: 'ben.t@teamsync.dev',
    phone: '555-0105',
    department: 'Engineering',
    password: 'password123',
    customFields: { 'Specialty': 'DevOps' },
    shiftId: 'shift-3',
    managerId: 'user-1',
    companyIds: ['company-1']
  },
  { 
    id: 'user-6', 
    name: 'Sophia Williams', 
    avatar: 'https://picsum.photos/seed/sophia/40/40', 
    role: Role.MEMBER,
    employeeId: 'N001',
    email: 'sophia.w@teamsync.dev',
    phone: '555-0201',
    department: 'Product',
    password: 'password123',
    customFields: { 'Focus Area': 'Mobile' },
    shiftId: 'shift-1',
    managerId: 'user-1',
    companyIds: ['company-2']
  },
];

const MOCK_COMMENTS: Comment[] = [
    { id: 'comment-1', author: USERS[2], content: 'I\'ll get started on this right away.', createdAt: new Date(Date.now() - 86400000 * 2) },
    { id: 'comment-2', author: USERS[1], content: 'Great, let me know if you need any help. Don\'t forget to check the attached design mockups.', createdAt: new Date(Date.now() - 86400000 * 1) },
    { id: 'comment-3', author: USERS[2], content: 'Quick update: The main structure is complete. I am now working on the responsive views. @Olivia Chen can you review the copy?', createdAt: new Date() }
];

const MOCK_ATTACHMENTS: Attachment[] = [
    { id: 'attach-1', name: 'Design_Mockup_V1.fig', url: '#', type: 'Figma', size: '3.4 MB' },
    { id: 'attach-2', name: 'Project_Brief.pdf', url: '#', type: 'PDF', size: '1.2 MB' }
];

const signatureDoc = { id: 'file-emily-1', name: 'Q1_Marketing_Report.pdf', type: 'application/pdf', size: '2.1 MB', url: '#', folderId: 'f-emily-1' };

export const COMPANY_DATA: Record<string, {
  tasks: Task[];
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  attendanceCorrectionRequests: AttendanceCorrectionRequest[];
  approvalWorkflows: ApprovalWorkflow[];
  approvalRequests: ApprovalRequest[];
  announcements: Announcement[];
  projects: Project[];
  biddingStages: string[];
  formConfigurations: Record<FormName, FormConfiguration>;
  onboardingProcesses: OnboardingProcess[];
  offboardingProcesses: OffboardingProcess[];
  leavePolicy: LeavePolicy;
  shifts: Shift[];
  officeLocations: OfficeLocation[];
  personalDocuments: Record<string, { files: UserFile[]; folders: UserFolder[] }>;
  calendarEvents: CalendarEvent[];
  notifications: Notification[];
  signatureRequests: SignatureRequest[];
  customForms: CustomForm[];
  dprs: DPR[];
}> = {
    'company-1': {
        tasks: [
          {
            id: 'task-1',
            companyId: 'company-1',
            title: 'Develop User Authentication Flow',
            description: 'Implement the complete user sign-up, sign-in, and password reset functionality based on the provided Figma designs.',
            status: TaskStatus.IN_PROGRESS,
            priority: Priority.URGENT,
            assignee: USERS[2],
            creator: USERS[1],
            dueDate: new Date(Date.now() + 86400000 * 2),
            attachments: MOCK_ATTACHMENTS,
            comments: MOCK_COMMENTS,
            frequency: Frequency.NONE,
            assigneeApproved: false,
            creatorApproved: false,
            customFields: { 'Client Request ID': 'CL-5829' },
          },
          {
            id: 'task-2',
            companyId: 'company-1',
            title: 'Design Marketing Landing Page',
            description: 'Create a high-fidelity design for the new marketing campaign landing page. Focus on conversion and brand alignment.',
            status: TaskStatus.UPCOMING,
            priority: Priority.HIGH,
            assignee: USERS[3],
            creator: USERS[1],
            dueDate: new Date(Date.now() + 86400000 * 5),
            attachments: [],
            comments: [],
            frequency: Frequency.NONE,
            assigneeApproved: false,
            creatorApproved: false,
            customFields: {},
          },
          {
            id: 'task-3',
            companyId: 'company-1',
            title: 'Setup CI/CD Pipeline',
            description: 'Configure a continuous integration and deployment pipeline for the main application repository on GitHub Actions.',
            status: TaskStatus.COMPLETED,
            priority: Priority.MEDIUM,
            assignee: USERS[4],
            creator: USERS[1],
            dueDate: new Date(Date.now() - 86400000 * 3),
            attachments: [],
            comments: [],
            frequency: Frequency.NONE,
            assigneeApproved: true,
            creatorApproved: true,
            customFields: {},
          },
          {
            id: 'task-4',
            companyId: 'company-1',
            title: 'Quarterly Performance Review',
            description: 'Prepare and conduct quarterly performance reviews for all direct reports. Final reports due by end of month.',
            status: TaskStatus.IN_REVIEW,
            priority: Priority.HIGH,
            assignee: USERS[1],
            creator: USERS[1],
            dueDate: new Date(Date.now() + 86400000 * 10),
            attachments: [],
            comments: [],
            frequency: Frequency.QUARTERLY,
            assigneeApproved: true,
            creatorApproved: false,
            customFields: {},
          },
        ],
        attendanceRecords: [
            { id: 'att-1', companyId: 'company-1', userId: 'user-2', clockInTime: new Date(new Date().setHours(9, 28, 0, 0)), clockOutTime: new Date(new Date().setHours(18, 35, 0, 0)), duration: '9h 7m' },
            { id: 'att-2', companyId: 'company-1', userId: 'user-3', clockInTime: new Date(new Date().setHours(9, 30, 0, 0)), clockOutTime: new Date(new Date().setHours(18, 30, 0, 0)), duration: '9h 0m' },
        ],
        leaveRequests: [
          { id: 'leave-1', companyId: 'company-1', user: USERS[1], leaveType: LeaveType.ANNUAL, startDate: new Date(Date.now() - 86400000 * 10), endDate: new Date(Date.now() - 86400000 * 8), reason: 'Family vacation.', status: LeaveRequestStatus.APPROVED },
          { id: 'leave-3', companyId: 'company-1', user: USERS[1], leaveType: LeaveType.ANNUAL, startDate: new Date(Date.now() + 86400000 * 12), endDate: new Date(Date.now() + 86400000 * 14), reason: 'Personal trip.', status: LeaveRequestStatus.PENDING },
        ],
        attendanceCorrectionRequests: [
            { id: 'corr-1', companyId: 'company-1', user: USERS[2], date: new Date(Date.now() - 86400000 * 2), requestedClockInTime: '09:35', requestedClockOutTime: '18:40', reason: 'Forgot to clock in this morning.', status: CorrectionRequestStatus.PENDING, },
        ],
        approvalWorkflows: [
            { id: 'wf-payment', name: 'Payment Request', steps: [ { id: 'step-1', stageName: "Manager Approval", approverType: ApproverType.MANAGER, approverId: '' }, { id: 'step-2', stageName: "Accounts Approval", approverType: ApproverType.ROLE, approverId: 'admin' }, ] },
            { id: 'wf-hardware', name: 'Hardware Request', steps: [ { id: 'step-hw-1', stageName: "Manager Approval", approverType: ApproverType.MANAGER, approverId: '' }, { id: 'step-hw-2', stageName: "IT Department", approverType: ApproverType.SPECIFIC_USER, approverId: 'user-5' }, ] }
        ],
        approvalRequests: [
            { id: 'approval-1', companyId: 'company-1', workflowId: 'wf-payment', requester: USERS[2], details: { amount: 5000, reason: 'Reimbursement for client dinner meeting.', vendor: 'The Grand Restaurant', attachments: [{ id: 'attach-bill-1', name: 'Dinner_Receipt.pdf', url: '#', type: 'PDF', size: '0.5 MB' }] }, status: ApprovalStatus.PENDING_APPROVAL, currentStepIndex: 0, history: [ { actor: USERS[2], action: ApprovalAction.SUBMIT, timestamp: new Date(Date.now() - 86400000 * 1) } ] },
            { id: 'approval-2', companyId: 'company-1', workflowId: 'wf-payment', requester: USERS[3], details: { amount: 12500, reason: 'Payment for annual design software subscription.', vendor: 'Creative Suite Inc.' }, status: ApprovalStatus.PENDING_APPROVAL, currentStepIndex: 1, history: [ { actor: USERS[3], action: ApprovalAction.SUBMIT, timestamp: new Date(Date.now() - 86400000 * 2) }, { actor: USERS[1], action: ApprovalAction.APPROVE, timestamp: new Date(Date.now() - 86400000 * 1), comment: 'Manager Approved.' } ] },
        ],
        announcements: [
            { id: 'anno-1', companyId: 'company-1', author: USERS[1], title: 'Mandatory System Update - Downtime Expected', content: 'Please be advised that all company systems will undergo a mandatory update this Friday at 8:00 PM. We anticipate a downtime of approximately 2 hours. Please save all your work and log off before this time.', target: 'all', createdAt: new Date(Date.now() - 86400000 * 2), acknowledgements: [ { userId: 'user-3', status: 'accepted', timestamp: new Date() }, { userId: 'user-5', status: 'accepted', timestamp: new Date() } ] },
        ],
        projects: [
          {
            id: 'proj-1',
            companyId: 'company-1',
            code: 'AIPL-001',
            name: 'Corporate Website Revamp',
            description: 'A complete overhaul of the main corporate website, including a new CMS, responsive design, and integration with the marketing automation platform.',
            clientName: 'Global Tech Inc.',
            amount: 1500000,
            location: 'Remote',
            projectManager: USERS[1], // Emily Carter
            associatedEmployees: [USERS[2], USERS[3]], // James, Olivia
            folders: [ { id: 'proj-1-f-contract', name: 'Contract', parentId: null }, { id: 'proj-1-f-photo', name: 'Photo', parentId: null }, ],
            attachments: [ { id: 'proj-att-1', name: 'Initial Contract.pdf', url: '#', type: 'PDF', size: '1.1 MB', folderId: 'proj-1-f-contract' }, { id: 'proj-att-2', name: 'Site-Layout-Final.jpg', url: '#', type: 'JPG', size: '2.5 MB', folderId: 'proj-1-f-photo' }, ],
            status: ProjectStatus.IN_PROGRESS,
            startDate: new Date(Date.now() - 86400000 * 30),
            endDate: new Date(Date.now() + 86400000 * 60),
            projectType: ProjectType.ACTIVE,
            percentComplete: 26,
            milestones: [ 
              { id: 'm1', name: 'Discovery & Wireframing', percentComplete: 79, totalAmount: 7000, tasks: [ 
                { id: 't1.1', name: 'Client Workshops', percentComplete: 100, totalAmount: 2500, subTasks: [ 
                  { id: 'st1.1.1', name: 'Prep for workshop', percentComplete: 100, quantity: 10, completedQuantity: 10, rate: 50, totalAmount: 500 }, 
                  { id: 'st1.1.2', name: 'Conduct workshop & gather requirements', percentComplete: 100, quantity: 20, completedQuantity: 20, rate: 100, totalAmount: 2000 }, 
                ]}, 
                { id: 't1.2', name: 'Create Wireframes', percentComplete: 67, totalAmount: 4500, subTasks: [ 
                  { id: 'st1.2.1', name: 'Low-fidelity drafts', percentComplete: 100, quantity: 15, completedQuantity: 15, rate: 100, totalAmount: 1500 }, 
                  { id: 'st1.2.2', name: 'High-fidelity interactive mockups', percentComplete: 50, quantity: 20, completedQuantity: 10, rate: 150, totalAmount: 3000 }, 
                ]}, 
              ]}, 
              { id: 'm2', name: 'UI Design & Development', percentComplete: 14, totalAmount: 32000, tasks: [ 
                { id: 't2.1', name: 'Develop Design System', percentComplete: 20, subTasks: [], quantity: 100, completedQuantity: 20, rate: 200, totalAmount: 20000 }, 
                { id: 't2.2', name: 'Build Page Mockups', percentComplete: 5, totalAmount: 12000, subTasks: [ 
                  { id: 'st2.2.1', name: 'Home Page Design', percentComplete: 10, quantity: 40, completedQuantity: 4, rate: 150, totalAmount: 6000 }, 
                  { id: 'st2.2.2', name: 'About Page Design', percentComplete: 0, quantity: 20, completedQuantity: 0, rate: 150, totalAmount: 3000 }, 
                  { id: 'st2.2.3', name: 'Contact Page Design', percentComplete: 0, quantity: 20, completedQuantity: 0, rate: 150, totalAmount: 3000 }, 
                ]}, 
              ]}
            ],
            customFields: { 'Primary Contractor': 'Creative Solutions Ltd.' },
            issues: [ { id: 'issue-1', title: 'Login button misaligned on mobile', description: 'On screens smaller than 375px, the main login button on the homepage is pushed to the right and is partially off-screen. This seems to be a flexbox alignment issue.', reporter: USERS[2], status: IssueStatus.IN_PROGRESS, attachments: [], comments: [ { id: 'issue-comment-1', author: USERS[1], content: 'Thanks for reporting, James. I\'ve assigned this to the dev team.', createdAt: new Date(Date.now() - 86400000) } ], createdAt: new Date(Date.now() - 86400000 * 2), reporterAcknowledgedClose: false, managerAcknowledgedClose: false, }, ]
          },
          {
            id: 'proj-4',
            companyId: 'company-1',
            code: 'BID-001',
            name: 'National Telecom Tender',
            description: 'Bid for the national 5G telecom infrastructure rollout tender. Involves preparing extensive documentation and technical proposals.',
            clientName: 'Govt. of India',
            amount: 120000000,
            location: 'National',
            projectManager: USERS[1],
            associatedEmployees: [USERS[1], USERS[4]],
            attachments: [], folders: [], status: ProjectStatus.IN_PROGRESS, startDate: new Date(Date.now() - 86400000 * 5),
            projectType: ProjectType.BID, percentComplete: 0, milestones: [],
            biddingStage: 'Bid submitted stage',
            serviceName: '5G Infrastructure',
            bidSubmissionDate: new Date(Date.now() + 86400000 * 10),
            emd: 'Yes',
            representativeId: 'user-2',
            customFields: { 'Tender Reference': 'GOI/TELE/2024/5G-01' }
          }
        ],
        biddingStages: ['Advertising stage', 'Bid processing stage', 'Bid submitted stage', 'Win bid', 'Lost bid', 'Not participate'],
        formConfigurations: {
            task: [ { id: 'task-field-1', label: 'Client Request ID', type: FormFieldType.TEXT, required: false }, { id: 'task-field-2', label: 'Department', type: FormFieldType.SELECT, required: true, options: ['Engineering', 'Marketing', 'Design', 'Management'] }, ],
            user: [ { id: 'user-field-1', label: 'Office Location', type: FormFieldType.TEXT, required: true }, { id: 'user-field-2', label: 'LinkedIn Profile', type: FormFieldType.TEXT, required: false }, ],
            projectActive: [ { id: 'proj-active-1', label: 'Primary Contractor', type: FormFieldType.TEXT, required: false }, { id: 'proj-active-2', label: 'Go-Live Date', type: FormFieldType.DATE, required: true }, ],
            projectBid: [ { id: 'proj-bid-1', label: 'Tender Reference', type: FormFieldType.TEXT, required: true }, { id: 'proj-bid-2', label: 'Submission Deadline', type: FormFieldType.DATE, required: true }, ],
            approvalRequest: [ { id: 'approval-1', label: 'Invoice Number', type: FormFieldType.TEXT, required: false }, { id: 'approval-2', label: 'Department Code', type: FormFieldType.TEXT, required: true }, ],
            checklistItem: [ { id: 'checklist-field-1', label: 'Asset ID', type: FormFieldType.TEXT, required: false }, ],
            dpr: [],
        },
        onboardingProcesses: [
            { id: 'onboard-1', companyId: 'company-1', user: USERS[4], startDate: new Date(Date.now() - 86400000 * 3), status: ProcessStatus.IN_PROGRESS, checklist: [ { id: 'item-1-1', title: 'Sign Employment Contract & NDA', description: 'HR will provide the documents.', assignedTo: 'HR', dueDate: new Date(Date.now() - 86400000 * 3), isCompleted: true, completedAt: new Date(Date.now() - 86400000 * 3), completedBy: USERS[1] }, { id: 'item-1-3', title: 'Complete Profile in HR Portal', description: 'Fill out all personal and bank details.', assignedTo: 'Employee', dueDate: new Date(Date.now() - 86400000 * 2), isCompleted: false }, ], employeeAcknowledged: false, managerAcknowledged: false, },
        ],
        offboardingProcesses: [
            { id: 'offboard-1', companyId: 'company-1', user: USERS[3], endDate: new Date(Date.now() + 86400000 * 14), status: ProcessStatus.NOT_STARTED, checklist: [ { id: 'off-item-1-1', title: 'Knowledge Transfer Session', description: 'Schedule KT with the team.', assignedTo: 'Manager', dueDate: new Date(Date.now() + 86400000 * 7), isCompleted: false }, ], employeeAcknowledged: false, managerAcknowledged: false, }
        ],
        leavePolicy: { [LeaveType.ANNUAL]: 18, [LeaveType.SICK]: 12, [LeaveType.UNPAID]: 5, },
        shifts: [ { id: 'shift-1', name: 'General Shift', startTime: '09:30', endTime: '18:30' }, { id: 'shift-2', name: 'Morning Shift', startTime: '08:00', endTime: '17:00' }, ],
        officeLocations: [ { id: 'loc-1', name: 'Headquarters (Delhi)', latitude: 28.6139, longitude: 77.2090, radius: 500 }, ],
        personalDocuments: {
            'user-1': { folders: [], files: [] },
            'user-2': {
                folders: [{ id: 'f-emily-1', name: 'Project Reports', parentId: null }],
                files: [
                    { id: 'file-emily-1', name: 'Q1_Marketing_Report.pdf', type: 'application/pdf', size: '2.1 MB', url: '#', folderId: 'f-emily-1' },
                    { id: 'file-emily-2', name: 'Team_Photo.jpg', type: 'image/jpeg', size: '4.5 MB', url: '#', folderId: null },
                ]
            },
            'user-3': { folders: [], files: [] },
            'user-4': { folders: [], files: [] },
            'user-5': { folders: [], files: [] },
        },
        calendarEvents: [
            {
                id: 'event-1',
                companyId: 'company-1',
                title: 'Team Sync Meeting',
                start: new Date(new Date().setHours(10,0,0,0)),
                end: new Date(new Date().setHours(11,0,0,0)),
                type: 'meeting',
                description: 'Weekly team synchronization meeting to discuss progress on the Corporate Website Revamp project.',
                participants: [USERS[1], USERS[2], USERS[3]],
                meetingLink: 'https://meet.google.com/xyz-abc-def',
                attachments: [],
                creator: USERS[1],
                allDay: false
            },
            {
                id: 'event-2',
                companyId: 'company-1',
                title: 'Public Holiday: Republic Day',
                start: new Date(new Date().getFullYear(), 0, 26),
                end: new Date(new Date().getFullYear(), 0, 26),
                type: 'hr-event',
                description: 'The office will be closed in observance of Republic Day.',
                participants: [],
                attachments: [],
                creator: USERS[1],
                allDay: true,
            }
        ],
        notifications: [
            { id: 'notif-1', companyId: 'company-1', userId: 'user-2', type: 'task', message: 'Admin User assigned you a new task: "Quarterly Performance Review".', link: { view: 'tasks-assigned', itemId: 'task-4' }, isRead: true, createdAt: new Date(Date.now() - 86400000 * 3) },
            { id: 'notif-2', companyId: 'company-1', userId: 'user-2', type: 'mention', message: 'James Rodriguez mentioned you in a comment on "Develop User Authentication Flow".', link: { view: 'tasks-assigned', itemId: 'task-1' }, isRead: false, createdAt: new Date(Date.now() - 3600000 * 4) },
            { id: 'notif-3', companyId: 'company-1', userId: 'user-1', type: 'approval', message: 'Emily Carter\'s leave request for "Personal trip" is awaiting your approval.', link: { view: 'admin', itemId: 'leave-3' }, isRead: false, createdAt: new Date(Date.now() - 3600000 * 8) },
            { id: 'notif-4', companyId: 'company-1', userId: 'user-3', type: 'project', message: 'You were added to the project "Corporate Website Revamp".', link: { view: 'projects-active', itemId: 'proj-1' }, isRead: true, createdAt: new Date(Date.now() - 86400000 * 5) },
            { id: 'notif-5', companyId: 'company-1', userId: 'user-1', type: 'event', message: 'You have an upcoming meeting: "Team Sync Meeting".', link: { view: 'calendar', itemId: 'event-1' }, isRead: false, createdAt: new Date() },
        ],
        signatureRequests: [
             {
                id: 'sig-1',
                companyId: 'company-1',
                document: { id: 'doc-1', name: 'Vendor_Agreement_Internal.pdf', type: 'application/pdf', size: '1.2 MB', url: '#', folderId: null },
                requester: USERS[1], // Admin
                signees: [
                    { user: USERS[1], status: SigneeStatus.SIGNED, order: 1, signedAt: new Date(Date.now() - 86400000), signatureType: 'typed', signatureData: 'Emily Carter' },
                    { user: USERS[2], status: SigneeStatus.PENDING_SIGNATURE, order: 2 },
                ],
                status: SignatureRequestOverallStatus.IN_PROGRESS,
                history: [
                    { actor: USERS[1], action: SignatureAction.CREATED, timestamp: new Date(Date.now() - 86400000 * 2) },
                    { actor: USERS[1], action: SignatureAction.SIGNED, timestamp: new Date(Date.now() - 86400000) }
                ],
                createdAt: new Date(Date.now() - 86400000 * 2),
                message: 'Please review and sign the vendor agreement for the new marketing campaign.',
            },
            {
                id: 'sig-2',
                companyId: 'company-1',
                document: { id: 'doc-2', name: 'Project_Alpha_NDA.pdf', type: 'application/pdf', size: '350 KB', url: '#', folderId: null },
                requester: USERS[1], // Emily Carter
                signees: [
                    { user: USERS[3], status: SigneeStatus.SIGNED, order: 1, signedAt: new Date(Date.now() - 86400000 * 3), signatureType: 'typed', signatureData: 'James Rodriguez' },
                    { user: USERS[4], status: SigneeStatus.SIGNED, order: 2, signedAt: new Date(Date.now() - 86400000 * 2), signatureType: 'typed', signatureData: 'Olivia Chen' },
                ],
                status: SignatureRequestOverallStatus.COMPLETED,
                history: [
                     { actor: USERS[1], action: SignatureAction.CREATED, timestamp: new Date(Date.now() - 86400000 * 4) },
                     { actor: USERS[3], action: SignatureAction.SIGNED, timestamp: new Date(Date.now() - 86400000 * 3) },
                     { actor: USERS[4], action: SignatureAction.SIGNED, timestamp: new Date(Date.now() - 86400000 * 2) },
                ],
                createdAt: new Date(Date.now() - 86400000 * 4),
            }
        ],
        customForms: [
            {
                id: 'form-1',
                companyId: 'company-1',
                title: 'Employee Satisfaction Survey Q3 2024',
                description: 'Please provide your anonymous feedback to help us improve the work environment.',
                createdBy: USERS[1],
                createdAt: new Date(Date.now() - 86400000 * 10),
                fields: [
                    { id: 'field-1', label: 'How would you rate your overall work-life balance?', type: CustomFormFieldType.RADIO, required: true, options: ['Excellent', 'Good', 'Fair', 'Poor'] },
                    { id: 'field-2', label: 'Which benefits are most valuable to you?', type: CustomFormFieldType.CHECKBOX, required: true, options: ['Health Insurance', 'Flexible Hours', 'Remote Work', 'Professional Development'] },
                    { id: 'field-3', label: 'Any suggestions for improvement?', type: CustomFormFieldType.TEXTAREA, required: false },
                ],
                responses: [
                    { id: 'resp-1', submittedAt: new Date(Date.now() - 86400000 * 2), responseData: { 'field-1': 'Good', 'field-2': ['Health Insurance', 'Remote Work'], 'field-3': 'More team-building events would be great.' } },
                    { id: 'resp-2', submittedAt: new Date(Date.now() - 86400000 * 1), responseData: { 'field-1': 'Excellent', 'field-2': ['Flexible Hours'], 'field-3': '' } },
                ]
            }
        ],
        dprs: [
          {
            id: 'dpr-1',
            companyId: 'company-1',
            projectId: 'proj-1',
            milestoneId: 'm1',
            taskId: 'st1.2.2', // High-fidelity interactive mockups
            date: new Date(Date.now() - 86400000),
            completedToday: 5,
            attachments: [],
            submittedBy: USERS[2], // James Rodriguez
            status: DPRStatus.PENDING,
          }
        ],
    },
    'company-2': {
        tasks: [
           { id: 'task-c2-1', companyId: 'company-2', title: 'Develop Q3 Product Roadmap', description: 'Finalize the product roadmap for the upcoming quarter.', status: TaskStatus.IN_PROGRESS, priority: Priority.URGENT, assignee: USERS[5], creator: USERS[1], dueDate: new Date(Date.now() + 86400000 * 7), attachments: [], comments: [], frequency: Frequency.NONE, assigneeApproved: false, creatorApproved: false, customFields: {}, },
           { id: 'task-c2-2', companyId: 'company-2', title: 'Analyze Competitor App Features', description: 'Conduct a thorough analysis of top 3 competitor applications.', status: TaskStatus.UPCOMING, priority: Priority.HIGH, assignee: USERS[5], creator: USERS[1], dueDate: new Date(Date.now() + 86400000 * 14), attachments: [], comments: [], frequency: Frequency.NONE, assigneeApproved: false, creatorApproved: false, customFields: {}, },
        ],
        attendanceRecords: [
            { id: 'att-c2-1', companyId: 'company-2', userId: 'user-6', clockInTime: new Date(new Date().setHours(10, 0, 0, 0)), clockOutTime: new Date(new Date().setHours(19, 5, 0, 0)), duration: '9h 5m' },
        ],
        leaveRequests: [
           { id: 'leave-c2-1', companyId: 'company-2', user: USERS[5], leaveType: LeaveType.SICK, startDate: new Date(Date.now() - 86400000 * 3), endDate: new Date(Date.now() - 86400000 * 3), reason: 'Fever.', status: LeaveRequestStatus.APPROVED },
        ],
        attendanceCorrectionRequests: [],
        approvalWorkflows: [
            { id: 'wf-c2-expense', name: 'Expense Claim', steps: [ { id: 'step-c2-1', stageName: "Manager Approval", approverType: ApproverType.MANAGER, approverId: '' } ] }
        ],
        approvalRequests: [
             { id: 'approval-c2-1', companyId: 'company-2', workflowId: 'wf-c2-expense', requester: USERS[5], details: { amount: 2500, reason: 'Software license for Figma.'}, status: ApprovalStatus.PENDING_APPROVAL, currentStepIndex: 0, history: [ { actor: USERS[5], action: ApprovalAction.SUBMIT, timestamp: new Date(Date.now() - 86400000 * 1) } ] },
        ],
        announcements: [
             { id: 'anno-c2-1', companyId: 'company-2', author: USERS[1], title: 'Welcome our new Product Manager!', content: 'Please join me in welcoming Sophia Williams to the Nexus Innovations team as our new Product Manager for mobile.', target: 'all', createdAt: new Date(Date.now() - 86400000), acknowledgements: [] }
        ],
        projects: [
            { id: 'proj-c2-1', companyId: 'company-2', code: 'NEX-001', name: 'Mobile App Refresh', description: 'UI/UX refresh for the flagship mobile application.', clientName: 'Internal Project', amount: 5000000, location: 'Remote', projectManager: USERS[1], associatedEmployees: [USERS[5]], folders: [], attachments: [], status: ProjectStatus.IN_PROGRESS, startDate: new Date(Date.now() - 86400000 * 15), projectType: ProjectType.ACTIVE, percentComplete: 25, milestones: [], customFields: {} },
        ],
        biddingStages: [],
        formConfigurations: { task: [], user: [], projectActive: [], projectBid: [], approvalRequest: [], checklistItem: [], dpr: [] },
        onboardingProcesses: [],
        offboardingProcesses: [],
        leavePolicy: { [LeaveType.ANNUAL]: 20, [LeaveType.SICK]: 10, [LeaveType.UNPAID]: 10, },
        shifts: [ { id: 'shift-1', name: 'Flexi Shift', startTime: '10:00', endTime: '19:00' } ],
        officeLocations: [ { id: 'loc-c2-1', name: 'Nexus Hub (Bangalore)', latitude: 12.9716, longitude: 77.5946, radius: 500 } ],
        personalDocuments: {
             'user-1': { folders: [], files: [] },
             'user-6': {
                folders: [],
                files: [ { id: 'file-sophia-1', name: 'Roadmap_Draft.docx', type: 'application/msword', size: '0.8 MB', url: '#', folderId: null } ]
             }
        },
        calendarEvents: [],
        notifications: [],
        signatureRequests: [],
        customForms: [],
        dprs: [],
    }
};

export const DEFAULT_COMPANY_STRUCTURE = {
  tasks: [],
  attendanceRecords: [],
  leaveRequests: [],
  attendanceCorrectionRequests: [],
  approvalWorkflows: [
      { id: 'wf-payment', name: 'Payment Request', steps: [ { id: 'step-1', stageName: "Manager Approval", approverType: ApproverType.MANAGER, approverId: '' }, { id: 'step-2', stageName: "Accounts Approval", approverType: ApproverType.ROLE, approverId: 'admin' }, ] },
      { id: 'wf-hardware', name: 'Hardware Request', steps: [ { id: 'step-hw-1', stageName: "Manager Approval", approverType: ApproverType.MANAGER, approverId: '' } ] }
  ],
  approvalRequests: [],
  announcements: [],
  projects: [],
  biddingStages: ['Advertising stage', 'Bid processing stage', 'Bid submitted stage', 'Win bid', 'Lost bid', 'Not participate'],
  formConfigurations: {
      task: [],
      user: [],
      projectActive: [],
      projectBid: [],
      approvalRequest: [],
      checklistItem: [],
      dpr: [],
  },
  onboardingProcesses: [],
  offboardingProcesses: [],
  leavePolicy: { [LeaveType.ANNUAL]: 18, [LeaveType.SICK]: 12, [LeaveType.UNPAID]: 5, },
  shifts: [ { id: 'shift-1', name: 'General Shift', startTime: '09:30', endTime: '18:30' } ],
  officeLocations: [],
  personalDocuments: {},
  calendarEvents: [],
  notifications: [],
  signatureRequests: [],
  customForms: [],
  dprs: [],
};
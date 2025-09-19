// FIX: Removed self-import which was causing declaration conflicts.

export enum Priority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  URGENT = 'Urgent'
}

export enum Frequency {
  NONE = 'None',
  DAILY = 'Daily',
  WEEKLY = 'Weekly',
  FORTNIGHT = 'Fortnightly',
  MONTHLY = 'Monthly',
  QUARTERLY = 'Quarterly',
  YEARLY = 'Yearly'
}

export enum TaskStatus {
  UPCOMING = 'Upcoming Task',
  IN_PROGRESS = 'In Progress Task',
  IN_REVIEW = 'In Review Task',
  COMPLETED = 'Completed Task'
}

export enum Role {
  MASTER_ADMIN = 'Master Admin',
  COMPANY_ADMIN = 'Company Admin',
  MEMBER = 'Member',
  VIEWER = 'Viewer',
}

export interface Company {
  id: string;
  name: string;
  logo?: string;
  status: 'active' | 'suspended';
  plan: 'basic' | 'pro' | 'enterprise';
  createdAt: Date;
  featureFlags?: { [key: string]: boolean };
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  role: Role;
  employeeId: string;
  email: string;
  phone: string;
  department: string;
  password?: string;
  customFields: { [key: string]: string };
  shiftId?: string;
  managerId?: string;
  companyIds: string[];
}

export interface Comment {
  id: string;
  author: User;
  content: string;
  createdAt: Date;
}

export interface Attachment {
  id:string;
  name: string;
  url: string;
  type: string;
  size: string;
}

export interface Task {
  id: string;
  companyId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  assignee: User;
  creator: User;
  dueDate: Date;
  attachments: Attachment[];
  comments: Comment[];
  frequency: Frequency;
  assigneeApproved: boolean;
  creatorApproved: boolean;
  customFields: { [key: string]: any };
}

export interface Message {
  id: string;
  sender: User;
  receiver: User;
  content: string;
  timestamp: Date;
}

export interface CustomFieldDef {
  id: string;
  label: string;
}

// --- New types for Attendance System ---

export interface GeoLocation {
    latitude: number;
    longitude: number;
    address?: string; // Address can be derived via a geocoding API
}

export interface AttendanceRecord {
    id: string;
    companyId: string;
    userId: string;
    clockInTime: Date;
    clockOutTime?: Date;
    clockInSelfie?: string; // base64 image string
    clockOutSelfie?: string; // base64 image string
    clockInLocation?: GeoLocation;
    clockOutLocation?: GeoLocation;
    duration?: string; // e.g., "8h 30m"
}

export enum LeaveType {
    ANNUAL = 'Annual Leave',
    SICK = 'Sick Leave',
    UNPAID = 'Unpaid Leave'
}

export enum LeaveRequestStatus {
    PENDING = 'Pending',
    APPROVED = 'Approved',
    REJECTED = 'Rejected'
}

export interface LeaveRequest {
    id: string;
    companyId: string;
    user: User;
    leaveType: LeaveType;
    startDate: Date;
    endDate: Date;
    reason: string;
    status: LeaveRequestStatus;
}

export interface LeavePolicy {
    [LeaveType.ANNUAL]: number;
    [LeaveType.SICK]: number;
    [LeaveType.UNPAID]: number;
}

// --- New types for enhanced Attendance Settings ---

export interface Shift {
    id: string;
    name: string;
    startTime: string; // "HH:MM" format
    endTime: string; // "HH:MM" format
}

export interface OfficeLocation {
    id: string;
    name:string;
    latitude: number;
    longitude: number;
    radius: number; // in meters
}

export enum CorrectionRequestStatus {
    PENDING = 'Pending',
    APPROVED = 'Approved',
    REJECTED = 'Rejected'
}

export interface AttendanceCorrectionRequest {
    id: string;
    companyId: string;
    user: User;
    date: Date;
    requestedClockInTime: string; // "HH:MM"
    requestedClockOutTime: string; // "HH:MM"
    reason: string;
    status: CorrectionRequestStatus;
}

// --- New types for DYNAMIC Approval System ---

export enum ApprovalStatus {
    PENDING_APPROVAL = 'Pending Approval',
    APPROVED = 'Approved',
    REJECTED = 'Rejected'
}

export enum ApprovalAction {
    SUBMIT = 'Submitted',
    APPROVE = 'Approved',
    REJECT = 'Rejected'
}

export interface ApprovalHistoryEntry {
    actor: User;
    action: ApprovalAction;
    timestamp: Date;
    comment?: string;
}

export interface ApprovalRequest {
    id: string;
    companyId: string;
    workflowId: string; // Links to an ApprovalWorkflow
    requester: User;
    details: {
        amount?: number; // Optional for non-payment requests
        reason: string;
        vendor?: string;
        attachments?: Attachment[];
        customFields?: { [key: string]: any; };
    };
    status: ApprovalStatus;
    currentStepIndex: number;
    history: ApprovalHistoryEntry[];
}

// --- Types for defining the customizable workflows ---

export enum ApproverType {
    MANAGER = "Requester's Manager",
    SPECIFIC_USER = 'Specific User',
    ROLE = 'Specific Role'
}

export interface ApprovalWorkflowStep {
    id: string;
    stageName: string;
    approverType: ApproverType;
    approverId: string; // For SPECIFIC_USER, this is a userId. For ROLE, this is a role name ('admin' or 'employee'). Not used for MANAGER.
}

export interface ApprovalWorkflow {
    id: string;
    name: string; // e.g., "Payment Request", "Hardware Request"
    steps: ApprovalWorkflowStep[];
}

// --- New types for Announcements ---

export interface AnnouncementAcknowledgement {
  userId: string;
  status: 'accepted' | 'denied';
  timestamp: Date;
}

export interface Announcement {
  id: string;
  companyId: string;
  author: User;
  title: string;
  content: string;
  target: 'all' | 'specific';
  targetUserIds?: string[];
  createdAt: Date;
  acknowledgements: AnnouncementAcknowledgement[];
}

// --- New types for Projects ---

export enum ProjectStatus {
    NOT_STARTED = 'Not Started',
    IN_PROGRESS = 'In Progress',
    COMPLETED = 'Completed',
    ON_HOLD = 'On Hold'
}

export enum ProjectType {
  ACTIVE = 'Live project',
  BID = 'Bidding stage'
}

export interface ProjectFolder {
  id: string;
  name: string;
  parentId: string | null; // null for root level folders
}

export interface ProjectAttachment extends Attachment {
  folderId: string | null; // null for files in the root
}

export interface ProjectSubTask {
  id: string;
  name: string;
  percentComplete: number;
  quantity?: number;
  completedQuantity?: number;
  rate?: number;
  totalAmount?: number;
}

export interface ProjectTask {
  id: string;
  name: string;
  percentComplete: number;
  subTasks: ProjectSubTask[];
  quantity?: number;
  completedQuantity?: number;
  rate?: number;
  totalAmount?: number;
}

export interface ProjectMilestone {
  id: string;
  name: string;
  percentComplete: number;
  tasks: ProjectTask[];
  totalAmount?: number;
}

// --- New types for Project Issues ---
export enum IssueStatus {
    OPEN = 'Open',
    IN_PROGRESS = 'In Progress',
    RESOLVED = 'Resolved',
    CLOSED = 'Closed'
}

export interface ProjectIssue {
  id: string;
  title: string;
  description: string;
  reporter: User;
  status: IssueStatus;
  attachments: Attachment[];
  comments: Comment[];
  createdAt: Date;
  reporterAcknowledgedClose: boolean;
  managerAcknowledgedClose: boolean;
}

export interface Project {
  id: string;
  companyId: string;
  code: string;
  name: string;
  clientName: string;
  amount: number; // Budget or Tender Amount
  location: string;
  projectManager: User;
  associatedEmployees: User[]; // Team Members
  attachments: ProjectAttachment[]; // Documents
  folders: ProjectFolder[];
  status: ProjectStatus;
  startDate: Date;
  endDate?: Date;
  description: string; // Scope/Description or Project Details from Bid Form
  contacts?: string; // Simple text field for contacts
  projectType: ProjectType;
  milestones: ProjectMilestone[];
  percentComplete: number;
  customFields: { [key: string]: any; };
  issues?: ProjectIssue[];

  // Bidding specific fields
  biddingStage?: string;
  serviceName?: string;
  bidSubmissionDate?: Date;
  emd?: 'Yes' | 'No' | 'Not Applicable';
  representativeId?: string; // User ID of the representative
}

// --- New Types for Form Customization ---

export enum FormFieldType {
  TEXT = 'Text',
  TEXTAREA = 'Textarea',
  NUMBER = 'Number',
  DATE = 'Date',
  SELECT = 'Dropdown',
}

export interface FormField {
  id: string;
  label: string;
  type: FormFieldType;
  required: boolean;
  options?: string[]; // For SELECT type
}

export type FormConfiguration = FormField[];

export type FormName = 'task' | 'user' | 'projectActive' | 'projectBid' | 'approvalRequest' | 'checklistItem' | 'dpr';

export const FORM_NAME_MAP: Record<FormName, string> = {
    task: 'Create Task Form',
    user: 'Add User Form',
    projectActive: 'Create Live Project Form',
    projectBid: 'Create Bidding Stage Form',
    approvalRequest: 'New Approval Request Form',
    checklistItem: 'Checklist Item Form',
    dpr: 'Daily Progress Report Form'
};

// --- New types for HR Management (Onboarding/Offboarding) ---

export enum ProcessStatus {
    NOT_STARTED = 'Not Started',
    IN_PROGRESS = 'In Progress',
    COMPLETED = 'Completed'
}

export interface ChecklistItem {
    id: string;
    title: string;
    description: string;
    isCompleted: boolean;
    completedBy?: User;
    completedAt?: Date;
    dueDate: Date;
    assignedTo: 'Employee' | 'Manager' | 'HR' | 'IT';
    customFields?: { [key: string]: any; };
}

export interface OnboardingProcess {
    id: string;
    companyId: string;
    user: User;
    startDate: Date; // Joining date
    status: ProcessStatus;
    checklist: ChecklistItem[];
    employeeAcknowledged: boolean;
    managerAcknowledged: boolean;
}

export interface OffboardingProcess {
    id: string;
    companyId: string;
    user: User;
    endDate: Date; // Last working day
    status: ProcessStatus;
    checklist: ChecklistItem[];
    employeeAcknowledged: boolean;
    managerAcknowledged: boolean;
}

// --- New types for Personal Documents ---
export interface UserFile {
  id: string;
  name: string;
  type: string; // e.g., 'PDF', 'Image', 'Word'
  size: string; // e.g., '1.2 MB'
  url: string; // mock url
  folderId: string | null; // null for root files
}

export interface UserFolder {
  id: string;
  name: string;
  parentId: string | null; // null for root folders
}

// --- New types for Calendar ---
export interface CalendarEvent {
  id: string;
  companyId: string;
  title: string;
  start: Date;
  end: Date;
  type: 'event' | 'meeting' | 'task-due-date' | 'hr-event';
  description?: string;
  participants: User[];
  meetingLink?: string;
  attachments?: UserFile[];
  creator: User;
  allDay?: boolean;
}

// --- New type for Notifications ---
export interface Notification {
  id: string;
  companyId: string;
  userId: string;
  type: 'task' | 'approval' | 'announcement' | 'event' | 'mention' | 'project';
  message: string;
  link: {
    view: string;
    itemId: string;
  };
  isRead: boolean;
  createdAt: Date;
}


// --- New types for Digital Signature ---

export enum SigneeStatus {
    PENDING_SIGNATURE = 'Pending Signature',
    SIGNED = 'Signed',
}

export enum SignatureRequestOverallStatus {
    IN_PROGRESS = 'In Progress',
    COMPLETED = 'Completed'
}

export enum SignatureAction {
    CREATED = 'Created',
    VIEWED = 'Viewed',
    SIGNED = 'Signed',
    REJECTED = 'Rejected'
}

export type SignatureType = 'typed' | 'drawn' | 'uploaded';

export interface SignatureHistoryEntry {
    actor: User;
    action: SignatureAction;
    timestamp: Date;
    comment?: string;
    location?: GeoLocation;
}

export interface Signee {
    user: User;
    status: SigneeStatus;
    order: number;
    signedAt?: Date;
    signatureData?: string; // Base64 for drawn/uploaded, typed name for typed
    signatureType?: SignatureType;
    location?: GeoLocation;
}

export interface SignatureRequest {
    id: string;
    companyId: string;
    document: UserFile;
    requester: User;
    signees: Signee[];
    status: SignatureRequestOverallStatus;
    history: SignatureHistoryEntry[];
    createdAt: Date;
    message?: string;
}


// For future use, not implementing the UI for templates
export interface ChecklistTemplate {
    id: string;
    name: string; // e.g., "Standard Onboarding", "Developer Offboarding"
    type: 'onboarding' | 'offboarding';
    items: Omit<ChecklistItem, 'id' | 'isCompleted' | 'completedBy' | 'completedAt' | 'customFields'>[];
}

// --- New types for Custom Forms ---
export enum CustomFormFieldType {
  TEXT = 'Text',
  TEXTAREA = 'Textarea',
  NUMBER = 'Number',
  DATE = 'Date',
  SELECT = 'Dropdown',
  CHECKBOX = 'Checkbox',
  RADIO = 'Radio Buttons',
}

export interface CustomFormField {
  id: string;
  label: string;
  type: CustomFormFieldType;
  required: boolean;
  options?: string[]; // For SELECT, CHECKBOX, RADIO
}

export interface FormResponse {
  id: string;
  submittedAt: Date;
  responseData: { [fieldId: string]: string | string[] | boolean }; // value can be array for checkbox
}

export interface CustomForm {
  id: string;
  companyId: string;
  title: string;
  description: string;
  fields: CustomFormField[];
  responses: FormResponse[];
  createdBy: User;
  createdAt: Date;
}

// --- New types for Daily Progress Report (DPR) ---
export enum DPRStatus {
    PENDING = 'Pending Approval',
    APPROVED = 'Approved',
    REJECTED = 'Rejected'
}

export interface DPR {
    id: string;
    companyId: string;
    projectId: string;
    milestoneId: string;
    taskId: string; // Can be a task or subtask ID
    date: Date;
    completedToday: number;
    attachments: Attachment[];
    submittedBy: User;
    status: DPRStatus;
    approverComment?: string;
}
import React, { useState, useEffect, useRef } from 'react';
import { User, ProjectStatus, ProjectType, FormField, FormFieldType, Attachment } from '../types';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (projectData: any) => void;
  users: User[];
  currentUser: User;
  biddingStages: string[];
  customFieldsConfig: {
    active: FormField[];
    bid: FormField[];
  };
  initialProjectType: ProjectType;
}

const CreateProjectModal: React.FC<CreateProjectModalProps> = ({ isOpen, onClose, onSave, users, currentUser, biddingStages, customFieldsConfig, initialProjectType }) => {
  const [show, setShow] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Common state
  const [description, setDescription] = useState(''); // Used for 'Project Details' in bid form
  const [clientName, setClientName] = useState('');
  const [amount, setAmount] = useState<number | ''>('');
  const [location, setLocation] = useState('');
  const [attachments, setAttachments] = useState<File[]>([]);

  // Bidding state
  const [serviceName, setServiceName] = useState('');
  const [biddingStage, setBiddingStage] = useState('');
  const [bidSubmissionDate, setBidSubmissionDate] = useState('');
  const [emd, setEmd] = useState<'Yes' | 'No' | 'Not Applicable'>('Not Applicable');
  const [representativeId, setRepresentativeId] = useState('');
  
  // Live project state
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [projectManagerId, setProjectManagerId] = useState('');
  const [associatedEmployeeIds, setAssociatedEmployeeIds] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  
  const [customFields, setCustomFields] = useState<{ [key: string]: any }>({});

  const activeCustomFields = initialProjectType === ProjectType.ACTIVE ? customFieldsConfig.active : customFieldsConfig.bid;

  useEffect(() => {
    if (isOpen) {
        requestAnimationFrame(() => setShow(true));
        
        // Set defaults based on project type
        if (initialProjectType === ProjectType.BID) {
            if (biddingStages.length > 0 && !biddingStage) setBiddingStage(biddingStages[0]);
            if (users.length > 0 && !representativeId) setRepresentativeId(users[0].id);
        } else {
             if (users.length > 0 && !projectManagerId) setProjectManagerId(users[0].id);
        }

        const currentCustomFieldsConfig = initialProjectType === ProjectType.ACTIVE ? customFieldsConfig.active : customFieldsConfig.bid;
        const initialCustomFields: { [key: string]: any } = {};
        currentCustomFieldsConfig.forEach(field => { initialCustomFields[field.label] = ''; });
        setCustomFields(initialCustomFields);

    } else {
        setShow(false);
    }
  }, [isOpen, initialProjectType, users, biddingStages]);
  
  const resetForm = () => {
    setDescription('');
    setClientName('');
    setAmount('');
    setLocation('');
    setAttachments([]);
    setServiceName('');
    setBiddingStage(biddingStages[0] || '');
    setBidSubmissionDate('');
    setEmd('Not Applicable');
    setRepresentativeId('');
    setCode('');
    setName('');
    setProjectManagerId('');
    setAssociatedEmployeeIds([]);
    setStartDate('');
    setCustomFields({});
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
        resetForm();
        onClose();
    }, 300);
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAttachments(prev => [...prev, ...Array.from(e.target.files!)]);
    }
    if (e.target) e.target.value = ''; // Allow re-uploading the same file
  };
  
  const removeFile = (fileToRemove: File) => {
    setAttachments(prev => prev.filter(file => file !== fileToRemove));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const attachmentData: Attachment[] = attachments.map((file, index) => ({
      id: `new-attach-${Date.now()}-${index}`,
      name: file.name,
      url: '#', // Placeholder
      type: file.type,
      size: `${(file.size / 1024).toFixed(1)} KB`,
    }));
    
    if (initialProjectType === ProjectType.BID) {
        if (!description || !clientName || !biddingStage || !bidSubmissionDate) {
            alert('Please fill in all required fields marked with an asterisk (*).');
            return;
        }
        onSave({
            code: `BID-${Math.floor(1000 + Math.random() * 9000)}`,
            name: description, // Mapping 'Project Details' to name
            description: description,
            clientName: clientName,
            amount: Number(amount) || 0,
            location: location,
            projectManager: users.find(u => u.id === representativeId) || currentUser,
            associatedEmployees: [],
            attachments: attachmentData,
            folders: [],
            status: ProjectStatus.IN_PROGRESS, // A default status for underlying system
            startDate: new Date(),
            projectType: initialProjectType,
            progressUpdates: [],
            biddingStage: biddingStage,
            serviceName: serviceName,
            bidSubmissionDate: new Date(bidSubmissionDate),
            emd: emd,
            representativeId: representativeId,
            customFields,
        });
    } else {
        // Live Project Logic
        const projectManager = users.find(u => u.id === projectManagerId);
        if (!name || !projectManager || !startDate) {
            alert('Please fill in Name, Project Manager, and Start Date.');
            return;
        }

        const associatedEmployees = users.filter(u => associatedEmployeeIds.includes(u.id));

        onSave({
            code,
            name,
            clientName,
            amount: Number(amount) || 0,
            location,
            projectManager,
            associatedEmployees,
            attachments: attachmentData,
            folders: [],
            status: ProjectStatus.NOT_STARTED,
            startDate: new Date(startDate),
            description,
            projectType: initialProjectType,
            progressUpdates: [],
            customFields,
        });
    }

    handleClose();
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
            {initialProjectType === ProjectType.BID ? (
                <>
                <header className="p-4 border-b dark:border-gray-700 text-center">
                    <h2 className="text-xl font-bold dark:text-gray-200">Form</h2>
                </header>
                <main className="p-6 space-y-4 overflow-y-auto">
                    <BiddingFormRow label="Project Details">
                        <input type="text" value={description} onChange={e => setDescription(e.target.value)} className="form-input" required placeholder="Type here" />
                    </BiddingFormRow>
                    <BiddingFormRow label="Customer Name">
                        <input type="text" value={clientName} onChange={e => setClientName(e.target.value)} className="form-input" required placeholder="Type here" />
                    </BiddingFormRow>
                    <BiddingFormRow label="Service Name">
                        <select value={serviceName} onChange={e => setServiceName(e.target.value)} className="form-input" required>
                             <option value="">Please select</option>
                             <option>Telecom Infrastructure</option>
                             <option>Network Solutions</option>
                             <option>IT Services</option>
                        </select>
                    </BiddingFormRow>
                    <BiddingFormRow label="Stage">
                        <select value={biddingStage} onChange={e => setBiddingStage(e.target.value)} className="form-input" required>
                            <option value="">Please select</option>
                            {biddingStages.map(stage => <option key={stage} value={stage}>{stage}</option>)}
                        </select>
                    </BiddingFormRow>
                    <BiddingFormRow label="Tender Amount">
                        <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} className="form-input" required placeholder="Type here" />
                    </BiddingFormRow>
                    <BiddingFormRow label="Bid Submission Date">
                        <input type="date" value={bidSubmissionDate} onChange={e => setBidSubmissionDate(e.target.value)} className="form-input" required placeholder="DD/MM/YYYY" />
                    </BiddingFormRow>
                     <BiddingFormRow label="Project Location">
                        <input type="text" value={location} onChange={e => setLocation(e.target.value)} className="form-input" required placeholder="Type here" />
                    </BiddingFormRow>
                    <BiddingFormRow label="EMD">
                        <select value={emd} onChange={e => setEmd(e.target.value as any)} className="form-input" required>
                            <option>Please select</option>
                            <option>Yes</option>
                            <option>No</option>
                            <option>Not Applicable</option>
                        </select>
                    </BiddingFormRow>
                     <BiddingFormRow label="Representative">
                        <select value={representativeId} onChange={e => setRepresentativeId(e.target.value)} className="form-input" required>
                            <option value="">Please select</option>
                            {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                        </select>
                    </BiddingFormRow>
                    <BiddingFormRow label="Attachment">
                        <div className="w-full">
                            <div className="flex flex-col items-center justify-center w-full p-6 text-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg bg-gray-50 dark:bg-slate-700">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Paste or drag files here</p>
                                <button type="button" onClick={() => fileInputRef.current?.click()} className="mt-4 text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline">
                                    + Upload local files
                                </button>
                                <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" />
                            </div>
                            {attachments.length > 0 && (
                                <div className="mt-2 space-y-1 text-sm">
                                    {attachments.map((file, index) => (
                                        <div key={index} className="flex justify-between items-center bg-gray-100 dark:bg-slate-600 p-1 px-2 rounded">
                                            <span>{file.name}</span>
                                            <button type="button" onClick={() => removeFile(file)} className="text-red-500 font-bold">&times;</button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </BiddingFormRow>
                </main>
                 <footer className="p-4 flex justify-center">
                    <button type="submit" className="px-10 py-2 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all transform active:scale-95 text-base font-semibold">Submit</button>
                </footer>
                </>
            ) : (
                <>
                    <header className="p-4 border-b dark:border-gray-700">
                        <h2 className="text-xl font-bold dark:text-gray-200">Create New Live Project</h2>
                    </header>
                    <main className="p-6 space-y-4 overflow-y-auto">
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormRow label="Project Code"><input type="text" value={code} onChange={e => setCode(e.target.value)} className="form-input" placeholder="e.g., AIPL-004" /></FormRow>
                            <FormRow label="Project Name*"><input type="text" value={name} onChange={e => setName(e.target.value)} className="form-input" required placeholder="Enter project name" /></FormRow>
                            <FormRow label="Client Name"><input type="text" value={clientName} onChange={e => setClientName(e.target.value)} className="form-input" placeholder="Enter client name" /></FormRow>
                            <FormRow label="Amount (₹)"><input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} className="form-input" placeholder="e.g., 2500000" /></FormRow>
                            <FormRow label="Location"><input type="text" value={location} onChange={e => setLocation(e.target.value)} className="form-input" placeholder="e.g., Delhi HQ" /></FormRow>
                            <FormRow label="Start Date*"><input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="form-input" required /></FormRow>
                        </div>
                        <div>
                            <FormRow label="Scope / Description">
                               <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="form-input" placeholder="Enter a brief scope or description of the project."/>
                            </FormRow>
                        </div>
                        <div>
                            <FormRow label="Project Manager*">
                                <select value={projectManagerId} onChange={e => setProjectManagerId(e.target.value)} className="form-input" required>
                                    <option value="" disabled>Select a manager...</option>
                                    {users.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                                </select>
                            </FormRow>
                        </div>
                    </main>
                    <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t dark:border-gray-700">
                        <button type="button" onClick={handleClose} className="px-4 py-2 text-gray-700 bg-gray-200 dark:bg-gray-600 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                        <button type="submit" className="px-4 py-2 text-white bg-sky-500 rounded-lg hover:bg-sky-600">Save Project</button>
                    </footer>
                </>
            )}
        </form>
      </div>
    </div>
  );
};

const BiddingFormRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-gray-800 dark:text-gray-300 mb-1">{label}<span className="text-red-500">*</span></label>
        {children}
    </div>
);

const FormRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
        {children}
    </div>
);

if (!document.getElementById('form-input-styles-create-project')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'form-input-styles-create-project';
    styleElement.innerHTML = `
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
      .dark .form-input option {
          background: #374151;
          color: #E5E7EB;
      }
    `;
    document.head.appendChild(styleElement);
}


export default CreateProjectModal;
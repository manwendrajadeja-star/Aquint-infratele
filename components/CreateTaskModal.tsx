import React, { useState, useRef, useEffect } from 'react';
import { User, Priority, Frequency, Task, Attachment, FormField, FormFieldType } from '../types';

interface CreateTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  // FIX: The onSave callback should not expect companyId, as it's added by the parent component.
  onSave: (taskData: Omit<Task, 'id' | 'status' | 'comments' | 'assigneeApproved' | 'creatorApproved' | 'creator' | 'companyId'>) => void;
  users: User[];
  currentUser: User;
  customFieldsConfig: FormField[];
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ isOpen, onClose, onSave, users, currentUser, customFieldsConfig }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM);
  const [frequency, setFrequency] = useState<Frequency>(Frequency.NONE);
  const [files, setFiles] = useState<File[]>([]);
  const [customFields, setCustomFields] = useState<{ [key: string]: any }>({});
  const [activeDateShortcut, setActiveDateShortcut] = useState<'today' | 'tomorrow' | 'other' | null>(null);
  const [show, setShow] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  
  useEffect(() => {
    if (isOpen) {
      if (users.length > 0 && !assigneeId) {
        setAssigneeId(users[0].id);
      }
      // Initialize custom fields state
      const initialCustomFields: { [key: string]: any } = {};
      customFieldsConfig.forEach(field => {
        initialCustomFields[field.label] = '';
      });
      setCustomFields(initialCustomFields);

      requestAnimationFrame(() => setShow(true));
    } else {
      setShow(false);
    }
  }, [isOpen, users, assigneeId, customFieldsConfig]);

  useEffect(() => {
    if (!dueDate) {
      setActiveDateShortcut(null);
      return;
    }
    const today = new Date();
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);

    const todayStr = today.toISOString().split('T')[0];
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    if (dueDate === todayStr) {
      setActiveDateShortcut('today');
    } else if (dueDate === tomorrowStr) {
      setActiveDateShortcut('tomorrow');
    } else {
      setActiveDateShortcut('other');
    }
  }, [dueDate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prevFiles => [...prevFiles, ...Array.from(e.target.files!)]);
    }
  };
  
  const handleCustomFieldChange = (label: string, value: any) => {
    setCustomFields(prev => ({ ...prev, [label]: value }));
  };

  const removeFile = (fileToRemove: File) => {
    setFiles(prevFiles => prevFiles.filter(file => file !== fileToRemove));
  };
  
  const handleSetDate = (shortcut: 'today' | 'tomorrow' | 'other') => {
    setActiveDateShortcut(shortcut);
    const date = new Date();
    if (shortcut === 'today') {
      setDueDate(date.toISOString().split('T')[0]);
    } else if (shortcut === 'tomorrow') {
      date.setDate(date.getDate() + 1);
      setDueDate(date.toISOString().split('T')[0]);
    } else {
      if (!dueDate) {
        setDueDate(new Date().toISOString().split('T')[0]);
      }
    }
  };

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setAssigneeId(users[0]?.id || '');
    setDueDate('');
    setPriority(Priority.MEDIUM);
    setFrequency(Frequency.NONE);
    setFiles([]);
    setCustomFields({});
    setActiveDateShortcut(null);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
      resetForm();
      onClose();
    }, 300); // Wait for animation
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !assigneeId || !dueDate) {
      alert('Please fill in all required fields: Title, Assignee, and Due Date.');
      return;
    }

    const assignee = users.find(u => u.id === assigneeId);
    if (!assignee) {
        alert('Selected assignee not found.');
        return;
    }
    
    const attachments: Attachment[] = files.map((file, index) => ({
      id: `new-attach-${Date.now()}-${index}`,
      name: file.name,
      url: '#',
      type: file.type || 'file',
      size: `${(file.size / 1024).toFixed(1)} KB`,
    }));
    
    onSave({
      title,
      description,
      assignee,
      dueDate: new Date(dueDate),
      priority,
      frequency,
      attachments,
      customFields,
    });

    handleClose(); // Close after save
  };

  const renderCustomField = (field: FormField) => {
    const commonProps = {
      id: field.id,
      name: field.label,
      required: field.required,
      className: "w-full bg-transparent focus:outline-none p-1 -ml-1",
      value: customFields[field.label] || '',
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => handleCustomFieldChange(field.label, e.target.value)
    };
    
    let inputElement;
    switch(field.type) {
      case FormFieldType.TEXT:
        inputElement = <input type="text" {...commonProps} />;
        break;
      case FormFieldType.TEXTAREA:
        inputElement = <textarea rows={2} {...commonProps} />;
        break;
      case FormFieldType.NUMBER:
        inputElement = <input type="number" {...commonProps} />;
        break;
      case FormFieldType.DATE:
        inputElement = <input type="date" {...commonProps} />;
        break;
      case FormFieldType.SELECT:
        inputElement = (
          <select {...commonProps}>
            <option value="">Select...</option>
            {field.options?.map(opt => <option key={opt} value={opt} className="text-black">{opt}</option>)}
          </select>
        );
        break;
      default:
        return null;
    }

    return (
      <div key={field.id} className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
        <span className="w-5 h-5 flex-shrink-0 text-center" title={field.label}>*</span> {/* Generic Icon */}
        <label className="w-1/3 text-sm">{field.label}{field.required && <span className="text-red-500">*</span>}</label>
        <div className="w-2/3">{inputElement}</div>
      </div>
    );
  };


  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-xl max-h-[90vh] flex flex-col transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
            <div className="p-4 sm:p-6 flex-shrink-0">
                 <input 
                    type="text" 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                    placeholder="Press Enter to add task" 
                    className="w-full bg-transparent text-gray-900 dark:text-gray-100 text-xl sm:text-2xl font-semibold placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none" 
                    required 
                 />
            </div>

            <div className="flex-1 px-4 sm:px-6 space-y-3 sm:space-y-4 overflow-y-auto">
                {/* Assignee */}
                <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                    <UserIcon className="w-5 h-5 flex-shrink-0" />
                    <select value={assigneeId} onChange={e => setAssigneeId(e.target.value)} className="w-full bg-transparent focus:outline-none appearance-none p-1 -ml-1" required>
                      {users.map(user => (
                        <option key={user.id} value={user.id} className="text-black">{user.name}</option>
                      ))}
                    </select>
                </div>

                {/* Due Date */}
                <div className="flex flex-wrap items-center gap-2 text-gray-600 dark:text-gray-400">
                    <CalendarIcon className="w-5 h-5 flex-shrink-0" />
                    <div className="flex items-center space-x-1">
                        <DateButton label="Today" active={activeDateShortcut === 'today'} onClick={() => handleSetDate('today')} icon={<TodayIcon />} />
                        <DateButton label="Tomorrow" active={activeDateShortcut === 'tomorrow'} onClick={() => handleSetDate('tomorrow')} icon={<TomorrowIcon />} />
                        <DateButton label="Other" active={activeDateShortcut === 'other'} onClick={() => handleSetDate('other')} icon={<OtherDateIcon />} />
                    </div>
                    {activeDateShortcut === 'other' && (
                        <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="bg-gray-100 dark:bg-slate-700 border-gray-300 dark:border-slate-600 rounded-md p-1 text-sm focus:outline-none focus:ring-1 focus:ring-sky-500" required />
                    )}
                </div>
                
                {/* Description */}
                <div className="flex items-start space-x-3 text-gray-600 dark:text-gray-400">
                    <DescriptionIcon className="w-5 h-5 flex-shrink-0 mt-1" />
                    <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Add Description" className="w-full bg-transparent focus:outline-none resize-none placeholder-gray-500 dark:placeholder-gray-400"></textarea>
                </div>

                {/* Priority */}
                <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                    <PriorityIcon className="w-5 h-5 flex-shrink-0" />
                     <select value={priority} onChange={e => setPriority(e.target.value as Priority)} className="w-full bg-transparent focus:outline-none appearance-none p-1 -ml-1">
                      {Object.values(Priority).map(p => <option key={p} value={p} className="text-black">{p}</option>)}
                    </select>
                </div>

                {/* Frequency */}
                <div className="flex items-center space-x-3 text-gray-600 dark:text-gray-400">
                    <FrequencyIcon className="w-5 h-5 flex-shrink-0" />
                    <select value={frequency} onChange={e => setFrequency(e.target.value as Frequency)} className="w-full bg-transparent focus:outline-none appearance-none p-1 -ml-1">
                       {Object.values(Frequency).map(f => <option key={f} value={f} className="text-black">{f}</option>)}
                    </select>
                </div>
                
                {customFieldsConfig.length > 0 && <hr className="dark:border-gray-600"/>}
                {customFieldsConfig.map(renderCustomField)}

                 {/* Attachments List */}
                {files.length > 0 && (
                  <div className="ml-8 space-y-1">
                    {files.map((file, index) => (
                      <div key={index} className="flex items-center justify-between text-sm bg-gray-100 dark:bg-slate-700 p-2 rounded-md">
                        <span className="truncate text-gray-700 dark:text-gray-300">{file.name}</span>
                        <button type="button" onClick={() => removeFile(file)} className="text-red-500 hover:text-red-700 ml-2 font-bold" aria-label={`Remove ${file.name}`}>&times;</button>
                      </div>
                    ))}
                  </div>
                )}

            </div>

            <div className="mt-4 flex justify-between items-center p-4 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg flex-shrink-0">
                <div>
                    <input type="file" ref={fileInputRef} onChange={handleFileChange} multiple className="hidden" aria-hidden="true" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="text-gray-500 dark:text-gray-400 hover:text-sky-600 dark:hover:text-sky-400 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors" aria-label="Add attachment">
                        <PaperclipIcon className="w-6 h-6" />
                    </button>
                </div>
                <div className="flex space-x-3">
                    <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-transparent rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all transform active:scale-95">Cancel</button>
                    <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-gray-800 dark:bg-sky-500 rounded-lg hover:bg-gray-900 dark:hover:bg-sky-600 transition-all transform active:scale-95 disabled:bg-gray-400 dark:disabled:bg-gray-500" disabled={!title.trim() || !dueDate}>Create</button>
                </div>
            </div>
        </form>
      </div>
    </div>
  );
};

// Sub-components & Icons
const DateButton: React.FC<{label: string, active: boolean, onClick: () => void, icon: JSX.Element}> = ({ label, active, onClick, icon }) => (
    <button
        type="button"
        onClick={onClick}
        className={`flex items-center space-x-1 px-2 py-1 text-sm rounded-md transition-colors ${
            active ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-700 dark:text-gray-300 dark:hover:bg-slate-600'
        }`}
    >
        {icon}
        <span>{label}</span>
    </button>
);

const UserIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" {...props}><path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" /></svg>;
const CalendarIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const DescriptionIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>;
const PaperclipIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>;
const TodayIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const TomorrowIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const OtherDateIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const PriorityIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3 3v1.5M3 21v-6m0 0l2.77-.693a9 9 0 016.208.682l.108.054a9 9 0 006.086.71l3.114-.732a48.524 48.524 0 01-.005-10.499l-3.11.732a9 9 0 01-6.085-.711l-.108-.054a9 9 0 00-6.208-.682L3 4.5M3 15V4.5" /></svg>;
const FrequencyIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0011.667 0l3.181-3.183m-4.991-2.696h4.992v.001M2.985 4.356v4.992m0 0h4.992m-4.993 0l3.181-3.183a8.25 8.25 0 0111.667 0l3.181 3.183" /></svg>;

export default CreateTaskModal;
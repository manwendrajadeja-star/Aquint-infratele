import React, { useState, useEffect } from 'react';
import { User, Announcement, Role } from '../types';

interface CreateAnnouncementModalProps {
  isOpen: boolean;
  onClose: () => void;
  // FIX: The onSave callback should not expect companyId, as it's added by the parent component.
  onSave: (data: Omit<Announcement, 'id' | 'author' | 'createdAt' | 'acknowledgements' | 'companyId'>) => void;
  allUsers: User[];
}

const CreateAnnouncementModal: React.FC<CreateAnnouncementModalProps> = ({ isOpen, onClose, onSave, allUsers }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [target, setTarget] = useState<'all' | 'specific'>('all');
  const [targetUserIds, setTargetUserIds] = useState<string[]>([]);
  
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
        requestAnimationFrame(() => setShow(true));
    } else {
        setShow(false);
    }
  }, [isOpen]);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setTarget('all');
    setTargetUserIds([]);
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
        resetForm();
        onClose();
    }, 300);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
        alert('Please provide a title and content for the announcement.');
        return;
    }
    if (target === 'specific' && targetUserIds.length === 0) {
        alert('Please select at least one employee for a specific announcement.');
        return;
    }
    onSave({
        title,
        content,
        target,
        targetUserIds: target === 'specific' ? targetUserIds : undefined
    });
  };

  // FIX: Used Role enum for comparison instead of string literal 'employee'.
  const employeeUsers = allUsers.filter(u => u.role === Role.MEMBER);

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <header className="p-4 border-b dark:border-gray-700">
            <h2 className="text-xl font-bold dark:text-gray-200">Create Announcement</h2>
          </header>
          <main className="p-6 space-y-4 overflow-y-auto">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Title</label>
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="form-input" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Content</label>
              <textarea value={content} onChange={e => setContent(e.target.value)} rows={5} className="form-input" required></textarea>
            </div>
            <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Audience</label>
                <div className="flex space-x-4">
                    <label className="flex items-center"><input type="radio" name="target" value="all" checked={target === 'all'} onChange={() => setTarget('all')} className="mr-2" /> All Employees</label>
                    <label className="flex items-center"><input type="radio" name="target" value="specific" checked={target === 'specific'} onChange={() => setTarget('specific')} className="mr-2" /> Specific Employees</label>
                </div>
            </div>
            {target === 'specific' && (
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Select Employees</label>
                    <select
                        multiple
                        value={targetUserIds}
                        onChange={e => setTargetUserIds(Array.from(e.target.selectedOptions, option => option.value))}
                        className="form-input h-32"
                    >
                       {employeeUsers.map(user => (
                           <option key={user.id} value={user.id}>{user.name}</option>
                       ))}
                    </select>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Hold Ctrl/Cmd to select multiple users.</p>
                </div>
            )}
          </main>
          <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-3">
            <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-transparent rounded-lg hover:bg-gray-200 dark:text-gray-200 dark:hover:bg-gray-600">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600">Send Announcement</button>
          </footer>
        </form>
      </div>
    </div>
  );
};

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
      .dark .form-input option, .dark .form-input optgroup {
          background-color: #334155;
          color: #E5E7EB;
      }
    `;
    document.head.appendChild(styleElement);
}

export default CreateAnnouncementModal;
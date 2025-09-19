import React, { useState, useEffect } from 'react';
import { User, UserFile } from '../types';

interface NewSignatureRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (document: UserFile, signeeIds: string[], message: string) => void;
  currentUser: User;
  allUsers: User[];
}

const NewSignatureRequestModal: React.FC<NewSignatureRequestModalProps> = ({ isOpen, onClose, onSave, currentUser, allUsers }) => {
  const [show, setShow] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<File | null>(null);
  const [signeeIds, setSigneeIds] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const otherUsers = allUsers.filter(u => u.id !== currentUser.id);

  useEffect(() => {
    if (isOpen) {
      setShow(true);
    } else {
      setShow(false);
    }
  }, [isOpen]);

  const resetForm = () => {
    setSelectedDoc(null);
    setSigneeIds([]);
    setMessage('');
  };

  const handleClose = () => {
    setShow(false);
    setTimeout(() => {
      resetForm();
      onClose();
    }, 300);
  };
  
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files.length > 0) {
          setSelectedDoc(e.target.files[0]);
      }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDoc || signeeIds.length === 0) {
      alert('Please select a document and at least one signee.');
      return;
    }
    const document: UserFile = {
        id: `doc-${Date.now()}`,
        name: selectedDoc.name,
        type: selectedDoc.type,
        size: `${(selectedDoc.size / 1024).toFixed(1)} KB`,
        url: '#', // Mock URL
        folderId: null
    };
    onSave(document, signeeIds, message);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
        <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
          <form onSubmit={handleSubmit}>
            <header className="p-4 border-b dark:border-gray-700"><h2 className="text-xl font-bold dark:text-gray-200">New Signature Request</h2></header>
            <main className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Document to Sign</label>
                <div className="w-full p-3 text-left border-2 border-dashed dark:border-gray-600 rounded-lg">
                    {selectedDoc ? (
                         <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                            <FileIcon type={selectedDoc.type} /> {selectedDoc.name}
                        </div>
                    ) : (
                         <input type="file" accept="application/pdf" onChange={handleFileSelect} className="text-sm dark:text-gray-300" />
                    )}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Request Signature From</label>
                <select multiple value={signeeIds} onChange={e => setSigneeIds(Array.from(e.target.selectedOptions, opt => opt.value))} className="form-input h-24">
                  {otherUsers.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
                </select>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Hold Ctrl/Cmd to select multiple users.</p>
              </div>
               <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Message (Optional)</label>
                <textarea value={message} onChange={e => setMessage(e.target.value)} rows={2} placeholder="Add a message for the signers..." className="form-input" />
              </div>
            </main>
            <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t dark:border-gray-700">
              <button type="button" onClick={handleClose} className="btn-secondary">Cancel</button>
              <button type="submit" className="btn-primary">Send Request</button>
            </footer>
          </form>
        </div>
        <style>{`
          .form-input { width: 100%; padding: 0.5rem 0.75rem; border-radius: 0.5rem; outline: none; background-color: white; border: 1px solid #D1D5DB; }
          .dark .form-input { background-color: #374151; border-color: #4B5563; color: #E5E7EB; }
          .dark .form-input option { background-color: #374151; }
          .form-input:focus { box-shadow: 0 0 0 2px #3b82f6; border-color: #3b82f6; }
          .btn-primary { padding: 0.5rem 1rem; border-radius: 0.5rem; background-color: #0ea5e9; color: white; font-weight: 600; }
          .btn-primary:hover { background-color: #0284c7; }
          .btn-secondary { padding: 0.5rem 1rem; border-radius: 0.5rem; background-color: #e5e7eb; font-weight: 600; }
          .dark .btn-secondary { background-color: #4b5563; color: #e5e7eb; }
          .btn-secondary:hover { background-color: #d1d5db; }
          .dark .btn-secondary:hover { background-color: #6b7280; }
        `}</style>
      </div>
    </>
  );
};

const FileIcon: React.FC<{ type: string }> = ({ type }) => {
  if (type.includes('pdf')) return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
  return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
};

export default NewSignatureRequestModal;
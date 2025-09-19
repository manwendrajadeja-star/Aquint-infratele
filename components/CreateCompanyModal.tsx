import React, { useState, useEffect } from 'react';
import { Company } from '../types';

interface CreateCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string, plan: Company['plan'], adminEmail: string) => void;
}

const CreateCompanyModal: React.FC<CreateCompanyModalProps> = ({ isOpen, onClose, onSave }) => {
  const [name, setName] = useState('');
  const [plan, setPlan] = useState<Company['plan']>('basic');
  const [adminEmail, setAdminEmail] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setShow(true));
    } else {
      setShow(false);
    }
  }, [isOpen]);

  const resetForm = () => {
    setName('');
    setPlan('basic');
    setAdminEmail('');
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
    if (!name.trim() || !adminEmail.trim()) {
      alert('Please fill in all required fields.');
      return;
    }
    onSave(name, plan, adminEmail);
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <header className="p-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">Create New Company</h2>
          </header>

          <main className="p-6 space-y-4">
            <FormRow label="Company Name">
              <input type="text" value={name} onChange={e => setName(e.target.value)} className="form-input" required />
            </FormRow>
            <FormRow label="Subscription Plan">
              <select value={plan} onChange={e => setPlan(e.target.value as Company['plan'])} className="form-input">
                <option value="basic">Basic</option>
                <option value="pro">Pro</option>
                <option value="enterprise">Enterprise</option>
              </select>
            </FormRow>
            <FormRow label="Initial Admin Email">
              <input type="email" value={adminEmail} onChange={e => setAdminEmail(e.target.value)} className="form-input" required placeholder="admin@company.com" />
            </FormRow>
          </main>
          
          <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
            <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-transparent rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all transform active:scale-95">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-all transform active:scale-95">
              Create Company
            </button>
          </footer>
        </form>
      </div>
       <style>{`
          .form-input {
              width: 100%;
              padding: 0.5rem 0.75rem;
              border-radius: 0.5rem;
              outline: none;
              background-color: transparent;
          }
          .form-input {
              border: 1px solid #D1D5DB; /* light mode border */
              color: #111827;
          }
          .dark .form-input {
              border-color: #4B5563; /* dark mode border */
              color: #E5E7EB; /* dark mode text */
          }
          .form-input:focus {
              box-shadow: 0 0 0 1px #0ea5e9;
              border-color: #0ea5e9;
          }
          .dark .form-input option {
              background-color: #334155;
              color: #E5E7EB;
          }
      `}</style>
    </div>
  );
};

const FormRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
        {children}
    </div>
);

export default CreateCompanyModal;

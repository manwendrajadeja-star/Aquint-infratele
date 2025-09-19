import React, { useState, useEffect } from 'react';
import { User, FormField, Company, Role } from '../types';

interface UserFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: User) => void;
  userToEdit: User | null;
  customFieldsConfig: FormField[];
  companies: Company[];
}

const UserFormModal: React.FC<UserFormModalProps> = ({ isOpen, onClose, onSave, userToEdit, customFieldsConfig, companies }) => {
  const [formData, setFormData] = useState<Omit<User, 'id' | 'avatar'>>({
    name: '',
    employeeId: '',
    email: '',
    phone: '',
    // FIX: Used Role enum member instead of string literal 'employee'.
    role: Role.MEMBER,
    department: '',
    password: '',
    customFields: {},
    companyIds: [],
  });

  const [step, setStep] = useState<'form' | 'success'>('form');
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
        requestAnimationFrame(() => setShow(true));
        setStep('form');
        
        const initialCustomFields: { [key: string]: string } = {};
        customFieldsConfig.forEach(field => {
            initialCustomFields[field.label] = userToEdit?.customFields[field.label] || '';
        });

        if (userToEdit) {
            setFormData({ ...userToEdit, customFields: initialCustomFields });
        } else {
            setFormData({
                name: '',
                employeeId: '',
                email: '',
                phone: '',
                // FIX: Used Role enum member instead of string literal 'employee'.
                role: Role.MEMBER,
                department: '',
                password: '',
                customFields: initialCustomFields,
                companyIds: [],
            });
        }
    } else {
        setShow(false);
    }
  }, [userToEdit, isOpen, customFieldsConfig]);
  
  const resetAndClose = () => {
    setShow(false);
    setTimeout(() => {
        setGeneratedPassword('');
        onClose();
    }, 300); // Wait for animation
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };
  
  const handleCompanyChange = (companyId: string) => {
      setFormData(prev => {
          const currentCompanyIds = prev.companyIds || [];
          const newCompanyIds = currentCompanyIds.includes(companyId)
            ? currentCompanyIds.filter(id => id !== companyId)
            : [...currentCompanyIds, companyId];
          return { ...prev, companyIds: newCompanyIds };
      });
  };

  const handleCustomFieldChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
        ...prev,
        customFields: {
            ...prev.customFields,
            [name]: value,
        }
    }));
  };
  
  const generatePassword = () => {
    const length = 12;
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()";
    let retVal = "";
    for (let i = 0, n = charset.length; i < length; ++i) {
        retVal += charset.charAt(Math.floor(Math.random() * n));
    }
    return retVal;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim()) {
        alert('Please fill in at least Name and Email.');
        return;
    }
    
    let finalPassword = formData.password;
    if (!userToEdit) {
        finalPassword = generatePassword();
        setGeneratedPassword(finalPassword);
    }

    const userToSave: User = {
      ...formData,
      id: userToEdit?.id || '',
      avatar: userToEdit?.avatar || `https://picsum.photos/seed/${formData.name.split(' ')[0] || 'new'}/40/40`,
      password: finalPassword,
    };

    onSave(userToSave);

    if (!userToEdit) {
        setStep('success');
    } else {
        resetAndClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={resetAndClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
        {step === 'form' ? (
          <form onSubmit={handleSubmit}>
            <header className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">{userToEdit ? 'Edit User' : 'Add New User'}</h2>
            </header>

            <main className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <FormRow label="Full Name">
                <input type="text" name="name" value={formData.name} onChange={handleChange} className="form-input" required />
              </FormRow>
              <FormRow label="Employee ID">
                <input type="text" name="employeeId" value={formData.employeeId} onChange={handleChange} className="form-input" />
              </FormRow>
              <FormRow label="Email Address">
                <input type="email" name="email" value={formData.email} onChange={handleChange} className="form-input" required />
              </FormRow>
              
              <FormRow label="Phone Number">
                <input type="tel" name="phone" value={formData.phone} onChange={handleChange} className="form-input" />
              </FormRow>
              <FormRow label="Department">
                <input type="text" name="department" value={formData.department} onChange={handleChange} className="form-input" />
              </FormRow>
              <FormRow label="Role">
                {/* FIX: Used Role enum members for option values. */}
                <select name="role" value={formData.role} onChange={handleChange} className="form-input">
                  <option value={Role.MEMBER}>Employee</option>
                  <option value={Role.COMPANY_ADMIN}>Admin</option>
                </select>
              </FormRow>

              <FormRow label="Company Access">
                <div className="space-y-2 max-h-32 overflow-y-auto p-2 border dark:border-gray-600 rounded-md bg-white dark:bg-slate-900">
                    {companies.map(company => (
                        <label key={company.id} className="flex items-center space-x-2 text-sm text-gray-700 dark:text-gray-300 p-1 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700">
                            <input
                                type="checkbox"
                                checked={formData.companyIds.includes(company.id)}
                                onChange={() => handleCompanyChange(company.id)}
                                className="h-4 w-4 rounded text-sky-600 focus:ring-sky-500"
                            />
                            <span>{company.name}</span>
                        </label>
                    ))}
                </div>
              </FormRow>
              
              {customFieldsConfig.length > 0 && <hr className="my-4 dark:border-gray-600"/>}
              {customFieldsConfig.map(field => (
                  <FormRow key={field.id} label={field.label}>
                      <input type="text" name={field.label} value={formData.customFields[field.label] || ''} onChange={handleCustomFieldChange} className="form-input" required={field.required} />
                  </FormRow>
              ))}

            </main>
            
            <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3">
              <button type="button" onClick={resetAndClose} className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 bg-transparent rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all transform active:scale-95">
                Cancel
              </button>
              <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-all transform active:scale-95">
                {userToEdit ? 'Save Changes' : 'Add User'}
              </button>
            </footer>
          </form>
        ) : (
          <div>
              <header className="p-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-green-600 dark:text-green-400">User Added Successfully!</h2>
              </header>
              <main className="p-6 space-y-4 text-center">
                  <p className="text-gray-700 dark:text-gray-300">Please provide the following login details to the new user.</p>
                  <div className="bg-gray-100 dark:bg-slate-700 p-4 rounded-lg space-y-2 text-left">
                    <p><span className="font-semibold text-gray-600 dark:text-gray-400">Email:</span> {formData.email}</p>
                    <p><span className="font-semibold text-gray-600 dark:text-gray-400">Password:</span> <strong className="text-gray-900 dark:text-white">{generatedPassword}</strong></p>
                  </div>
                   <p className="text-xs text-red-500 dark:text-red-400">This password will not be shown again. Please copy it now.</p>
              </main>
              <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-gray-700 flex justify-end">
                  <button type="button" onClick={resetAndClose} className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600 transition-all transform active:scale-95">
                    Done
                  </button>
              </footer>
          </div>
        )}
      </div>
    </div>
  );
};

const FormRow: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
    <div>
        <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">{label}</label>
        {children}
    </div>
);

// Add a shared style for form inputs
const styles = `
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
`;
if (!document.getElementById('form-input-styles')) {
    const styleElement = document.createElement('style');
    styleElement.id = 'form-input-styles';
    styleElement.innerHTML = styles;
    document.head.appendChild(styleElement);
}

export default UserFormModal;
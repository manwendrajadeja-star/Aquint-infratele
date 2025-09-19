import React, { useState, useRef, useEffect } from 'react';
import { User, FormField } from '../types';

interface ProfileProps {
  currentUser: User;
  onSaveUser: (user: User) => void;
  customFieldsConfig: FormField[];
}

const Profile: React.FC<ProfileProps> = ({ currentUser, onSaveUser, customFieldsConfig }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(currentUser);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFormData(currentUser);
  }, [currentUser]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setAvatarPreview(result);
        setFormData(prev => ({ ...prev, avatar: result }));
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleCustomFieldChange = (label: string, value: string) => {
    setFormData(prev => ({
        ...prev,
        customFields: {
            ...prev.customFields,
            [label]: value
        }
    }));
  };

  const handleSave = () => {
    onSaveUser(formData);
    setIsEditing(false);
    setAvatarPreview(null); // Clear preview after saving
  };
  
  const handleCancel = () => {
    setFormData(currentUser);
    setIsEditing(false);
    setAvatarPreview(null);
  };

  const renderDetail = (label: string, value: string | undefined) => (
    <div className="py-3 sm:grid sm:grid-cols-3 sm:gap-4">
      <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm text-gray-900 dark:text-gray-100 sm:mt-0 sm:col-span-2">{value || '-'}</dd>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200 mb-6">My Profile</h2>
      
      <div className="bg-white dark:bg-slate-800 shadow-sm rounded-lg">
        <div className="p-6 flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-6">
          <div className="relative">
            <img
              className="w-24 h-24 rounded-full object-cover ring-4 ring-sky-200 dark:ring-sky-500/50"
              src={avatarPreview || currentUser.avatar}
              alt={currentUser.name}
            />
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 bg-white dark:bg-slate-700 p-1.5 rounded-full shadow-md hover:bg-gray-100 dark:hover:bg-slate-600 transition-colors"
              aria-label="Change profile picture"
            >
              <CameraIcon />
            </button>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100">{currentUser.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{currentUser.department} - {currentUser.role}</p>
          </div>
        </div>

        <div className="border-t border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex justify-between items-center">
            <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-300">Personal Information</h4>
            {!isEditing && (
              <button onClick={() => setIsEditing(true)} className="text-sm font-medium text-sky-600 dark:text-sky-400 hover:underline">Edit</button>
            )}
          </div>
          
          {isEditing ? (
            <div className="mt-4 space-y-4">
                <EditField label="Full Name" name="name" value={formData.name} onChange={handleChange} />
                <EditField label="Phone" name="phone" value={formData.phone} onChange={handleChange} />
                <EditField label="Department" name="department" value={formData.department} onChange={handleChange} />
                {customFieldsConfig.map(field => (
                    <EditField 
                        key={field.id}
                        label={field.label}
                        name={field.label}
                        value={formData.customFields[field.label] || ''}
                        onChange={(e) => handleCustomFieldChange(field.label, e.target.value)}
                    />
                ))}
                 <div className="flex justify-end space-x-2 pt-4">
                    <button onClick={handleCancel} className="px-4 py-2 text-sm font-semibold bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-sky-500 text-white rounded-lg hover:bg-sky-600">Save Changes</button>
                </div>
            </div>
          ) : (
             <dl className="mt-2 divide-y divide-gray-200 dark:divide-gray-700">
                {renderDetail("Full Name", currentUser.name)}
                {renderDetail("Email Address", currentUser.email)}
                {renderDetail("Phone", currentUser.phone)}
                {renderDetail("Employee ID", currentUser.employeeId)}
                {renderDetail("Department", currentUser.department)}
                {renderDetail("Role", currentUser.role)}
                {customFieldsConfig.map(field => (
                    renderDetail(field.label, currentUser.customFields[field.label])
                ))}
            </dl>
          )}
        </div>
      </div>
    </div>
  );
};

const CameraIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600 dark:text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

const EditField: React.FC<{ label: string; name: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ label, name, value, onChange }) => (
    <div className="sm:grid sm:grid-cols-3 sm:gap-4 sm:items-center">
        <label htmlFor={name} className="block text-sm font-medium text-gray-500 dark:text-gray-400">{label}</label>
        <div className="mt-1 sm:mt-0 sm:col-span-2">
            <input type="text" name={name} id={name} value={value} onChange={onChange} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-1 focus:ring-sky-500 bg-gray-50 dark:bg-slate-700 dark:text-gray-200 text-sm" />
        </div>
    </div>
);

export default Profile;

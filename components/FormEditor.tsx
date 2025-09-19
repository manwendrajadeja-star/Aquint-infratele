import React, { useState } from 'react';
import { User, CustomForm, CustomFormField, CustomFormFieldType } from '../types';

interface FormEditorProps {
    formToEdit: CustomForm | null;
    onSave: (form: Omit<CustomForm, 'id'>) => void;
    onCancel: () => void;
    currentUser: User;
    companyId: string;
}

const FormEditor: React.FC<FormEditorProps> = ({ formToEdit, onSave, onCancel, currentUser, companyId }) => {
    const [title, setTitle] = useState(formToEdit?.title || '');
    const [description, setDescription] = useState(formToEdit?.description || '');
    const [fields, setFields] = useState<CustomFormField[]>(formToEdit?.fields || []);

    const addField = () => {
        const newField: CustomFormField = {
            id: `field-${Date.now()}`,
            label: '',
            type: CustomFormFieldType.TEXT,
            required: false,
            options: [],
        };
        setFields([...fields, newField]);
    };

    const updateField = (index: number, updatedField: Partial<CustomFormField>) => {
        const newFields = [...fields];
        newFields[index] = { ...newFields[index], ...updatedField };
        setFields(newFields);
    };

    const removeField = (index: number) => {
        setFields(fields.filter((_, i) => i !== index));
    };

    const handleSave = () => {
        if (!title.trim()) {
            alert('Please provide a title for the form.');
            return;
        }
        onSave({
            companyId,
            title,
            description,
            fields: fields.filter(f => f.label.trim() !== ''),
            responses: formToEdit?.responses || [],
            createdBy: formToEdit?.createdBy || currentUser,
            createdAt: formToEdit?.createdAt || new Date(),
        });
    };

    return (
        <div className="space-y-6">
            <header>
                <button onClick={onCancel} className="flex items-center text-sm text-sky-600 dark:text-sky-400 font-semibold hover:underline mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Back to All Forms
                </button>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">
                    {formToEdit ? 'Edit Form' : 'Create New Form'}
                </h2>
            </header>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-sm border dark:border-slate-700 space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Form Title</label>
                    <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g., IT Support Request" className="mt-1 form-input text-lg font-semibold" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} rows={2} placeholder="Add a short description for your form" className="mt-1 form-input" />
                </div>
            </div>

            <div className="space-y-4">
                {fields.map((field, index) => (
                    <div key={field.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border dark:border-slate-700 space-y-3">
                        <div className="flex justify-between items-center">
                            <h4 className="font-semibold text-gray-700 dark:text-gray-300">Field {index + 1}</h4>
                            <button onClick={() => removeField(index)} className="text-red-500 hover:text-red-700 text-sm font-medium">Remove</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input type="text" value={field.label} onChange={e => updateField(index, { label: e.target.value })} placeholder="Field Label / Question" className="form-input md:col-span-1" />
                            <select value={field.type} onChange={e => updateField(index, { type: e.target.value as CustomFormFieldType, options: [] })} className="form-input md:col-span-1">
                                {Object.values(CustomFormFieldType).map(type => <option key={type} value={type}>{type}</option>)}
                            </select>
                        </div>
                        {(field.type === CustomFormFieldType.SELECT || field.type === CustomFormFieldType.RADIO || field.type === CustomFormFieldType.CHECKBOX) && (
                            <textarea value={field.options?.join('\n')} onChange={e => updateField(index, { options: e.target.value.split('\n') })} rows={3} placeholder="Enter one option per line" className="form-input" />
                        )}
                        <div className="flex items-center">
                            <input id={`required-${index}`} type="checkbox" checked={field.required} onChange={e => updateField(index, { required: e.target.checked })} className="h-4 w-4 rounded mr-2" />
                            <label htmlFor={`required-${index}`} className="text-sm font-medium text-gray-700 dark:text-gray-300">Required</label>
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                 <button onClick={addField} className="w-full sm:w-auto text-center text-sm font-semibold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-500/10 p-2 rounded-md border border-dashed border-sky-400 dark:border-sky-700 hover:bg-sky-100 dark:hover:bg-sky-500/20">+ Add Field</button>
                <div className="flex gap-2">
                    <button onClick={onCancel} className="px-4 py-2 text-sm font-semibold bg-gray-200 dark:bg-gray-600 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-500">Cancel</button>
                    <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-sky-500 text-white rounded-lg hover:bg-sky-600">Save Form</button>
                </div>
            </div>
            <style>{`
              .form-input { width: 100%; padding: 0.5rem 0.75rem; border-radius: 0.5rem; outline: none; background-color: white; border: 1px solid #D1D5DB; }
              .dark .form-input { background-color: #374151; border-color: #4B5563; color: #E5E7EB; }
              .dark .form-input option { background-color: #374151; }
              .form-input:focus { box-shadow: 0 0 0 1px #0ea5e9; border-color: #0ea5e9; }
            `}</style>
        </div>
    );
};

export default FormEditor;

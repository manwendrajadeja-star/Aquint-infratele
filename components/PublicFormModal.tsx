import React, { useState, useEffect } from 'react';
import { CustomForm, FormResponse, CustomFormField, CustomFormFieldType } from '../types';

interface PublicFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    form: CustomForm | null;
    onSubmit: (formId: string, responseData: FormResponse['responseData']) => void;
}

const PublicFormModal: React.FC<PublicFormModalProps> = ({ isOpen, onClose, form, onSubmit }) => {
    const [show, setShow] = useState(false);
    const [responses, setResponses] = useState<FormResponse['responseData']>({});

    useEffect(() => {
        if (isOpen) {
            setShow(true);
            setResponses({}); // Reset responses when opening
        } else {
            setShow(false);
        }
    }, [isOpen]);

    const handleInputChange = (fieldId: string, value: string | boolean | string[]) => {
        setResponses(prev => ({ ...prev, [fieldId]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!form) return;
        // Basic validation for required fields
        for (const field of form.fields) {
            if (field.required && !responses[field.id]) {
                alert(`Please fill out the required field: "${field.label}"`);
                return;
            }
             if (field.required && field.type === CustomFormFieldType.CHECKBOX && (responses[field.id] as string[]).length === 0) {
                 alert(`Please select at least one option for: "${field.label}"`);
                 return;
             }
        }
        onSubmit(form.id, responses);
    };

    if (!isOpen || !form) return null;

    return (
         <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={onClose}>
            <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b dark:border-gray-700">
                    <h2 className="text-xl font-bold dark:text-gray-200">{form.title}</h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{form.description}</p>
                </header>
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
                    <main className="p-6 space-y-6">
                        {form.fields.map(field => (
                            <div key={field.id}>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    {field.label} {field.required && <span className="text-red-500">*</span>}
                                </label>
                                <FormFieldInput field={field} value={responses[field.id]} onChange={handleInputChange} />
                            </div>
                        ))}
                    </main>
                     <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t dark:border-gray-700">
                        <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600">Submit</button>
                    </footer>
                </form>
            </div>
            <style>{`
              .form-input { width: 100%; padding: 0.5rem 0.75rem; border-radius: 0.5rem; outline: none; background-color: white; border: 1px solid #D1D5DB; }
              .dark .form-input { background-color: #374151; border-color: #4B5563; color: #E5E7EB; }
              .form-input:focus { box-shadow: 0 0 0 1px #0ea5e9; border-color: #0ea5e9; }
            `}</style>
        </div>
    );
};

const FormFieldInput: React.FC<{
    field: CustomFormField;
    value: any;
    onChange: (fieldId: string, value: any) => void;
}> = ({ field, value, onChange }) => {
    switch(field.type) {
        case CustomFormFieldType.TEXTAREA:
            return <textarea value={value || ''} onChange={e => onChange(field.id, e.target.value)} className="form-input" rows={4} />;
        case CustomFormFieldType.SELECT:
            return <select value={value || ''} onChange={e => onChange(field.id, e.target.value)} className="form-input"><option value="">Select an option...</option>{field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}</select>;
        case CustomFormFieldType.RADIO:
            return <div className="space-y-2">{field.options?.map(opt => <label key={opt} className="flex items-center"><input type="radio" name={field.id} value={opt} checked={value === opt} onChange={e => onChange(field.id, e.target.value)} className="mr-2" />{opt}</label>)}</div>;
        case CustomFormFieldType.CHECKBOX:
            return <div className="space-y-2">{field.options?.map(opt => <label key={opt} className="flex items-center"><input type="checkbox" value={opt} checked={value?.includes(opt)} onChange={e => { const current = value || []; const newValue = e.target.checked ? [...current, opt] : current.filter((i: string) => i !== opt); onChange(field.id, newValue); }} className="mr-2" />{opt}</label>)}</div>;
        default:
            return <input type={field.type.toLowerCase()} value={value || ''} onChange={e => onChange(field.id, e.target.value)} className="form-input" />;
    }
};

export default PublicFormModal;

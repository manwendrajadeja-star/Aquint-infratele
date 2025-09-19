import React, { useState } from 'react';
import { User, CustomForm, FormResponse } from '../types';
import FormEditor from './FormEditor';
import FormResponses from './FormResponses';
import ShareFormModal from './ShareFormModal';
import PublicFormModal from './PublicFormModal';

interface FormsProps {
    currentUser: User;
    customForms: CustomForm[];
    onUpdateForms: (forms: CustomForm[]) => void;
    companyId: string;
}

const Forms: React.FC<FormsProps> = ({ currentUser, customForms, onUpdateForms, companyId }) => {
    type View = 'list' | 'editor' | 'responses';
    const [view, setView] = useState<View>('list');
    const [selectedForm, setSelectedForm] = useState<CustomForm | null>(null);
    const [isShareModalOpen, setIsShareModalOpen] = useState(false);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

    const handleCreateNew = () => {
        setSelectedForm(null);
        setView('editor');
    };

    const handleEdit = (form: CustomForm) => {
        setSelectedForm(form);
        setView('editor');
    };
    
    const handleViewResponses = (form: CustomForm) => {
        setSelectedForm(form);
        setView('responses');
    };
    
    const handleSaveForm = (formToSave: Omit<CustomForm, 'id'>) => {
        if (selectedForm) { // Update
            const updatedForm = { ...selectedForm, ...formToSave };
            onUpdateForms(customForms.map(f => f.id === selectedForm.id ? updatedForm : f));
        } else { // Create
            const newForm: CustomForm = {
                id: `form-${Date.now()}`,
                ...formToSave,
            };
            onUpdateForms([newForm, ...customForms]);
        }
        setView('list');
        setSelectedForm(null);
    };

    const handleDeleteForm = (formId: string) => {
        if (window.confirm('Are you sure you want to delete this form and all its responses? This action cannot be undone.')) {
            onUpdateForms(customForms.filter(f => f.id !== formId));
        }
    };
    
    const handleShare = (form: CustomForm) => {
        setSelectedForm(form);
        setIsShareModalOpen(true);
    };
    
    const handlePreview = (form: CustomForm) => {
        setSelectedForm(form);
        setIsPreviewModalOpen(true);
    };

    const handleFormSubmit = (formId: string, responseData: FormResponse['responseData']) => {
        const newResponse: FormResponse = {
            id: `resp-${Date.now()}`,
            submittedAt: new Date(),
            responseData,
        };
        const updatedForms = customForms.map(form => {
            if (form.id === formId) {
                return { ...form, responses: [...form.responses, newResponse] };
            }
            return form;
        });
        onUpdateForms(updatedForms);
        alert('Your response has been submitted!');
        setIsPreviewModalOpen(false);
    };

    if (view === 'editor') {
        return <FormEditor formToEdit={selectedForm} onSave={handleSaveForm} onCancel={() => setView('list')} currentUser={currentUser} companyId={companyId} />;
    }
    
    if (view === 'responses' && selectedForm) {
        return <FormResponses form={selectedForm} onBack={() => setView('list')} />;
    }

    return (
        <>
            <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">Forms</h2>
                    <button onClick={handleCreateNew} className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-colors w-full sm:w-auto">
                        + Create Form
                    </button>
                </div>
                
                {customForms.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {customForms.map(form => (
                            <div key={form.id} className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border dark:border-slate-700 flex flex-col">
                                <div className="p-4 flex-1">
                                    <h3 className="font-bold text-lg text-gray-800 dark:text-gray-200">{form.title}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{form.description}</p>
                                    <div className="mt-3 text-xs text-gray-400 dark:text-gray-500">
                                        <span>{form.responses.length} responses</span> | <span>Created on {new Date(form.createdAt).toLocaleDateString()}</span>
                                    </div>
                                </div>
                                <div className="p-2 border-t dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 flex items-center justify-between text-sm font-medium">
                                     <button onClick={() => handleViewResponses(form)} className="text-sky-600 dark:text-sky-400 hover:underline">View Responses</button>
                                     <div className="flex items-center gap-2">
                                        <button onClick={() => handlePreview(form)} className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-md" title="Preview Form"><EyeIcon /></button>
                                        <button onClick={() => handleShare(form)} className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-md" title="Share Form"><ShareIcon /></button>
                                        <button onClick={() => handleEdit(form)} className="p-1.5 hover:bg-gray-200 dark:hover:bg-slate-600 rounded-md" title="Edit Form"><PencilIcon /></button>
                                        <button onClick={() => handleDeleteForm(form.id)} className="p-1.5 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500 rounded-md" title="Delete Form"><TrashIcon /></button>
                                     </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                     <div className="text-center py-16 border-2 border-dashed dark:border-slate-700 rounded-lg">
                        <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">No forms created yet.</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-2">Get started by creating your first form to collect data.</p>
                        <button onClick={handleCreateNew} className="mt-4 bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-colors">
                            Create a Form
                        </button>
                    </div>
                )}
            </div>
            
            <ShareFormModal isOpen={isShareModalOpen} onClose={() => setIsShareModalOpen(false)} form={selectedForm} />
            <PublicFormModal isOpen={isPreviewModalOpen} onClose={() => setIsPreviewModalOpen(false)} form={selectedForm} onSubmit={handleFormSubmit} />
        </>
    );
};

const EyeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>;
const ShareIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12s-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.368a3 3 0 105.367 2.684 3 3 0 00-5.367-2.684z" /></svg>;
const PencilIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>;
const TrashIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;

export default Forms;

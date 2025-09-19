import React from 'react';
import { CustomForm } from '../types';

interface FormResponsesProps {
    form: CustomForm;
    onBack: () => void;
}

const exportToCSV = (form: CustomForm) => {
    if (!form.responses || form.responses.length === 0) {
        alert("No responses to export.");
        return;
    }

    const headers = ['SubmittedAt', ...form.fields.map(f => f.label)];
    const rows = form.responses.map(response => {
        const rowData = [
            new Date(response.submittedAt).toLocaleString(),
            ...form.fields.map(field => {
                const value = response.responseData[field.id];
                if (Array.isArray(value)) return `"${value.join(', ')}"`;
                return `"${String(value || '').replace(/"/g, '""')}"`;
            })
        ];
        return rowData.join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    const fileName = `${form.title.replace(/ /g, '_')}_responses.csv`;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

const FormResponses: React.FC<FormResponsesProps> = ({ form, onBack }) => {
    return (
        <div className="space-y-6">
            <header>
                <button onClick={onBack} className="flex items-center text-sm text-sky-600 dark:text-sky-400 font-semibold hover:underline mb-4">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    Back to All Forms
                </button>
                 <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">{form.title} - Responses</h2>
                        <p className="text-gray-500 dark:text-gray-400 mt-1">{form.responses.length} total submissions</p>
                    </div>
                    <button onClick={() => exportToCSV(form)} className="bg-green-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-green-600 transition-colors w-full sm:w-auto">
                        Export to CSV
                    </button>
                </div>
            </header>

            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm overflow-hidden border dark:border-slate-700">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-gray-600 dark:text-gray-400">
                        <thead className="text-xs text-gray-700 dark:text-gray-300 uppercase bg-gray-50 dark:bg-slate-700">
                            <tr>
                                <th scope="col" className="px-6 py-3">Submitted At</th>
                                {form.fields.map(field => (
                                    <th key={field.id} scope="col" className="px-6 py-3">{field.label}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {form.responses.map(response => (
                                <tr key={response.id} className="bg-white dark:bg-slate-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-slate-700/60">
                                    <td className="px-6 py-4 whitespace-nowrap">{new Date(response.submittedAt).toLocaleString()}</td>
                                    {form.fields.map(field => (
                                        <td key={field.id} className="px-6 py-4">
                                            {Array.isArray(response.responseData[field.id])
                                                ? (response.responseData[field.id] as string[]).join(', ')
                                                : String(response.responseData[field.id] || '')
                                            }
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                     {form.responses.length === 0 && (
                        <p className="text-center py-8 text-gray-500 dark:text-gray-400">No responses have been submitted yet.</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FormResponses;

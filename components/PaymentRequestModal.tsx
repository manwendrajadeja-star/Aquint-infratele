import React, { useState, useEffect } from 'react';
import { Attachment, ApprovalWorkflow, FormField, FormFieldType } from '../types';

interface ApprovalRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (workflowId: string, data: {
    amount?: number;
    reason: string;
    vendor?: string;
    attachments?: Attachment[];
    customFields?: { [key: string]: any; };
  }) => void;
  workflows: ApprovalWorkflow[];
  customFieldsConfig: FormField[];
}

const ApprovalRequestModal: React.FC<ApprovalRequestModalProps> = ({ isOpen, onClose, onSave, workflows, customFieldsConfig }) => {
  const [workflowId, setWorkflowId] = useState<string>('');
  const [amount, setAmount] = useState<number | ''>('');
  const [reason, setReason] = useState('');
  const [vendor, setVendor] = useState('');
  const [customFields, setCustomFields] = useState<{ [key: string]: any }>({});

  useEffect(() => {
      if (isOpen) {
          if (workflows.length > 0 && !workflowId) {
            setWorkflowId(workflows[0].id);
          }
          const initialCustomFields: { [key: string]: any } = {};
          customFieldsConfig.forEach(field => {
              initialCustomFields[field.label] = '';
          });
          setCustomFields(initialCustomFields);
      }
  }, [isOpen, workflows, customFieldsConfig, workflowId]);
  
  const resetForm = () => {
    setWorkflowId(workflows[0]?.id || '');
    setAmount('');
    setReason('');
    setVendor('');
    setCustomFields({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workflowId || !reason.trim()) {
        alert('Please fill in all required fields.');
        return;
    }
    const selectedWorkflow = workflows.find(w => w.id === workflowId);
    if (selectedWorkflow?.name.toLowerCase().includes('payment') && !amount) {
        alert('Amount is required for a Payment Request.');
        return;
    }

    onSave(workflowId, { amount: Number(amount) || undefined, reason, vendor, customFields });
    resetForm();
  };
  
  const handleCustomFieldChange = (label: string, value: any) => {
    setCustomFields(prev => ({ ...prev, [label]: value }));
  };

  if (!isOpen) return null;
  
  const selectedWorkflow = workflows.find(w => w.id === workflowId);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md transform transition-all" onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <header className="p-4 border-b">
            <h2 className="text-xl font-bold text-gray-800">New Approval Request</h2>
          </header>
          <main className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Request Type</label>
              <select value={workflowId} onChange={e => setWorkflowId(e.target.value)} className="form-input">
                {workflows.map(wf => (
                  <option key={wf.id} value={wf.id}>{wf.name}</option>
                ))}
              </select>
            </div>

            {selectedWorkflow?.name.toLowerCase().includes('payment') && (
              <>
                 <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Amount (₹)</label>
                  <input type="number" value={amount} onChange={e => setAmount(Number(e.target.value))} className="form-input" placeholder="e.g., 5000" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Vendor (Optional)</label>
                  <input type="text" value={vendor} onChange={e => setVendor(e.target.value)} className="form-input" placeholder="e.g., Amazon Business" />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Reason / Description</label>
              <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} className="form-input" required placeholder="Provide details for your request..."></textarea>
            </div>
            
            {customFieldsConfig.map(field => (
                 <div key={field.id}>
                     <label className="block text-sm font-medium text-gray-600 mb-1">{field.label}{field.required && <span className="text-red-500">*</span>}</label>
                     <input type={field.type.toLowerCase()} value={customFields[field.label] || ''} onChange={(e) => handleCustomFieldChange(field.label, e.target.value)} className="form-input" required={field.required} />
                 </div>
             ))}

            <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Attachments (Optional)</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                        <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                        <p className="text-xs text-gray-500">PNG, JPG, PDF up to 10MB</p>
                    </div>
                </div>
            </div>
          </main>
          <footer className="p-4 bg-gray-50 flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-transparent rounded-lg hover:bg-gray-200">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600">Submit for Approval</button>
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
          border: 1px solid #D1D5DB;
          border-radius: 0.5rem;
          outline: none;
      }
      .form-input:focus {
          box-shadow: 0 0 0 1px #0ea5e9;
          border-color: #0ea5e9;
      }
    `;
    document.head.appendChild(styleElement);
}

const ApprovalRequestModalExport = ApprovalRequestModal;
export default ApprovalRequestModalExport;

export { ApprovalRequestModalExport as PaymentRequestModal };
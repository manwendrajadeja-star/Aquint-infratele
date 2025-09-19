import React, { useState } from 'react';
import { LeaveType } from '../types';

interface LeaveRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    leaveType: LeaveType;
    startDate: Date;
    endDate: Date;
    reason: string;
  }) => void;
}

const LeaveRequestModal: React.FC<LeaveRequestModalProps> = ({ isOpen, onClose, onSave }) => {
  const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.ANNUAL);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  const resetForm = () => {
    setLeaveType(LeaveType.ANNUAL);
    setStartDate('');
    setEndDate('');
    setReason('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason.trim()) {
        alert('Please fill all the fields.');
        return;
    }
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
        alert('End date cannot be before the start date.');
        return;
    }
    onSave({ leaveType, startDate: start, endDate: end, reason });
    resetForm();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md transform transition-all" onClick={e => e.stopPropagation()}>
        <form onSubmit={handleSubmit}>
          <header className="p-4 border-b">
            <h2 className="text-xl font-bold text-gray-800">Apply for Leave</h2>
          </header>
          <main className="p-6 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Leave Type</label>
              <select value={leaveType} onChange={e => setLeaveType(e.target.value as LeaveType)} className="form-input">
                {Object.values(LeaveType).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Start Date</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="form-input" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">End Date</label>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="form-input" required />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Reason</label>
              <textarea value={reason} onChange={e => setReason(e.target.value)} rows={3} className="form-input" required placeholder="Provide a reason for your leave..."></textarea>
            </div>
          </main>
          <footer className="p-4 bg-gray-50 flex justify-end space-x-3">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-transparent rounded-lg hover:bg-gray-200">Cancel</button>
            <button type="submit" className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600">Submit Request</button>
          </footer>
        </form>
      </div>
    </div>
  );
};

// Add a shared style for form inputs if not already present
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

export default LeaveRequestModal;

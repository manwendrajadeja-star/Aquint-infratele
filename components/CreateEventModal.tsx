import React, { useState, useEffect } from 'react';
import { User, CalendarEvent, UserFile, UserFolder } from '../types';
import AttachDocumentModal from './AttachDocumentModal';

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (eventData: Omit<CalendarEvent, 'id' | 'companyId' | 'creator'>) => void;
  selectedDate: Date | null;
  currentUser: User;
  allUsers: User[];
  userFiles: UserFile[];
  userFolders: UserFolder[];
}

const CreateEventModal: React.FC<CreateEventModalProps> = (props) => {
  const { isOpen, onClose, onSave, selectedDate, currentUser, allUsers, userFiles, userFolders } = props;
  const [show, setShow] = useState(false);

  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('11:00');
  const [allDay, setAllDay] = useState(false);
  const [participants, setParticipants] = useState<string[]>([]);
  const [meetingLink, setMeetingLink] = useState('');
  const [description, setDescription] = useState('');
  const [attachments, setAttachments] = useState<UserFile[]>([]);
  const [isAttachModalOpen, setAttachModalOpen] = useState(false);

  useEffect(() => {
    if (isOpen) {
      const dateStr = (selectedDate || new Date()).toISOString().split('T')[0];
      setStartDate(dateStr);
      setEndDate(dateStr);
      setShow(true);
    } else {
      setShow(false);
    }
  }, [isOpen, selectedDate]);

  const resetForm = () => {
    setTitle('');
    setStartDate(''); setStartTime('10:00');
    setEndDate(''); setEndTime('11:00');
    setAllDay(false);
    setParticipants([]);
    setMeetingLink('');
    setDescription('');
    setAttachments([]);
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
    if (!title.trim() || !startDate) {
      alert('Please fill in the title and start date.');
      return;
    }

    const startDateTime = allDay ? new Date(startDate) : new Date(`${startDate}T${startTime}`);
    const endDateTime = allDay ? new Date(endDate || startDate) : new Date(`${endDate || startDate}T${endTime}`);
    
    onSave({
      title,
      start: startDateTime,
      end: endDateTime,
      allDay,
      type: 'meeting',
      participants: allUsers.filter(u => participants.includes(u.id)),
      meetingLink,
      description,
      attachments,
    });
    handleClose();
  };

  const handleAttachDocuments = (files: UserFile[]) => {
    setAttachments(files);
    setAttachModalOpen(false);
  };

  if (!isOpen) return null;

  return (
    <>
      <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
        <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg max-h-[90vh] flex flex-col transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
          <form onSubmit={handleSubmit} className="flex flex-col h-full">
            <header className="p-4 border-b dark:border-gray-700"><h2 className="text-xl font-bold dark:text-gray-200">Create Event</h2></header>
            <main className="p-6 space-y-4 overflow-y-auto">
              <input type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="Add title" className="w-full bg-transparent text-xl font-semibold focus:outline-none dark:text-white" required />

              <div className="flex flex-wrap items-center gap-4">
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="form-input flex-1" required />
                {!allDay && <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="form-input w-28" />}
                <span className="text-gray-500">-</span>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="form-input flex-1" />
                {!allDay && <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="form-input w-28" />}
              </div>

              <div className="flex items-center"><input id="all-day" type="checkbox" checked={allDay} onChange={e => setAllDay(e.target.checked)} className="h-4 w-4 rounded mr-2" /><label htmlFor="all-day" className="text-sm font-medium dark:text-gray-300">All-day</label></div>

              <div><label className="block text-sm font-medium dark:text-gray-300 mb-1">Participants</label><select multiple value={participants} onChange={e => setParticipants(Array.from(e.target.selectedOptions, o => o.value))} className="form-input h-24">
                {allUsers.map(user => <option key={user.id} value={user.id}>{user.name}</option>)}
              </select></div>
              
              <div><label className="block text-sm font-medium dark:text-gray-300 mb-1">Meeting Link</label><input type="url" value={meetingLink} onChange={e => setMeetingLink(e.target.value)} placeholder="https://meet.google.com/..." className="form-input" /></div>
              
              <div><label className="block text-sm font-medium dark:text-gray-300 mb-1">Description</label><textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Add details..." className="form-input" /></div>

              <div>
                <button type="button" onClick={() => setAttachModalOpen(true)} className="text-sm font-semibold text-sky-600 dark:text-sky-400 hover:underline">+ Attach Documents</button>
                {attachments.length > 0 && <ul className="text-xs space-y-1 mt-1">{attachments.map(f => <li key={f.id} className="p-1 bg-gray-100 dark:bg-slate-700 rounded-sm">{f.name}</li>)}</ul>}
              </div>
            </main>
            <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t dark:border-gray-700"><button type="button" onClick={handleClose} className="btn-secondary">Cancel</button><button type="submit" className="btn-primary">Save Event</button></footer>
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
      <AttachDocumentModal isOpen={isAttachModalOpen} onClose={() => setAttachModalOpen(false)} userFiles={userFiles} userFolders={userFolders} onAttach={handleAttachDocuments} />
    </>
  );
};

export default CreateEventModal;

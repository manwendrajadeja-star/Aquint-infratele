import React, { useState, useEffect } from 'react';
import { CalendarEvent, UserFile } from '../types';

interface EventDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  event: CalendarEvent | null;
}

const EventDetailModal: React.FC<EventDetailModalProps> = ({ isOpen, onClose, event }) => {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      requestAnimationFrame(() => setShow(true));
    } else {
      setShow(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    setShow(false);
    setTimeout(onClose, 300);
  };

  if (!isOpen || !event) return null;

  const formatTime = (date: Date) => date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-bold dark:text-gray-200">{event.title}</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400">Created by {event.creator.name}</p>
        </header>
        <main className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          <DetailItem icon={<ClockIcon />} label="Time">
            {event.allDay 
                ? `${new Date(event.start).toLocaleDateString()} (All Day)`
                : `${new Date(event.start).toLocaleDateString()}, ${formatTime(new Date(event.start))} - ${formatTime(new Date(event.end))}`
            }
          </DetailItem>
          {event.description && <DetailItem icon={<DescriptionIcon />} label="Description" content={event.description} />}
          {event.meetingLink && (
            <DetailItem icon={<LinkIcon />} label="Meeting Link">
              <a href={event.meetingLink} target="_blank" rel="noopener noreferrer" className="text-sky-500 hover:underline break-all">{event.meetingLink}</a>
            </DetailItem>
          )}
          {event.participants && event.participants.length > 0 && (
            <DetailItem icon={<UsersIcon />} label="Participants">
              <div className="flex flex-wrap gap-2">
                {event.participants.map(p => (
                  <div key={p.id} className="flex items-center gap-1.5 text-sm bg-gray-100 dark:bg-slate-700 px-2 py-1 rounded-full">
                    <img src={p.avatar} alt={p.name} className="w-5 h-5 rounded-full" />
                    <span>{p.name}</span>
                  </div>
                ))}
              </div>
            </DetailItem>
          )}
          {event.attachments && event.attachments.length > 0 && (
            <DetailItem icon={<AttachmentIcon />} label="Attachments">
              <ul className="space-y-1">
                {event.attachments.map(file => (
                  <li key={file.id} className="flex items-center text-sm"><FileIcon /><a href={file.url} className="ml-2 hover:underline">{file.name}</a></li>
                ))}
              </ul>
            </DetailItem>
          )}
        </main>
        <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end"><button onClick={handleClose} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-slate-600 dark:text-gray-200">Close</button></footer>
      </div>
    </div>
  );
};

const DetailItem: React.FC<{ icon: JSX.Element; label: string; children?: React.ReactNode; content?: string }> = ({ icon, label, children, content }) => (
  <div className="flex items-start gap-3">
    <div className="text-gray-400 mt-0.5">{icon}</div>
    <div className="flex-1">
      <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400">{label}</h3>
      {content ? <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">{content}</p> : <div className="text-gray-800 dark:text-gray-200">{children}</div>}
    </div>
  </div>
);

const ClockIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const DescriptionIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>;
const LinkIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm6-11a4 4 0 11-8 0 4 4 0 018 0z" /></svg>;
const AttachmentIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>;
const FileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;

export default EventDetailModal;

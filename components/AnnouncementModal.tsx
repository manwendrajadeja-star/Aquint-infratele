import React from 'react';
import { Announcement } from '../types';

interface AnnouncementModalProps {
  announcement: Announcement;
  onAcknowledge: (status: 'accepted' | 'denied') => void;
}

const AnnouncementModal: React.FC<AnnouncementModalProps> = ({ announcement, onAcknowledge }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg transform transition-all animate-fade-in-scale">
        <header className="p-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-slate-800/50 rounded-t-lg">
          <div className="flex items-center gap-3">
            <BellIcon />
            <div>
                <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200">New Announcement</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">From: {announcement.author.name}</p>
            </div>
          </div>
        </header>
        <main className="p-6 space-y-4">
            <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">{announcement.title}</h3>
            <p className="text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{announcement.content}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 text-right">Sent on: {announcement.createdAt.toLocaleString()}</p>
        </main>
        <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-3">
          <button onClick={() => onAcknowledge('denied')} className="px-4 py-2 text-sm font-semibold text-white bg-red-500 rounded-lg hover:bg-red-600 transition-all transform active:scale-95">
            Deny
          </button>
          <button onClick={() => onAcknowledge('accepted')} className="px-4 py-2 text-sm font-semibold text-white bg-green-500 rounded-lg hover:bg-green-600 transition-all transform active:scale-95">
            Accept & Acknowledge
          </button>
        </footer>
      </div>
       <style>{`
        @keyframes fade-in-scale {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in-scale { animation: fade-in-scale 0.3s ease-out forwards; }
      `}</style>
    </div>
  );
};

const BellIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);


export default AnnouncementModal;
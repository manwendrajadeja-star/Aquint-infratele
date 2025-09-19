
import React, { useState, useEffect, useRef } from 'react';
import { User, Company, Notification } from '../types';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onToggleSidebar: () => void;
  userCompanies: Company[];
  currentCompany: Company;
  onSwitchCompany: (companyId: string) => void;
  notifications: Notification[];
  onNotificationClick: (notification: Notification) => void;
  onMarkAllAsRead: () => void;
}

const CompanySwitcher: React.FC<{
  userCompanies: Company[];
  currentCompany: Company;
  onSwitchCompany: (companyId: string) => void;
}> = ({ userCompanies, currentCompany, onSwitchCompany }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [wrapperRef]);
  
  if (userCompanies.length <= 1) {
    return (
       <div className="flex items-center space-x-2">
            <div className="p-2 bg-gray-200 dark:bg-slate-700 rounded-md">
                <BuildingIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
            </div>
            <span className="font-semibold text-gray-800 dark:text-gray-200 hidden sm:block">{currentCompany.name}</span>
        </div>
    );
  }

  return (
    <div className="relative" ref={wrapperRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
      >
        <BuildingIcon className="w-5 h-5 text-gray-600 dark:text-gray-300" />
        <span className="font-semibold text-gray-800 dark:text-gray-200 hidden sm:block">{currentCompany.name}</span>
        <ChevronDownIcon className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-slate-700 rounded-md shadow-lg border dark:border-slate-600 z-50">
          <ul className="p-1">
            {userCompanies.map(company => (
              <li key={company.id}>
                <button
                  onClick={() => {
                    onSwitchCompany(company.id);
                    setIsOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-600 rounded-md flex items-center justify-between"
                >
                  {company.name}
                  {company.id === currentCompany.id && <CheckIcon className="w-4 h-4 text-sky-500" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

const NotificationBell: React.FC<{
    notifications: Notification[];
    onNotificationClick: (notification: Notification) => void;
    onMarkAllAsRead: () => void;
}> = ({ notifications, onNotificationClick, onMarkAllAsRead }) => {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const unreadCount = notifications.filter(n => !n.isRead).length;

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const handleNotificationItemClick = (notification: Notification) => {
        onNotificationClick(notification);
        setIsOpen(false);
    };

    const handleMarkAll = () => {
        onMarkAllAsRead();
    };

    return (
        <div className="relative" ref={wrapperRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white transition-colors"
                aria-label={`Notifications (${unreadCount} unread)`}
            >
                <BellIcon />
                {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-800"></span>
                )}
            </button>

            {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-700 rounded-md shadow-lg border dark:border-slate-600 z-50 flex flex-col max-h-[80vh]">
                    <header className="p-3 flex justify-between items-center border-b dark:border-slate-600">
                        <h3 className="font-semibold text-gray-800 dark:text-gray-200">Notifications</h3>
                        {unreadCount > 0 && (
                            <button onClick={handleMarkAll} className="text-xs text-sky-600 dark:text-sky-400 font-medium hover:underline">Mark all as read</button>
                        )}
                    </header>
                    <ul className="overflow-y-auto flex-1">
                        {notifications.length > 0 ? (
                            notifications.map(notification => (
                                <li key={notification.id}>
                                    <button onClick={() => handleNotificationItemClick(notification)} className="w-full text-left p-3 hover:bg-gray-50 dark:hover:bg-slate-600/50 flex items-start gap-3">
                                        {!notification.isRead && <span className="mt-1.5 block h-2 w-2 rounded-full bg-sky-500 flex-shrink-0"></span>}
                                        <div className={`flex-1 ${notification.isRead ? 'pl-5' : ''}`}>
                                            <p className="text-sm text-gray-800 dark:text-gray-200">{notification.message}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{timeAgo(notification.createdAt)}</p>
                                        </div>
                                    </button>
                                </li>
                            ))
                        ) : (
                            <li className="p-4 text-center text-sm text-gray-500 dark:text-gray-400">You have no new notifications.</li>
                        )}
                    </ul>
                </div>
            )}
        </div>
    );
};


const Header: React.FC<HeaderProps> = ({ user, onLogout, onToggleSidebar, userCompanies, currentCompany, onSwitchCompany, notifications, onNotificationClick, onMarkAllAsRead }) => {
  return (
    <header className="h-16 bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 sm:px-6 flex-shrink-0">
      <button 
        onClick={onToggleSidebar}
        className="md:hidden text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors"
        aria-label="Open sidebar"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div className="flex-1 flex justify-end items-center space-x-2 sm:space-x-4">
        <CompanySwitcher
            userCompanies={userCompanies}
            currentCompany={currentCompany}
            onSwitchCompany={onSwitchCompany}
        />
        
        <NotificationBell 
            notifications={notifications}
            onNotificationClick={onNotificationClick}
            onMarkAllAsRead={onMarkAllAsRead}
        />

        <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 hidden sm:block"></div>

        <button
          onClick={onLogout}
          className="p-2 text-gray-500 rounded-full hover:bg-gray-100 hover:text-gray-700 dark:text-gray-400 dark:hover:bg-gray-700 dark:hover:text-white transition-all transform active:scale-90"
          title="Logout"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
        </button>

        <div className="flex items-center space-x-3">
          <img
            className="w-10 h-10 rounded-full object-cover"
            src={user.avatar}
            alt={user.name}
          />
          <div className="hidden sm:block">
            <div className="font-semibold text-gray-800 dark:text-gray-200">{user.name}</div>
            <div className="text-xs text-gray-500 dark:text-gray-400 capitalize">{user.role}</div>
          </div>
        </div>
      </div>
    </header>
  );
};

// --- Helper Functions and Icons ---
const timeAgo = (date: Date): string => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return Math.floor(seconds) + " seconds ago";
}

const BellIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>;
const BuildingIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6h1.5m-1.5 3h1.5m-1.5 3h1.5M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21" /></svg>;
const ChevronDownIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;
const CheckIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;

export default Header;
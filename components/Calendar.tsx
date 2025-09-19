import React, { useState, useMemo } from 'react';
import { User, Task, CalendarEvent, UserFile, UserFolder } from '../types';
import CreateEventModal from './CreateEventModal';
import EventDetailModal from './EventDetailModal';

interface CalendarProps {
  currentUser: User;
  allUsers: User[];
  tasks: Task[];
  calendarEvents: CalendarEvent[];
  onOpenCreateEventModal: (date: Date) => void;
  onSelectEvent: (event: CalendarEvent) => void;
}

const getEventTypeClasses = (type: CalendarEvent['type']) => {
  switch (type) {
    case 'meeting': return 'bg-sky-100 text-sky-800 border-sky-500 dark:bg-sky-500/20 dark:text-sky-300 dark:border-sky-500';
    case 'hr-event': return 'bg-purple-100 text-purple-800 border-purple-500 dark:bg-purple-500/20 dark:text-purple-300 dark:border-purple-500';
    case 'task-due-date': return 'bg-amber-100 text-amber-800 border-amber-500 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500';
    default: return 'bg-gray-100 text-gray-800 border-gray-500 dark:bg-gray-700 dark:text-gray-300 dark:border-gray-500';
  }
};

const Calendar: React.FC<CalendarProps> = (props) => {
  const { tasks, calendarEvents, onOpenCreateEventModal, onSelectEvent } = props;
  const [currentDate, setCurrentDate] = useState(new Date());

  const allEvents = useMemo(() => {
    const taskEvents: CalendarEvent[] = tasks.map(task => ({
      id: `task-${task.id}`,
      companyId: task.companyId,
      title: `Due: ${task.title}`,
      start: task.dueDate,
      end: task.dueDate,
      type: 'task-due-date',
      creator: task.creator,
      participants: [task.assignee],
      allDay: true,
    }));
    return [...calendarEvents, ...taskEvents];
  }, [tasks, calendarEvents]);

  const changeMonth = (amount: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + amount, 1));
  };
  
  const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
  const startDay = startOfMonth.getDay();
  const daysInMonth = endOfMonth.getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  const getEventsForDay = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return allEvents.filter(event => {
        const eventStart = new Date(event.start);
        eventStart.setHours(0,0,0,0);
        return eventStart.getTime() === date.getTime();
    }).sort((a,b) => (a.allDay ? -1 : 1));
  }

  return (
    <>
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">Calendar</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
            <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-l-md" aria-label="Previous month">
              <ChevronLeftIcon />
            </button>
            <button onClick={() => setCurrentDate(new Date())} className="px-3 py-1.5 text-sm font-semibold border-x dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700">Today</button>
            <button onClick={() => changeMonth(1)} className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-r-md" aria-label="Next month">
              <ChevronRightIcon />
            </button>
          </div>
          <button onClick={() => onOpenCreateEventModal(new Date())} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow hover:bg-sky-600 transition-all text-sm">
            <PlusIcon /> New Event
          </button>
        </div>
      </header>
      
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-sm border dark:border-slate-700">
        <div className="grid grid-cols-7 text-center font-semibold text-sm text-gray-600 dark:text-gray-400 border-b dark:border-slate-700">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-2">{day}</div>
          ))}
        </div>
        <div className="grid grid-cols-7 min-h-[60vh]">
          {Array.from({ length: startDay }).map((_, i) => (
            <div key={`empty-${i}`} className="border-r border-b dark:border-slate-700"></div>
          ))}
          {days.map(day => {
            const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString();
            const events = getEventsForDay(day);
            return (
              <div key={day} className="border-r border-b dark:border-slate-700 p-2 flex flex-col min-h-[120px]">
                <button 
                  onClick={() => onOpenCreateEventModal(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                  className={`w-7 h-7 flex items-center justify-center text-sm font-semibold rounded-full mb-1 ${isToday ? 'bg-sky-500 text-white' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700'}`}
                >
                  {day}
                </button>
                <div className="flex-1 space-y-1 overflow-y-auto">
                    {events.map(event => (
                        <button key={event.id} onClick={() => onSelectEvent(event)} className={`w-full text-left p-1 text-xs font-medium rounded-md border-l-4 truncate ${getEventTypeClasses(event.type)}`}>
                            {event.title}
                        </button>
                    ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
    </>
  );
};

// Icons
const ChevronLeftIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>;
const ChevronRightIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>;

export default Calendar;
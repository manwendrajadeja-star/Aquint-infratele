import React, { useState, useEffect } from 'react';
import { User, AttendanceRecord, LeaveRequest, LeaveRequestStatus } from '../types';

interface AttendanceProps {
  currentUser: User;
  attendanceRecords: AttendanceRecord[];
  leaveRequests: LeaveRequest[];
  onClockIn: () => void;
  onClockOut: () => void;
  onApplyLeave: () => void;
}

const ClockCard: React.FC<{ onClockIn: () => void; onClockOut: () => void; isClockedIn: boolean, lastClockInTime?: Date }> = ({ onClockIn, onClockOut, isClockedIn, lastClockInTime }) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getElapsedTime = () => {
    if (!lastClockInTime) return '0h 0m';
    const diff = currentTime.getTime() - lastClockInTime.getTime();
    const hours = Math.floor(diff / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    return `${hours}h ${minutes}m`;
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm text-center">
      <p className="text-gray-500 font-medium">CURRENT TIME</p>
      <p className="text-4xl font-bold text-gray-800 my-2">{currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</p>
      <p className="text-gray-500 mb-4">{currentTime.toLocaleDateString([], { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      {isClockedIn ? (
        <div className="space-y-3">
            <button onClick={onClockOut} className="w-full bg-red-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-red-600 transition-colors text-lg">
                Clock Out
            </button>
            <div className="text-sm text-gray-600 bg-gray-100 p-2 rounded-md">
                <p>Clocked in at: {lastClockInTime?.toLocaleTimeString()}</p>
                <p>Duration: {getElapsedTime()}</p>
            </div>
        </div>
      ) : (
        <button onClick={onClockIn} className="w-full bg-green-500 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-600 transition-colors text-lg">
          Clock In
        </button>
      )}
    </div>
  );
};

const StatusBadge: React.FC<{ status: LeaveRequestStatus }> = ({ status }) => {
  const statusClasses = {
    [LeaveRequestStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [LeaveRequestStatus.APPROVED]: 'bg-green-100 text-green-800',
    [LeaveRequestStatus.REJECTED]: 'bg-red-100 text-red-800',
  };
  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusClasses[status]}`}>
      {status}
    </span>
  );
};

const Attendance: React.FC<AttendanceProps> = ({ currentUser, attendanceRecords, leaveRequests, onClockIn, onClockOut, onApplyLeave }) => {
  const lastRecord = [...attendanceRecords].sort((a, b) => b.clockInTime.getTime() - a.clockInTime.getTime())[0];
  const isClockedIn = lastRecord ? !lastRecord.clockOutTime : false;

  const today = new Date();
  today.setHours(0,0,0,0);
  const todaysLog = attendanceRecords.find(rec => rec.clockInTime >= today);

  const history = attendanceRecords.filter(rec => rec.clockInTime < today);
  
  return (
    <div className="space-y-6">
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800">Attendance & Leave</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
                <ClockCard onClockIn={onClockIn} onClockOut={onClockOut} isClockedIn={isClockedIn} lastClockInTime={lastRecord?.clockInTime}/>
            </div>
            <div className="md:col-span-2 bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Today's Log</h3>
                {todaysLog ? (
                     <div className="space-y-3 text-gray-700">
                        <div className="flex justify-between items-center"><span className="font-medium">Status:</span> <span className={`font-bold ${isClockedIn ? 'text-green-600' : 'text-red-600'}`}>{isClockedIn ? "Clocked In" : "Clocked Out"}</span></div>
                        <div className="flex justify-between items-center"><span className="font-medium">Clock In Time:</span> <span>{todaysLog.clockInTime.toLocaleTimeString()}</span></div>
                        <div className="flex justify-between items-center"><span className="font-medium">Clock Out Time:</span> <span>{todaysLog.clockOutTime ? todaysLog.clockOutTime.toLocaleTimeString() : '---'}</span></div>
                        <div className="flex justify-between items-center"><span className="font-medium">Total Duration:</span> <span>{todaysLog.duration || '---'}</span></div>
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">No attendance recorded for today.</p>
                )}
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Leave Requests</h3>
                 <button onClick={onApplyLeave} className="w-full bg-sky-500 text-white font-semibold py-2 px-4 rounded-lg hover:bg-sky-600 transition-colors mb-4">
                    Apply for Leave
                </button>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                    {leaveRequests.map(req => (
                        <div key={req.id} className="p-3 bg-gray-50 rounded-md">
                            <div className="flex justify-between items-center">
                                <p className="font-semibold text-gray-800">{req.leaveType}</p>
                                <StatusBadge status={req.status} />
                            </div>
                             <p className="text-sm text-gray-500">{req.startDate.toLocaleDateString()} to {req.endDate.toLocaleDateString()}</p>
                        </div>
                    ))}
                </div>
            </div>
            <div className="bg-white p-6 rounded-lg shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700 mb-4">Attendance History</h3>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                    {history.map(rec => (
                        <div key={rec.id} className="p-3 bg-gray-50 rounded-md flex justify-between items-center">
                            <div>
                                <p className="font-semibold text-gray-800">{rec.clockInTime.toLocaleDateString()}</p>
                                <p className="text-sm text-gray-500">{rec.clockInTime.toLocaleTimeString()} - {rec.clockOutTime?.toLocaleTimeString()}</p>
                            </div>
                            <p className="font-bold text-gray-700">{rec.duration}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    </div>
  );
};

export default Attendance;

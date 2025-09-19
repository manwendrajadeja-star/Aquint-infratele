import React, { useState, useRef, useEffect } from 'react';
import { User, Announcement, UserFile, UserFolder, Role } from '../types';
import ShareDocumentModal from './ShareDocumentModal';

interface MessagesProps {
  currentUser: User;
  users: User[];
  announcements: Announcement[];
  onOpenCreateTaskModal: () => void;
  onOpenCreateAnnouncementModal: () => void;
  personalFiles: UserFile[];
  personalFolders: UserFolder[];
}

const Messages: React.FC<MessagesProps> = ({ currentUser, users, announcements, onOpenCreateTaskModal, onOpenCreateAnnouncementModal, personalFiles, personalFolders }) => {
  const [activeSection, setActiveSection] = useState<'chats' | 'announcements'>('chats');
  const otherUsers = users.filter(u => u.id !== currentUser.id);
  const [selectedUser, setSelectedUser] = useState<User | null>(otherUsers[0] || null);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(announcements[0] || null);
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileView, setMobileView] = useState<'list' | 'chat'>('list');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Mock messages with read receipts
  const [messages, setMessages] = useState([
      { id: 'msg-1', sender: otherUsers[0], content: 'Hey, how is the project going?', timestamp: new Date(Date.now() - 3600000) },
      { id: 'msg-2', sender: currentUser, content: 'It\'s going well! Almost done with the authentication flow.', timestamp: new Date(Date.now() - 3500000), read: true },
      { id: 'msg-3', sender: otherUsers[0], content: 'Awesome! Let me know if you need a hand.', timestamp: new Date(Date.now() - 3400000) },
      { id: 'msg-4', sender: currentUser, content: 'Thanks, I will! I might need you to look over the API integration part next week. Are you free on Tuesday?', timestamp: new Date(Date.now() - 3300000), read: false },
  ]);

  const handleSendMessage = (e: React.FormEvent) => {
      e.preventDefault();
      if(message.trim() && selectedUser) {
          setMessages([...messages, {
              id: `msg-${Date.now()}`,
              sender: currentUser,
              content: message,
              timestamp: new Date(),
              read: false // Mock read status
          }]);
          setMessage('');
      }
  };
  
  const handleShareFile = (file: UserFile) => {
    if (selectedUser) {
        const fileMessageContent = `Check out this file I shared: ${file.name}`;
        const newMessage = {
            id: `msg-${Date.now()}`,
            sender: currentUser,
            content: fileMessageContent,
            timestamp: new Date(),
            read: false,
        };
        setMessages(prev => [...prev, newMessage]);
    }
    setIsShareModalOpen(false);
  };
  
  const handleSelectUser = (user: User) => {
    setSelectedUser(user);
    setActiveSection('chats');
    setMobileView('chat');
  };

  const handleSelectAnnouncement = (announcement: Announcement) => {
    setSelectedAnnouncement(announcement);
    setActiveSection('announcements');
    setMobileView('chat');
  };
  
  const handleNewChat = () => {
    if (activeSection === 'chats') {
      alert("This would open a contact list to start a new chat.");
    } else {
      onOpenCreateAnnouncementModal();
    }
  }

  const filteredUsers = otherUsers.filter(user =>
    user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  
  const relevantAnnouncements = announcements.filter(anno => {
    // FIX: Used Role enum for comparison instead of string literal 'admin'.
    if (currentUser.role === Role.COMPANY_ADMIN) return true;
    if (anno.target === 'all') return true;
    if (anno.target === 'specific' && anno.targetUserIds?.includes(currentUser.id)) return true;
    return false;
  }).sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());


  const ListPanel = () => (
    <div className={`w-full md:w-[350px] border-r dark:border-slate-700 flex flex-col bg-white dark:bg-slate-800 relative ${mobileView === 'chat' && 'hidden md:flex'}`}>
      <header className="p-4 border-b dark:border-slate-700">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Chats</h2>
        <div className="relative mt-4">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search or start a new chat"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 dark:bg-slate-700 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
          />
        </div>
      </header>

       <div className="p-2 border-b border-gray-200 dark:border-slate-700">
          <div className="flex bg-gray-100 dark:bg-slate-900 rounded-lg p-1">
              <TabButton label="All Chats" isActive={activeSection === 'chats'} onClick={() => {setActiveSection('chats'); setSelectedUser(filteredUsers[0]);}} />
              <TabButton label="Announcements" isActive={activeSection === 'announcements'} onClick={() => {setActiveSection('announcements'); setSelectedAnnouncement(relevantAnnouncements[0])}} />
          </div>
       </div>
      
      <div className="overflow-y-auto flex-1">
        {activeSection === 'chats' && (
          <ul className="p-2">
            {filteredUsers.map((user, idx) => (
              <ChatListItem 
                key={user.id} 
                user={user} 
                isActive={selectedUser?.id === user.id} 
                onClick={() => handleSelectUser(user)}
                // Mock data for display
                lastMessage="Sure, Tuesday works for me!"
                timestamp="10:45 AM"
                unreadCount={idx % 3 === 0 ? (idx+1) : 0}
              />
            ))}
          </ul>
        )}
        {activeSection === 'announcements' && (
          <ul className="p-2">
            {relevantAnnouncements.map(anno => (
               <AnnouncementListItem 
                key={anno.id} 
                announcement={anno} 
                isActive={selectedAnnouncement?.id === anno.id}
                onClick={() => handleSelectAnnouncement(anno)}
              />
            ))}
          </ul>
        )}
      </div>

      <button onClick={handleNewChat} className="absolute bottom-6 right-6 bg-sky-500 text-white p-4 rounded-full shadow-lg hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 transition-transform transform hover:scale-110 active:scale-100 z-10" aria-label="New Chat">
          {activeSection === 'chats' ? <NewChatIcon /> : <NewAnnouncementIcon />}
      </button>
    </div>
  );

  const DetailPanel = () => (
     <div className={`w-full md:flex-1 flex flex-col bg-gray-100 dark:bg-slate-900 ${mobileView === 'list' && 'hidden md:flex'}`}>
      <div className="absolute inset-0 bg-chat-pattern opacity-5 dark:opacity-[0.02]"></div>
      {selectedUser && activeSection === 'chats' && (
        <>
          <ChatHeader user={selectedUser} onBack={() => setMobileView('list')} />
          <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-2 relative">
              {messages.map((msg, index) => (
                  <MessageBubble 
                    key={msg.id} 
                    message={msg.content} 
                    isOwn={msg.sender.id === currentUser.id} 
                    timestamp={msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    read={(msg as any).read}
                  />
              ))}
          </div>
          <MessageInput
            message={message}
            setMessage={setMessage}
            onSendMessage={handleSendMessage}
            onOpenShareModal={() => setIsShareModalOpen(true)}
            onOpenTaskModal={onOpenCreateTaskModal}
          />
        </>
      )}
      {selectedAnnouncement && activeSection === 'announcements' && <AnnouncementDetail announcement={selectedAnnouncement} allUsers={users} currentUser={currentUser} onBack={() => setMobileView('list')} />}
      {!selectedUser && !selectedAnnouncement && (
         <div className="flex-1 flex flex-col items-center justify-center text-gray-500 dark:text-gray-400 p-4 text-center relative">
            <ChatPlaceholderIcon className="w-24 h-24 mb-4 text-gray-300 dark:text-slate-700"/>
            <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300">TeamSync Messenger</h3>
            <p>Select a conversation to start chatting or view an announcement.</p>
        </div>
      )}
    </div>
  );

  return (
    <>
      <div className="flex h-[calc(100vh-8rem)] rounded-lg shadow-xl overflow-hidden border dark:border-slate-700">
        <ListPanel />
        <DetailPanel />
         <style>{`
            .bg-chat-pattern {
              background-image: url('data:image/svg+xml;utf8,<svg width="400" height="400" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg"><g fill="%239C92AC" fill-opacity="0.2" fill-rule="evenodd"><path d="M10 10h20v20H10V10zm10-10h20v20H20V0zm10-10h20v20H30v-10zm-30 20h20v20H0v-20zm-10 10h20v20H-10v-20zm60 10h20v20H50V30zm10-20h20v20H60V10zm10-10h20v20H70V0zm10 10h20v20H80V10zm-20 20h20v20H60V30zm-10 10h20v20H50v-20zm-10 10h20v20H40V40zm-10 10h20v20H30V50zm-10 10h20v20H20v-20zm-10 10h20v20H10V70zM0 80h20v20H0V80zm130-10h20v20h-20v-20zm10-10h20v20h-20V60zm10-10h20v20h-20V50zm10-10h20v20h-20V40zm10-10h20v20h-20V30zm10-10h20v20h-20V20zm10-10h20v20h-20V10zm10-10h20v20h-20V0zm-220 90h20v20h-20V90zm10-10h20v20h-20V80zm10-10h20v20h-20V70zm10-10h20v20h-20V60zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM-10 150h20v20h-20v-20zm30-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zM80 160h20v20H80v-20zm10-10h20v20H90v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm130-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM30 160h20v20H30v-20zm10-10h20v20H40v-20zm10-10h20v20H50v-20zm10-10h20v20H60v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm30-10h20v20H20v-20zm10-10h20v20H30v-20zm10-10h20v20H40v-20zm10-10h20v20H50v-20zm10-10h20v20H60v-20zm10-10h20v20H70V90zm10-10h20v20H80V80zm10-10h20v20H90V70zm10-10h20v20h-20V60zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM60 200h20v20H60v-20zm10-10h20v20H70v-20zm10-10h20v20H80v-20zm10-10h20v20H90v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm130-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM300 240h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM220 250h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm130-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM350 20h20v20h-20V20zm10 10h20v20h-20V30zm10 10h20v20h-20V40zm10 10h20v20h-20V50zm-50-50h20v20h-20V0zm-10 10h20v20h-20V10zm-10 10h20v20h-20V20zm-10 10h20v20h-20V30zm-10 10h20v20h-20V40zm-10 10h20v20h-20V50zm-10 10h20v20h-20V60zm-10 10h20v20h-20V70zm-10 10h20v20h-20V80zm-10 10h20v20h-20V90zm-10-10h20v20h-20v-10zm-10-10h20v20h-20v-20zm-10-10h20v20h-20V80zm-10-10h20v20h-20V70zm-10-10h20v20h-20V60zm-10-10h20v20h-20V50zm-10-10h20v20h-20V40zm-10-10h20v20h-20V30zm-10-10h20v20h-20V20zm-10-10h20v20h-20V10zM110 300h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm140-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zM30 310h20v20H30v-20zm10-10h20v20H40v-20zm10-10h20v20H50v-20zm10-10h20v20H60v-20zm10-10h20v20H70v-20zm10-10h20v20H80v-20zm10-10h20v20H90v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm130-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM-10 390h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm130-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM110 400h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm140-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zM350 400h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zM180 20h20v20h-20V20zm10 10h20v20h-20V30zm10 10h20v20h-20V40zm10 10h20v20h-20V50zm-50-50h20v20h-20V0zm-10 10h20v20h-20V10zm-10 10h20v20h-20V20zm-10 10h20v20h-20V30zm-10 10h20v20h-20V40zm-10 10h20v20h-20V50zm-10 10h20v20h-20V60zm-10 10h20v20h-20V70zm-10 10h20v20h-20V80zm-10 10h20v20h-20V90zm-10-30h20v20h-20V60zm-10-10h20v20h-20V50zm-10-10h20v20h-20V40zm-10-10h20v20h-20V30zm-10-10h20v20h-20V20zm-10-10h20v20h-20V10zM220 30h20v20h-20V30zm10-10h20v20h-20V20zm10-10h20v20h-20V10zm10-10h20v20h-20V0zM100 30h20v20h-20V30zm10-10h20v20h-20V20zm10-10h20v20h-20V10zm10-10h20v20h-20V0zm-50 50h20v20h-20V50zm-10 10h20v20h-20V60zm-10 10h20v20h-20V70zm-10 10h20v20h-20V80zm-10 10h20v20h-20V90zM30 100h20v20H30v-20zm10-10h20v20H40V90zm10-10h20v20H50V80zm10-10h20v20H60V70zm10-10h20v20H70V60zm10-10h20v20H80V50zm10-10h20v20H90V40zm10-10h20v20h-20V30zm10-10h20v20h-20V20zm10-10h20v20h-20V10z M20 110h20v20H20v-20zm10-10h20v20H30v-20zm10-10h20v20H40V90zm10-10h20v20H50V80zm10-10h20v20H60V70zm10-10h20v20H70V60zm10-10h20v20H80V50zm10-10h20v20H90V40zm10-10h20v20h-20V30zm-130 90h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zM0 130h20v20H0v-20zm10-10h20v20H10v-20zm10-10h20v20H20v-20zm10-10h20v20H30v-20z M-10 120h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20V90zm-10-10h20v20h-20V80zm-10-10h20v20h-20V70zm-10-10h20v20h-20V60zm-10-10h20v20h-20V50zm-10-10h20v20h-20V40zm-10-10h20v20h-20V30zm-10-10h20v20h-20V20z M400 130h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20z M360 120h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20V90zm-10-10h20v20h-20V80zm-10-10h20v20h-20V70zm-10-10h20v20h-20V60zm-10-10h20v20h-20V50zm-10-10h20v20h-20V40zm-10-10h20v20h-20V30zm-10-10h20v20h-20V20z M220 150h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm10-10h20v20h-20v-20zm-50 50h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10 10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20zm-10-10h20v20h-20v-20z</g></svg>');
            }
        `}
      </style>
      </div>
      <ShareDocumentModal 
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          userFiles={personalFiles}
          userFolders={personalFolders}
          onShare={handleShareFile}
      />
    </>
  );
};


// --- Sub Components ---
const ChatListItem: React.FC<{ user: User, isActive: boolean, onClick: () => void, lastMessage: string, timestamp: string, unreadCount: number }> = ({ user, isActive, onClick, lastMessage, timestamp, unreadCount }) => (
  <li>
    <button onClick={onClick} className={`w-full flex items-center p-3 rounded-xl transition-colors text-left ${isActive ? 'bg-sky-500 text-white' : 'hover:bg-gray-50 dark:hover:bg-slate-700/50'}`}>
      <div className="relative mr-4 flex-shrink-0">
        <img src={user.avatar} alt={user.name} className="w-12 h-12 rounded-full" />
        <span className="absolute bottom-0 right-0 block h-3 w-3 bg-green-500 rounded-full border-2 border-white dark:border-slate-800"></span>
      </div>
      <div className="flex-1 overflow-hidden">
        <div className="flex justify-between items-center">
          <p className={`font-bold truncate ${isActive ? 'text-white' : 'text-gray-800 dark:text-gray-200'}`}>{user.name}</p>
          <p className={`text-xs flex-shrink-0 ${isActive ? 'text-sky-200' : 'text-gray-500 dark:text-gray-400'}`}>{timestamp}</p>
        </div>
        <div className="flex justify-between items-center mt-1">
          <p className={`text-sm truncate w-4/5 ${isActive ? 'text-sky-100' : 'text-gray-600 dark:text-gray-400'}`}>{lastMessage}</p>
          {unreadCount > 0 && (
            <span className="bg-green-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center flex-shrink-0">{unreadCount}</span>
          )}
        </div>
      </div>
    </button>
  </li>
);

const AnnouncementListItem: React.FC<{ announcement: Announcement, isActive: boolean, onClick: () => void }> = ({ announcement, isActive, onClick }) => (
  <li>
    <button onClick={onClick} className={`w-full flex items-center p-3 rounded-xl transition-colors text-left ${isActive ? 'bg-sky-500 text-white' : 'hover:bg-gray-50 dark:hover:bg-slate-700/50'}`}>
      <div className="mr-4 flex-shrink-0 bg-sky-100 dark:bg-sky-900 rounded-full w-12 h-12 flex items-center justify-center">
        <AnnouncementIcon className={`w-6 h-6 ${isActive ? 'text-white' : 'text-sky-500'}`} />
      </div>
      <div className="flex-1 overflow-hidden">
        <p className={`font-bold truncate ${isActive ? 'text-white' : 'text-gray-800 dark:text-gray-200'}`}>{announcement.title}</p>
        <p className={`text-sm truncate ${isActive ? 'text-sky-100' : 'text-gray-600 dark:text-gray-400'}`}>By {announcement.author.name}</p>
      </div>
      <p className={`text-xs flex-shrink-0 self-start ${isActive ? 'text-sky-200' : 'text-gray-500 dark:text-gray-400'}`}>{new Date(announcement.createdAt).toLocaleDateString()}</p>
    </button>
  </li>
);

const ChatHeader: React.FC<{ user: User, onBack: () => void }> = ({ user, onBack }) => (
  <header className="p-3 border-b dark:border-slate-700 flex items-center space-x-3 bg-white dark:bg-slate-800 flex-shrink-0 z-10">
      <button onClick={onBack} className="md:hidden text-gray-500 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white">
        <BackIcon />
      </button>
    <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full" />
    <div>
      <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">{user.name}</h3>
      <p className="text-xs text-green-500">Online</p>
    </div>
    <div className="flex-1 flex justify-end">
        <button className="p-2 text-gray-500 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-slate-700"><SearchIcon className="w-5 h-5"/></button>
        <button className="p-2 text-gray-500 hover:text-gray-800 dark:text-gray-300 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-slate-700"><KebabMenuIcon/></button>
    </div>
  </header>
);

const MessageBubble: React.FC<{ message: string, isOwn: boolean, timestamp: string, read?: boolean }> = ({ message, isOwn, timestamp, read }) => (
  <div className={`flex items-end gap-2 ${isOwn ? 'justify-end' : 'justify-start'}`}>
    <div className={`max-w-xs lg:max-w-md p-3 rounded-2xl ${isOwn ? 'bg-emerald-200 dark:bg-emerald-800 rounded-br-none' : 'bg-white dark:bg-slate-800 rounded-bl-none'}`}>
      <p className="text-sm break-words text-gray-800 dark:text-gray-200">{message}</p>
      <div className={`text-xs mt-1 flex items-center gap-1 ${isOwn ? 'text-emerald-700 dark:text-emerald-300 justify-end' : 'text-gray-500 dark:text-gray-400'}`}>
        <span>{timestamp}</span>
        {isOwn && <ReadReceiptIcon read={read} />}
      </div>
    </div>
  </div>
);

const MessageInput: React.FC<{message: string, setMessage: (v: string) => void, onSendMessage: (e: React.FormEvent) => void, onOpenShareModal: () => void, onOpenTaskModal: () => void}> = (props) => {
  const { message, setMessage, onSendMessage, onOpenShareModal, onOpenTaskModal } = props;
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  return (
    <form onSubmit={onSendMessage} className="bg-white dark:bg-slate-800 px-4 py-2 flex items-end gap-2 border-t dark:border-slate-700 flex-shrink-0 z-10">
      <button type="button" className="p-2 text-gray-500 hover:text-sky-600 rounded-full hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"><PlusIcon/></button>
      <div className="flex-1 bg-gray-100 dark:bg-slate-700 rounded-xl flex items-center">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); onSendMessage(e); }}}
          placeholder="Message..."
          className="w-full bg-transparent p-2 resize-none focus:outline-none dark:text-gray-200 max-h-28"
          rows={1}
        />
      </div>
      <button type="submit" className="bg-sky-500 rounded-full w-10 h-10 flex items-center justify-center text-white flex-shrink-0 hover:bg-sky-600 transition-colors">
        {message.trim() ? <SendIcon/> : <MicIcon/>}
      </button>
    </form>
  )
}

const AnnouncementDetail: React.FC<{announcement: Announcement, allUsers: User[], currentUser: User, onBack: () => void}> = ({announcement, allUsers, onBack}) => (
  <>
    <header className="p-3 border-b dark:border-slate-700 flex items-center space-x-3 bg-white dark:bg-slate-800 flex-shrink-0 z-10">
       <button onClick={onBack} className="md:hidden text-gray-500"><BackIcon /></button>
       <div className="bg-sky-100 dark:bg-sky-900 rounded-full w-10 h-10 flex items-center justify-center">
         <AnnouncementIcon className="w-5 h-5 text-sky-500" />
       </div>
       <div>
         <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Announcements</h3>
         <p className="text-xs text-gray-500 dark:text-gray-400">Company-wide channel</p>
       </div>
    </header>
    <div className="flex-1 p-4 sm:p-6 overflow-y-auto relative">
      <div className="flex items-end gap-2 justify-start">
        <div className={`max-w-lg p-3 rounded-2xl bg-white dark:bg-slate-800 rounded-bl-none`}>
          <p className="font-bold text-sky-600 dark:text-sky-400">{announcement.title}</p>
          <p className="text-sm break-words text-gray-800 dark:text-gray-200 mt-2 whitespace-pre-wrap">{announcement.content}</p>
          <div className={`text-xs mt-2 flex items-center gap-1 text-gray-500 dark:text-gray-400`}>
            <span>By {announcement.author.name}</span>
            <span>&bull;</span>
            <span>{new Date(announcement.createdAt).toLocaleString()}</span>
          </div>
        </div>
      </div>
    </div>
  </>
);

// --- ICONS ---
const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
  <button onClick={onClick} className={`w-1/2 px-4 py-2 text-sm font-semibold focus:outline-none rounded-md transition-colors duration-200 ${isActive ? 'bg-white dark:bg-slate-700 text-sky-600 shadow' : 'text-gray-600 dark:text-gray-400' }`}>
    {label}
  </button>
);

const SearchIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" /></svg>;
const NewChatIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>;
const NewAnnouncementIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.136a1.76 1.76 0 011.176-2.318l8.584-3.118a1.76 1.76 0 012.318 1.176l6.136 2.147a1.76 1.76 0 01-.592 3.417l-19.24-5.882z" /></svg>;
const BackIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>;
const KebabMenuIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01" /></svg>;
const ReadReceiptIcon: React.FC<{read?: boolean}> = ({read}) => <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 ${read ? 'text-sky-500' : 'text-inherit'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;
const PlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
const SendIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" /></svg>;
const MicIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" /></svg>;
const AnnouncementIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M10.34 15.84c-.688 0-1.25-.562-1.25-1.25s.562-1.25 1.25-1.25c.688 0 1.25.562 1.25 1.25s-.562 1.25-1.25 1.25z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9 10.5v.01h.01V10.5H9z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5v.01h.01V10.5H15z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9 9 0 100-18 9 9 0 000 18z" /></svg>;
const ChatPlaceholderIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

export default Messages;
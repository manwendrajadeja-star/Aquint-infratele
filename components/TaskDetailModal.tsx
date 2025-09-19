import React, { useState, useEffect } from 'react';
import { User, Task, TaskStatus, Comment, Attachment, Priority, Frequency, Role } from '../types';

interface TaskDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  onUpdateTask: (updatedTask: Task) => void;
  currentUser: User;
}

const renderCommentContent = (content: string) => {
    const parts = content.split(/(@[\w\s]+)/g);
    return parts.map((part, i) =>
        part.startsWith('@') ? (
            <strong key={i} className="text-sky-600 dark:text-sky-400 font-semibold bg-sky-100 dark:bg-sky-500/20 px-1 rounded">{part}</strong>
        ) : (
            part
        )
    );
};

const ApprovalStatusDisplay: React.FC<{ label: string; approved: boolean; name: string }> = ({ label, approved, name }) => (
    <div className="flex items-center space-x-3">
        {approved ? <CheckCircleIcon className="w-6 h-6 text-green-500" /> : <EmptyCircleIcon className="w-6 h-6 text-gray-400 dark:text-gray-500" />}
        <div>
            <p className="font-medium text-gray-800 dark:text-gray-200">{label}</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">{approved ? `Approved by ${name}` : 'Awaiting approval'}</p>
        </div>
    </div>
);

const TaskDetailModal: React.FC<TaskDetailModalProps> = ({ isOpen, onClose, task, onUpdateTask, currentUser }) => {
  const [newComment, setNewComment] = useState('');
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
    setTimeout(onClose, 300); // Wait for animation
  };

  if (!isOpen || !task) return null;

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    const commentToAdd: Comment = {
      id: `comment-${Date.now()}`,
      author: currentUser,
      content: newComment,
      createdAt: new Date(),
    };

    onUpdateTask({ ...task, comments: [...task.comments, commentToAdd] });
    setNewComment('');
  };
  
  const handleAddAttachment = () => {
    const newAttachment: Attachment = {
        id: `attach-${Date.now()}`,
        name: 'new_document.pdf',
        url: '#',
        type: 'PDF',
        size: '780 KB'
    };
    onUpdateTask({ ...task, attachments: [...task.attachments, newAttachment] });
  };

  const isCurrentUserAssignee = currentUser.id === task.assignee.id;
  const isCurrentUserCreator = currentUser.id === task.creator.id;
  const isCurrentUserAdmin = currentUser.role === Role.COMPANY_ADMIN;

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-start p-4 overflow-y-auto transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-4xl my-8 transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={(e) => e.stopPropagation()}>
        <header className="p-4 sm:p-6 bg-gray-50 dark:bg-slate-800/50 rounded-t-lg border-b border-gray-200 dark:border-gray-700">
           <div className="flex justify-between items-start">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-200 pr-4">{task.title}</h2>
            <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 flex-shrink-0">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
           </div>
           <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
             Created by <span className="font-semibold text-gray-700 dark:text-gray-300">{task.creator.name}</span> &bull; Assigned to <span className="font-semibold text-gray-700 dark:text-gray-300">{task.assignee.name}</span> &bull; Due by <span className="font-semibold text-gray-700 dark:text-gray-300">{task.dueDate.toLocaleDateString()}</span>
           </p>
        </header>

        <main className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
                <div>
                    <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Description</h3>
                    <p className="text-gray-600 dark:text-gray-400 whitespace-pre-wrap">{task.description || 'No description provided.'}</p>
                </div>

                <div>
                    <div className="flex justify-between items-center mb-2">
                        <h3 className="font-semibold text-gray-700 dark:text-gray-300">Attachments ({task.attachments.length})</h3>
                        <button onClick={handleAddAttachment} className="text-sm text-sky-600 dark:text-sky-400 font-semibold hover:text-sky-800 dark:hover:text-sky-300">+ Add</button>
                    </div>
                    <ul className="space-y-2">
                        {task.attachments.map(att => (
                            <li key={att.id} className="flex items-center justify-between p-2 bg-gray-100 dark:bg-slate-700 rounded-md">
                                <div className="flex items-center space-x-3 overflow-hidden">
                                    <FileIcon />
                                    <div className="overflow-hidden">
                                        <a href={att.url} className="font-medium text-gray-800 dark:text-gray-200 hover:underline truncate block">{att.name}</a>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{att.size}</p>
                                    </div>
                                </div>
                                <a href={att.url} download className="text-gray-400 dark:text-gray-500 hover:text-sky-600 dark:hover:text-sky-400 ml-2 flex-shrink-0"><DownloadIcon/></a>
                            </li>
                        ))}
                    </ul>
                </div>

                 <div>
                    <h3 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Comments ({task.comments.length})</h3>
                    <div className="space-y-4">
                        {task.comments.map(comment => (
                            <div key={comment.id} className="flex items-start space-x-3">
                                <img src={comment.author.avatar} alt={comment.author.name} className="w-9 h-9 rounded-full mt-1" />
                                <div className="flex-1">
                                    <div className="bg-gray-100 dark:bg-slate-700 rounded-lg p-3">
                                        <p className="font-semibold text-gray-800 dark:text-gray-200 text-sm">{comment.author.name}</p>
                                        <p className="text-gray-700 dark:text-gray-300 text-sm break-words">{renderCommentContent(comment.content)}</p>
                                    </div>
                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{comment.createdAt.toLocaleString()}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                    <form onSubmit={handleAddComment} className="mt-4 flex items-start space-x-3">
                        <img src={currentUser.avatar} alt={currentUser.name} className="w-9 h-9 rounded-full" />
                        <div className="flex-1">
                          <textarea 
                            value={newComment}
                            onChange={e => setNewComment(e.target.value)}
                            placeholder="Add a comment... Mention with @"
                            rows={2}
                            className="w-full p-2 border border-gray-300 bg-transparent dark:border-gray-600 dark:text-gray-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm"
                          ></textarea>
                          <button type="submit" className="mt-2 px-3 py-1 bg-sky-500 text-white font-semibold text-sm rounded-lg hover:bg-sky-600 transition-transform transform active:scale-95">Post Comment</button>
                        </div>
                    </form>
                </div>
            </div>

            <aside className="space-y-4">
                 <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
                    <h3 className="text-lg font-bold text-gray-800 dark:text-gray-200 mb-3">Completion Workflow</h3>
                    
                    <div className="space-y-4 mb-4">
                      <ApprovalStatusDisplay label="Assignee Approval" approved={task.assigneeApproved} name={task.assignee.name} />
                      <ApprovalStatusDisplay label="Creator Approval" approved={task.creatorApproved} name={task.creator.name} />
                    </div>

                    <div className="space-y-2">
                        {isCurrentUserAssignee && !task.assigneeApproved && task.status !== TaskStatus.COMPLETED && (
                          <button onClick={() => onUpdateTask({ ...task, assigneeApproved: true, status: TaskStatus.IN_REVIEW })} className="w-full px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg hover:bg-sky-600 transition-all transform active:scale-95">Mark My Work as Complete</button>
                        )}
                        {isCurrentUserCreator && !task.creatorApproved && task.status !== TaskStatus.COMPLETED && (
                          <button onClick={() => onUpdateTask({ ...task, creatorApproved: true })} className="w-full px-4 py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-all transform active:scale-95">Approve Completion</button>
                        )}
                        {isCurrentUserCreator && task.assigneeApproved && !task.creatorApproved && task.status !== TaskStatus.COMPLETED && (
                          <button onClick={() => onUpdateTask({ ...task, assigneeApproved: false, status: TaskStatus.IN_PROGRESS })} className="w-full px-4 py-2 bg-yellow-500 text-white font-semibold rounded-lg hover:bg-yellow-600 transition-all transform active:scale-95">Request Changes</button>
                        )}
                        {isCurrentUserAdmin && task.status !== TaskStatus.COMPLETED && (
                          <button onClick={() => onUpdateTask({ ...task, assigneeApproved: true, creatorApproved: true, status: TaskStatus.COMPLETED })} className="w-full px-4 py-2 bg-slate-700 text-white font-semibold rounded-lg hover:bg-slate-800 transition-all transform active:scale-95">Admin: Force Complete Task</button>
                        )}
                        {isCurrentUserAdmin && task.status === TaskStatus.COMPLETED && (
                           <button onClick={() => onUpdateTask({ ...task, assigneeApproved: false, creatorApproved: false, status: TaskStatus.IN_PROGRESS })} className="w-full px-4 py-2 bg-red-500 text-white font-semibold rounded-lg hover:bg-red-600 transition-all transform active:scale-95">Admin: Re-open Task</button>
                        )}
                    </div>

                    <div className="mt-4 pt-4 border-t dark:border-gray-600">
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {task.status === TaskStatus.COMPLETED ? "This task is completed." : "This task requires approval from both the assignee and creator to be marked as Completed."}
                      </p>
                    </div>

                </div>
                <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Priority</h4>
                    <p className={`px-2 py-1 text-sm font-bold text-white rounded-full inline-block ${ {High: 'bg-orange-500', Medium: 'bg-yellow-500', Low: 'bg-green-500', Urgent: 'bg-red-500'}[task.priority] }`}>{task.priority}</p>
                </div>
                <div className="bg-gray-50 dark:bg-slate-700/50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Frequency</h4>
                    <p className="text-gray-800 dark:text-gray-200">{task.frequency}</p>
                </div>
            </aside>
        </main>
      </div>
    </div>
  );
};

// Icons
const FileIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500 dark:text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const CheckCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" className={props.className} fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const EmptyCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" className={props.className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;


export default TaskDetailModal;
import React, { useState, useEffect } from 'react';
import { User, Project, ProjectIssue, IssueStatus, Comment, Attachment } from '../types';

interface IssueDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  issue: ProjectIssue | null;
  project: Project;
  onSaveNew: (issue: ProjectIssue) => void;
  onUpdate: (issue: ProjectIssue) => void;
  currentUser: User;
}

const IssueDetailModal: React.FC<IssueDetailModalProps> = ({ isOpen, onClose, issue, project, onSaveNew, onUpdate, currentUser }) => {
  const [show, setShow] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    if (isOpen) {
        setTitle(issue?.title || '');
        setDescription(issue?.description || '');
        setNewComment('');
        requestAnimationFrame(() => setShow(true));
    } else {
        setShow(false);
    }
  }, [isOpen, issue]);

  const handleClose = () => {
    setShow(false);
    setTimeout(onClose, 300);
  };

  const handleSave = () => {
    if (!title.trim() || !description.trim()) {
      alert('Please provide a title and description.');
      return;
    }
    if (issue) { // Update existing
        // Updates for status, comments etc. are handled by separate functions
    } else { // Create new
        const newIssue: ProjectIssue = {
            id: `issue-${Date.now()}`,
            title,
            description,
            reporter: currentUser,
            status: IssueStatus.OPEN,
            attachments: [],
            comments: [],
            createdAt: new Date(),
            reporterAcknowledgedClose: false,
            managerAcknowledgedClose: false,
        };
        onSaveNew(newIssue);
    }
    handleClose();
  };

  const handlePostComment = () => {
    if (!newComment.trim() || !issue) return;
    const comment: Comment = {
      id: `comm-${Date.now()}`,
      author: currentUser,
      content: newComment,
      createdAt: new Date(),
    };
    onUpdate({ ...issue, comments: [...issue.comments, comment] });
    setNewComment('');
  };
  
  const handleStatusChange = (newStatus: IssueStatus) => {
    if(!issue) return;
    onUpdate({ ...issue, status: newStatus });
  }

  const handleAcknowledgeClose = () => {
    if (!issue) return;
    let updatedIssue = { ...issue };

    if (currentUser.id === issue.reporter.id) {
        updatedIssue.reporterAcknowledgedClose = true;
    }
    if (currentUser.id === project.projectManager.id) {
        updatedIssue.managerAcknowledgedClose = true;
    }

    if (updatedIssue.reporterAcknowledgedClose && updatedIssue.managerAcknowledgedClose) {
        updatedIssue.status = IssueStatus.CLOSED;
    }
    
    onUpdate(updatedIssue);
  };

  return (
    <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-bold dark:text-gray-200">{issue ? 'Issue Details' : 'Report a New Issue'}</h2>
        </header>
        <main className="p-6 space-y-4 overflow-y-auto">
          {issue ? (
            <>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{issue.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Reported by {issue.reporter.name} on {issue.createdAt.toLocaleDateString()}</p>
              <div className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-md">
                <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{issue.description}</p>
              </div>

              {/* Status & Closing Workflow */}
              <div className="p-3 border dark:border-slate-600 rounded-lg">
                <div className="flex justify-between items-center">
                    <label className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</label>
                    <select value={issue.status} onChange={e => handleStatusChange(e.target.value as IssueStatus)} className="form-input text-sm w-48" disabled={issue.status === IssueStatus.CLOSED}>
                        {Object.values(IssueStatus).map((s: IssueStatus) => <option key={s} value={s} disabled={s === IssueStatus.CLOSED && !issue.reporterAcknowledgedClose}>{s}</option>)}
                    </select>
                </div>
                {issue.status === IssueStatus.RESOLVED && (
                    <div className="mt-4 pt-4 border-t dark:border-slate-600 space-y-2">
                        <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Awaiting Closing Acknowledgement:</p>
                        <AcknowledgementStatus user={issue.reporter} label="Reporter" isAcknowledged={issue.reporterAcknowledgedClose} />
                        <AcknowledgementStatus user={project.projectManager} label="Project Manager" isAcknowledged={issue.managerAcknowledgedClose} />
                        
                        {(currentUser.id === issue.reporter.id && !issue.reporterAcknowledgedClose || currentUser.id === project.projectManager.id && !issue.managerAcknowledgedClose) && (
                           <button onClick={handleAcknowledgeClose} className="mt-2 w-full px-4 py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-600 transition-all text-sm">Acknowledge & Close</button>
                        )}
                    </div>
                )}
              </div>

              {/* Comments */}
              <div>
                <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-2">Comments</h4>
                <div className="space-y-3">
                    {issue.comments.map(comment => (
                        <div key={comment.id} className="flex items-start gap-2">
                            <img src={comment.author.avatar} alt={comment.author.name} className="w-8 h-8 rounded-full" />
                            <div className="p-2 bg-gray-100 dark:bg-slate-700 rounded-lg flex-1">
                                <p className="font-semibold text-sm">{comment.author.name}</p>
                                <p className="text-sm">{comment.content}</p>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="mt-3 flex items-start gap-2">
                    <img src={currentUser.avatar} alt={currentUser.name} className="w-8 h-8 rounded-full" />
                    <textarea value={newComment} onChange={e => setNewComment(e.target.value)} rows={2} placeholder="Add a comment..." className="form-input flex-1 text-sm" />
                    <button onClick={handlePostComment} className="px-3 py-1 bg-sky-500 text-white font-semibold text-sm rounded-lg hover:bg-sky-600">Post</button>
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Issue Title</label>
                <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="form-input" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} className="form-input" required></textarea>
              </div>
            </>
          )}
        </main>
        <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t dark:border-gray-700">
          <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-transparent rounded-lg hover:bg-gray-200 dark:text-gray-200 dark:hover:bg-gray-600">Cancel</button>
          {!issue && <button type="button" onClick={handleSave} className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600">Report Issue</button>}
        </footer>
         <style>{`
          .form-input {
              width: 100%;
              padding: 0.5rem 0.75rem;
              border-radius: 0.375rem;
              outline: none;
              background-color: white;
              border: 1px solid #D1D5DB;
          }
          .dark .form-input {
              background-color: #374151;
              border-color: #4B5563;
              color: #E5E7EB;
          }
          .dark .form-input option {
              background-color: #374151;
          }
          .form-input:focus {
              box-shadow: 0 0 0 1px #3b82f6;
              border-color: #3b82f6;
          }
        `}</style>
      </div>
    </div>
  );
};

const AcknowledgementStatus: React.FC<{ user: User; label: string; isAcknowledged: boolean }> = ({ user, label, isAcknowledged }) => (
    <div className="flex items-center gap-2 text-sm">
        {isAcknowledged ? <CheckCircleIcon className="w-5 h-5 text-green-500" /> : <EmptyCircleIcon className="w-5 h-5 text-gray-400" />}
        <span className="font-medium text-gray-700 dark:text-gray-300">{label}:</span>
        <span className="text-gray-600 dark:text-gray-400">{user.name}</span>
        {isAcknowledged && <span className="text-green-600 dark:text-green-400 font-semibold">(Acknowledged)</span>}
    </div>
);

const CheckCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" className={props.className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const EmptyCircleIcon = (props: React.SVGProps<SVGSVGElement>) => <svg xmlns="http://www.w3.org/2000/svg" className={props.className} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;

export default IssueDetailModal;
import React, { useState, useMemo, useRef } from 'react';
import { User, UserFile, UserFolder } from '../types';

interface DocumentsProps {
  currentUser: User;
  userFiles: UserFile[];
  userFolders: UserFolder[];
  onUploadFile: (file: File, folderId: string | null) => void;
  onCreateFolder: (folderName: string, parentId: string | null) => void;
}

const Documents: React.FC<DocumentsProps> = ({ currentUser, userFiles, userFolders, onUploadFile, onCreateFolder }) => {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [isCreatingFolder, setIsCreatingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Breadcrumb navigation logic
  const breadcrumb = useMemo(() => {
    const trail: { id: string | null; name: string }[] = [];
    let currentId = currentFolderId;
    while (currentId !== null) {
      const folder = userFolders.find(f => f.id === currentId);
      if (!folder) break;
      trail.unshift({ id: folder.id, name: folder.name });
      currentId = folder.parentId;
    }
    return [{ id: null, name: 'My Drive' }, ...trail];
  }, [currentFolderId, userFolders]);

  // Filter files and folders for the current view
  const currentFolders = useMemo(() => userFolders.filter(f => f.parentId === currentFolderId), [currentFolderId, userFolders]);
  const currentFiles = useMemo(() => userFiles.filter(f => f.folderId === currentFolderId), [currentFolderId, userFiles]);

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      onCreateFolder(newFolderName.trim(), currentFolderId);
      setNewFolderName('');
      setIsCreatingFolder(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onUploadFile(e.target.files[0], currentFolderId);
      if(e.target) e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">My Documents</h2>
            <nav aria-label="breadcrumb" className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                {breadcrumb.map((crumb, index) => (
                    <React.Fragment key={crumb.id || 'root'}>
                        <button onClick={() => setCurrentFolderId(crumb.id)} className="hover:underline disabled:no-underline disabled:cursor-default" disabled={index === breadcrumb.length-1}>
                            {crumb.name}
                        </button>
                        {index < breadcrumb.length - 1 && <span className="mx-1">/</span>}
                    </React.Fragment>
                ))}
            </nav>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button onClick={() => setIsCreatingFolder(true)} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-semibold rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700 transition-all text-sm">
            <FolderPlusIcon /> New Folder
          </button>
          <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
          <button onClick={() => fileInputRef.current?.click()} className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2 bg-sky-500 text-white font-semibold rounded-lg shadow hover:bg-sky-600 transition-all text-sm">
            <UploadIcon /> Upload File
          </button>
        </div>
      </header>

      <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
        <ul className="space-y-1">
          {isCreatingFolder && (
            <li className="flex items-center gap-3 p-2 bg-sky-50 dark:bg-sky-500/10 rounded-md">
              <FolderIcon />
              <input type="text" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} placeholder="Folder name" className="flex-1 bg-transparent text-sm focus:outline-none" autoFocus onKeyDown={e => { if (e.key === 'Enter') handleCreateFolder(); if(e.key === 'Escape') setIsCreatingFolder(false); }} />
              <button onClick={handleCreateFolder} className="text-green-600 hover:text-green-800"><CheckIcon/></button>
              <button onClick={() => setIsCreatingFolder(false)} className="text-red-500 hover:text-red-700"><CloseIcon/></button>
            </li>
          )}
          {currentFolders.map(folder => (
            <li key={folder.id}>
              <button onClick={() => setCurrentFolderId(folder.id)} className="w-full flex items-center gap-3 p-2 text-sm text-left font-medium text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700/50">
                <FolderIcon /> {folder.name}
              </button>
            </li>
          ))}
          {currentFiles.map(file => (
            <li key={file.id} className="flex items-center gap-3 p-2 text-sm text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-100 dark:hover:bg-slate-700/50">
              <FileIcon type={file.type} />
              <span className="flex-1 truncate">{file.name}</span>
              <span className="text-xs text-gray-400">{file.size}</span>
              <a href={file.url} download className="text-gray-400 hover:text-sky-500 ml-2 p-1"><DownloadIcon/></a>
            </li>
          ))}
          {!isCreatingFolder && currentFolders.length === 0 && currentFiles.length === 0 && (
            <p className="text-center text-sm text-gray-500 dark:text-gray-400 py-12">This folder is empty. Upload a file or create a new folder.</p>
          )}
        </ul>
      </div>
    </div>
  );
};

const FolderPlusIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2-2H5a2 2 0 01-2-2z" /></svg>;
const UploadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>;
const FolderIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-sky-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>;
const CheckIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>;
const CloseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
const DownloadIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>;
const FileIcon: React.FC<{type: string}> = ({ type }) => {
    if (type.startsWith('image')) return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
    if (type.includes('pdf')) return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
    return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
};

export default Documents;
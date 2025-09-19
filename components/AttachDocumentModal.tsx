import React, { useState, useMemo, useEffect } from 'react';
import { UserFile, UserFolder } from '../types';

interface AttachDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  userFiles: UserFile[];
  userFolders: UserFolder[];
  onAttach: (files: UserFile[]) => void;
}

const AttachDocumentModal: React.FC<AttachDocumentModalProps> = ({ isOpen, onClose, userFiles, userFolders, onAttach }) => {
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<UserFile[]>([]);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSelectedFiles([]);
      setCurrentFolderId(null);
      requestAnimationFrame(() => setShow(true));
    } else {
      setShow(false);
    }
  }, [isOpen]);

  const handleClose = () => {
    setShow(false);
    setTimeout(onClose, 300);
  };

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

  const currentFolders = useMemo(() => userFolders.filter(f => f.parentId === currentFolderId), [currentFolderId, userFolders]);
  const currentFiles = useMemo(() => userFiles.filter(f => f.folderId === currentFolderId), [currentFolderId, userFiles]);

  const handleFileSelect = (file: UserFile) => {
    setSelectedFiles(prev =>
      prev.find(f => f.id === file.id)
        ? prev.filter(f => f.id !== file.id)
        : [...prev, file]
    );
  };

  if (!isOpen) return null;

  return (
    <div className={`fixed inset-0 bg-black z-[60] flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
      <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg h-[70vh] flex flex-col transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b dark:border-gray-700">
          <h2 className="text-xl font-bold dark:text-gray-200">Attach Documents</h2>
        </header>
        <main className="p-4 flex-1 overflow-y-auto">
          <nav className="text-sm text-gray-500 dark:text-gray-400 mb-3 p-2 bg-gray-50 dark:bg-slate-700/50 rounded-md">
            {breadcrumb.map((c, i) => <React.Fragment key={c.id || 'r'}>{i > 0 && ' / '}<button onClick={() => setCurrentFolderId(c.id)} className="hover:underline" disabled={i === breadcrumb.length - 1}>{c.name}</button></React.Fragment>)}
          </nav>
          <ul className="space-y-1">
            {currentFolders.map(folder => (
              <li key={folder.id}><button onClick={() => setCurrentFolderId(folder.id)} className="w-full flex items-center gap-3 p-2 text-sm text-left font-medium rounded-md hover:bg-gray-100 dark:hover:bg-slate-700"><FolderIcon />{folder.name}</button></li>
            ))}
            {currentFiles.map(file => (
              <li key={file.id}>
                <label className={`w-full flex items-center gap-3 p-2 text-sm rounded-md cursor-pointer ${selectedFiles.some(f=>f.id===file.id) ? 'bg-sky-100 dark:bg-sky-500/20' : 'hover:bg-gray-100 dark:hover:bg-slate-700'}`}>
                  <input type="checkbox" checked={selectedFiles.some(f=>f.id===file.id)} onChange={() => handleFileSelect(file)} className="h-4 w-4 rounded" />
                  <FileIcon type={file.type} />
                  <span className="flex-1 truncate">{file.name}</span>
                  <span className="text-xs text-gray-400">{file.size}</span>
                </label>
              </li>
            ))}
          </ul>
        </main>
        <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t dark:border-gray-700">
          <button type="button" onClick={handleClose} className="px-4 py-2 text-sm font-semibold rounded-lg bg-gray-200 hover:bg-gray-300 dark:bg-slate-600 dark:text-gray-200">Cancel</button>
          <button type="button" onClick={() => onAttach(selectedFiles)} className="px-4 py-2 text-sm font-semibold rounded-lg bg-sky-500 text-white hover:bg-sky-600">Attach ({selectedFiles.length})</button>
        </footer>
      </div>
    </div>
  );
};

const FolderIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-sky-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>;
const FileIcon: React.FC<{ type: string }> = ({ type }) => {
  if (type.startsWith('image')) return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
  if (type.includes('pdf')) return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
  return <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
};

export default AttachDocumentModal;

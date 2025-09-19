import React, { useState, useEffect, useRef } from 'react';
import { CustomForm } from '../types';

declare const QRCode: any;

interface ShareFormModalProps {
    isOpen: boolean;
    onClose: () => void;
    form: CustomForm | null;
}

const ShareFormModal: React.FC<ShareFormModalProps> = ({ isOpen, onClose, form }) => {
    const [show, setShow] = useState(false);
    const [copied, setCopied] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const shareUrl = form ? `https://teamsync.dev/form/${form.id}` : '';

    useEffect(() => {
        if (isOpen) {
            setShow(true);
            if (canvasRef.current && form) {
                 QRCode.toCanvas(canvasRef.current, shareUrl, { 
                    width: 200, margin: 2,
                    color: {
                        dark: document.documentElement.classList.contains('dark') ? '#FFFFFF' : '#000000',
                        light: '#00000000'
                    }
                 }, (error: any) => { if (error) console.error(error) });
            }
        } else {
            setShow(false);
            setCopied(false);
        }
    }, [isOpen, form, shareUrl]);

    const handleCopy = () => {
        navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!isOpen || !form) return null;

    return (
        <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={onClose}>
            <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-md transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b dark:border-gray-700">
                    <h2 className="text-xl font-bold dark:text-gray-200">Share Form</h2>
                </header>
                <main className="p-6 space-y-4 text-center">
                    <p className="text-gray-600 dark:text-gray-300">Share this form via the link or QR code below.</p>
                    <canvas ref={canvasRef} className="mx-auto rounded-lg border-4 border-white dark:border-slate-700 shadow-md" />
                    <div className="flex items-center space-x-2 p-2 bg-gray-100 dark:bg-slate-700 rounded-lg">
                        <input type="text" value={shareUrl} readOnly className="flex-1 bg-transparent text-sm text-gray-700 dark:text-gray-300 focus:outline-none" />
                        <button onClick={handleCopy} className="px-3 py-1 text-sm font-semibold rounded-md bg-sky-500 text-white hover:bg-sky-600 transition-colors">
                            {copied ? 'Copied!' : 'Copy'}
                        </button>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default ShareFormModal;

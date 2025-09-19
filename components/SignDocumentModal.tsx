import React, { useState, useEffect, useRef } from 'react';
import { SignatureRequest, SignatureType, GeoLocation, SigneeStatus } from '../types';

interface SignDocumentModalProps {
    isOpen: boolean;
    onClose: () => void;
    request: SignatureRequest | null;
    onSign: (request: SignatureRequest, signatureData: string, signatureType: SignatureType, location: GeoLocation) => void;
}

const SignDocumentModal: React.FC<SignDocumentModalProps> = ({ isOpen, onClose, request, onSign }) => {
    const [show, setShow] = useState(false);
    const [activeTab, setActiveTab] = useState<SignatureType>('typed');
    const [typedName, setTypedName] = useState('');
    const [location, setLocation] = useState<GeoLocation | null>(null);
    const [error, setError] = useState('');
    const [uploadedImage, setUploadedImage] = useState<string | null>(null);

    // Canvas state
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [hasDrawn, setHasDrawn] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setShow(true);
            // FIX: Corrected logic to find the current signee and set their name. The property 'signee' does not exist on 'request'.
            if (request) {
                const currentSignee = request.signees.find(s => s.status === SigneeStatus.PENDING_SIGNATURE);
                if (currentSignee) {
                    setTypedName(currentSignee.user.name);
                }
            }
            getLocation();
        } else {
            setShow(false);
        }
    }, [isOpen, request]);
    
    // Canvas setup effect
    useEffect(() => {
        // FIX: Corrected signature type from 'draw' to 'drawn'.
        if (isOpen && activeTab === 'drawn' && canvasRef.current) {
            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d');
            if(ctx) {
                ctx.strokeStyle = "#000000";
                ctx.lineWidth = 2;
            }
        }
    }, [isOpen, activeTab]);

    const handleClose = () => {
        setShow(false);
        setTimeout(() => {
            setTypedName('');
            setUploadedImage(null);
            clearCanvas();
            onClose();
        }, 300);
    };

    const getLocation = () => {
        navigator.geolocation.getCurrentPosition(
            (position) => setLocation({ latitude: position.coords.latitude, longitude: position.coords.longitude, address: 'Geolocation Captured' }),
            () => setLocation({ latitude: 0, longitude: 0, address: 'Location Unavailable' })
        );
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUploadedImage(reader.result as string);
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };
    
    // Canvas Drawing Handlers
    const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        
        const pos = getPos(e);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        setIsDrawing(true);
        setHasDrawn(true);
    };

    const draw = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const pos = getPos(e);
        ctx.lineTo(pos.x, pos.y);
        ctx.stroke();
    };

    const stopDrawing = () => setIsDrawing(false);
    const clearCanvas = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            setHasDrawn(false);
        }
    };
    
    const getPos = (e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current!;
        const rect = canvas.getBoundingClientRect();
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        return {
            x: clientX - rect.left,
            y: clientY - rect.top,
        };
    };


    const handleSign = () => {
        if (!request || !location) {
            setError('Could not process signature. Please try again.');
            return;
        }

        let signatureData = '';
        if (activeTab === 'typed' && typedName.trim()) {
            signatureData = typedName.trim();
        // FIX: Corrected signature type from 'draw' to 'drawn'.
        } else if (activeTab === 'drawn' && hasDrawn && canvasRef.current) {
            signatureData = canvasRef.current.toDataURL('image/png');
        } else if (activeTab === 'uploaded' && uploadedImage) {
            signatureData = uploadedImage;
        }

        if (signatureData) {
            onSign(request, signatureData, activeTab, location);
        } else {
            // FIX: Corrected signature type from 'draw' to 'drawn'.
            alert(`Please ${activeTab === 'typed' ? 'type your name' : activeTab === 'drawn' ? 'draw your signature' : 'upload an image'}.`);
        }
    };

    if (!isOpen || !request) return null;

    return (
        <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ${show ? 'bg-opacity-50' : 'bg-opacity-0'}`} onClick={handleClose}>
            <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-lg transition-all duration-300 ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b dark:border-gray-700"><h2 className="text-xl font-bold dark:text-gray-200">Sign: {request.document.name}</h2></header>
                <main className="p-6 space-y-4">
                    <div className="border-b border-gray-200 dark:border-gray-700">
                        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
                            <TabButton label="Type" isActive={activeTab === 'typed'} onClick={() => setActiveTab('typed')} />
                            {/* FIX: Corrected signature type from 'draw' to 'drawn'. */}
                            <TabButton label="Draw" isActive={activeTab === 'drawn'} onClick={() => setActiveTab('drawn')} />
                            <TabButton label="Upload" isActive={activeTab === 'uploaded'} onClick={() => setActiveTab('uploaded')} />
                        </nav>
                    </div>
                    <div className="min-h-[150px] flex items-center justify-center">
                        {activeTab === 'typed' && <input type="text" value={typedName} onChange={e => setTypedName(e.target.value)} className="w-full text-center px-3 py-2 border-b-2 dark:border-gray-600 font-serif italic text-3xl dark:bg-slate-700 dark:text-white focus:outline-none focus:border-sky-500" />}
                        {/* FIX: Corrected signature type from 'draw' to 'drawn'. */}
                        {activeTab === 'drawn' && <div className="w-full text-center"><canvas ref={canvasRef} width="400" height="150" className="border dark:border-gray-600 rounded-md mx-auto" onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing} onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing}></canvas><button onClick={clearCanvas} className="text-xs text-sky-600 hover:underline mt-1">Clear</button></div>}
                        {activeTab === 'uploaded' && <div className="w-full text-center">{uploadedImage ? <img src={uploadedImage} alt="Signature preview" className="max-h-[150px] mx-auto border p-2" /> : <input type="file" accept="image/*" onChange={handleFileChange} />}</div>}
                    </div>
                </main>
                <footer className="p-4 bg-gray-50 dark:bg-slate-800/50 flex justify-end space-x-2 border-t dark:border-gray-700">
                    <button type="button" onClick={handleClose} className="btn-secondary">Cancel</button>
                    <button type="button" onClick={handleSign} className="btn-primary">Sign and Submit</button>
                </footer>
                 <style>{`
                  .btn-primary { padding: 0.5rem 1rem; border-radius: 0.5rem; background-color: #0ea5e9; color: white; font-weight: 600; }
                  .btn-primary:hover { background-color: #0284c7; }
                  .btn-secondary { padding: 0.5rem 1rem; border-radius: 0.5rem; background-color: #e5e7eb; font-weight: 600; }
                  .dark .btn-secondary { background-color: #4b5563; color: #e5e7eb; }
                  .btn-secondary:hover { background-color: #d1d5db; }
                  .dark .btn-secondary:hover { background-color: #6b7280; }
                `}</style>
            </div>
        </div>
    );
};

const TabButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; }> = ({ label, isActive, onClick }) => (
  <button onClick={onClick} className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm focus:outline-none ${isActive ? 'border-sky-500 text-sky-600 dark:text-sky-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'}`}>
    {label}
  </button>
);

export default SignDocumentModal;

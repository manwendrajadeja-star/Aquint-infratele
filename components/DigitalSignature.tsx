import React, { useState, useMemo } from 'react';
import { User, SignatureRequest, SigneeStatus, SignatureRequestOverallStatus, SignatureAction, GeoLocation } from '../types';

interface DigitalSignatureProps {
    currentUser: User;
    allUsers: User[];
    requests: SignatureRequest[];
    onOpenNewRequest: () => void;
    onSignRequest: (request: SignatureRequest) => void;
    onUpdateRequest: (request: SignatureRequest) => void;
}

const getOverallStatusColor = (status: SignatureRequestOverallStatus) => {
    switch (status) {
        case SignatureRequestOverallStatus.IN_PROGRESS:
            return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-400';
        case SignatureRequestOverallStatus.COMPLETED:
            return 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-400';
    }
};

const DigitalSignature: React.FC<DigitalSignatureProps> = ({ currentUser, requests, onOpenNewRequest, onSignRequest, onUpdateRequest }) => {
    const [activeTab, setActiveTab] = useState('awaiting_signature');
    const [detailedRequest, setDetailedRequest] = useState<SignatureRequest | null>(null);

    const myRequests = useMemo(() => requests.filter(r => r.requester.id === currentUser.id), [requests, currentUser.id]);
    const awaitingMySignature = useMemo(() => requests.filter(r => r.signees.some(s => s.user.id === currentUser.id && s.status === SigneeStatus.PENDING_SIGNATURE)), [requests, currentUser.id]);
    const completedRequests = useMemo(() => requests.filter(r => r.status === SignatureRequestOverallStatus.COMPLETED && (r.requester.id === currentUser.id || r.signees.some(s => s.user.id === currentUser.id))), [requests, currentUser.id]);

    const tabs = [
        { id: 'awaiting_signature', label: `Waiting for My Sign (${awaitingMySignature.length})` },
        { id: 'my_requests', label: `Assigned by Me (${myRequests.length})` },
        { id: 'completed', label: `Completed (${completedRequests.length})` },
    ];
    
    const handleCardClick = (request: SignatureRequest) => {
        const isMyTurnToSign = request.signees.some(s => s.user.id === currentUser.id && s.status === SigneeStatus.PENDING_SIGNATURE);
        if (isMyTurnToSign) {
            onSignRequest(request);
        } else {
            setDetailedRequest(request);
        }
    };

    if (detailedRequest) {
        return <SignatureDetailView request={detailedRequest} onBack={() => setDetailedRequest(null)} currentUser={currentUser} />;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-200">Digital Signatures</h2>
                <button onClick={onOpenNewRequest} className="bg-sky-500 text-white font-semibold px-4 py-2 rounded-lg shadow hover:bg-sky-600 transition-colors w-full sm:w-auto">
                    + New Signature Request
                </button>
            </div>

            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm focus:outline-none ${activeTab === tab.id ? 'border-sky-500 text-sky-600 dark:text-sky-400' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200'}`}>
                            {tab.label}
                        </button>
                    ))}
                </nav>
            </div>

            <div className="space-y-3">
                {activeTab === 'awaiting_signature' && (awaitingMySignature.length > 0 ? awaitingMySignature.map(req => <RequestCard key={req.id} request={req} onClick={() => handleCardClick(req)} />) : <p className="text-center text-gray-500 dark:text-gray-400 py-8">You have no pending signature requests.</p>)}
                {activeTab === 'my_requests' && (myRequests.length > 0 ? myRequests.map(req => <RequestCard key={req.id} request={req} onClick={() => handleCardClick(req)} />) : <p className="text-center text-gray-500 dark:text-gray-400 py-8">You haven't assigned any documents for signature.</p>)}
                {activeTab === 'completed' && (completedRequests.length > 0 ? completedRequests.map(req => <RequestCard key={req.id} request={req} onClick={() => handleCardClick(req)} />) : <p className="text-center text-gray-500 dark:text-gray-400 py-8">No completed signature requests found.</p>)}
            </div>
        </div>
    );
};

const RequestCard: React.FC<{ request: SignatureRequest; onClick: () => void; }> = ({ request, onClick }) => {
    const signedCount = request.signees.filter(s => s.status === SigneeStatus.SIGNED).length;
    const totalSignees = request.signees.length;

    return (
    <div onClick={onClick} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm border dark:border-slate-700 cursor-pointer hover:shadow-md transition-all">
        <div className="flex justify-between items-start">
            <div>
                <p className="font-semibold text-gray-800 dark:text-gray-200">{request.document.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">From: {request.requester.name}</p>
            </div>
            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getOverallStatusColor(request.status)}`}>{request.status} ({signedCount}/{totalSignees})</span>
        </div>
        <div className="mt-2 text-xs text-gray-400 dark:text-gray-500">
            Requested on {new Date(request.createdAt).toLocaleDateString()}
        </div>
    </div>
)};

const SignatureDetailView: React.FC<{ request: SignatureRequest; onBack: () => void, currentUser: User }> = ({ request, onBack, currentUser }) => {
    return (
        <div className="space-y-4">
            <button onClick={onBack} className="flex items-center text-sm text-sky-600 dark:text-sky-400 font-semibold hover:underline">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                Back to List
            </button>
            <div className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                    <h3 className="font-semibold mb-2 dark:text-gray-200">Document Preview</h3>
                    <div className="relative w-full aspect-[8.5/11] bg-gray-100 dark:bg-slate-700 rounded-lg flex items-center justify-center p-8 border dark:border-slate-600">
                        <div className="text-center text-gray-400">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                             <p className="font-bold mt-2">{request.document.name}</p>
                             <p className="text-sm">(Mock Preview)</p>
                        </div>
                         {/* Signature Overlays */}
                        {request.signees.filter(s => s.status === SigneeStatus.SIGNED).map((signer, index) => {
                            const position = { top: `${70 + index * 10}%`, right: '10%' };
                            return (
                                <div key={signer.user.id} className="absolute p-1 border border-dashed dark:border-slate-500" style={position}>
                                    {signer.signatureType === 'typed' ? (
                                        <p className="font-serif italic text-lg dark:text-white">{signer.signatureData}</p>
                                    ) : (
                                        <img src={signer.signatureData} alt="signature" className="h-10 w-24 object-contain" />
                                    )}
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 leading-tight">Signed by {signer.user.name} on {new Date(signer.signedAt!).toLocaleString()}</p>
                                </div>
                            )
                        })}
                    </div>
                </div>
                <div className="space-y-4">
                     <div>
                        <h3 className="font-semibold mb-2 dark:text-gray-200">Signers</h3>
                        <ul className="space-y-2">
                            {request.signees.map(s => <li key={s.user.id} className="flex items-center gap-2 text-sm">
                                {s.status === SigneeStatus.SIGNED ? <CheckCircleIcon className="w-5 h-5 text-green-500" /> : <PendingCircleIcon className="w-5 h-5 text-yellow-500" />}
                                <span className="dark:text-gray-300">{s.user.name}</span>
                            </li>)}
                        </ul>
                    </div>
                     <div>
                        <h3 className="font-semibold mb-2 dark:text-gray-200">Audit Trail</h3>
                        <ul className="space-y-3 text-xs border-l-2 dark:border-slate-600 pl-3">
                            {request.history.map((h, i) => <li key={i}>
                                <p className="font-medium dark:text-gray-300">{h.actor.name} <span className="font-normal text-gray-500 dark:text-gray-400">{h.action.toLowerCase()} the document.</span></p>
                                <p className="text-gray-400 dark:text-gray-500">{new Date(h.timestamp).toLocaleString()}</p>
                            </li>)}
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
};

const CheckCircleIcon = (props: {className: string}) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;
const PendingCircleIcon = (props: {className: string}) => <svg {...props} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>;


export default DigitalSignature;
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { GeoLocation } from '../types';

interface ClockInModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (type: 'in' | 'out', selfie: string, location: GeoLocation) => void;
  type: 'in' | 'out';
}

const ClockInModal: React.FC<ClockInModalProps> = ({ isOpen, onClose, onConfirm, type }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selfie, setSelfie] = useState<string | null>(null);
  const [location, setLocation] = useState<GeoLocation | null>(null);
  const [error, setError] = useState<string>('');
  const [stream, setStream] = useState<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setError('');
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { width: 400, height: 300 } });
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
      }
    } catch (err) {
      console.error("Camera access denied:", err);
      setError('Camera access is required. Please enable it in your browser settings.');
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // In a real app, you might use a geocoding API to get the address
          setLocation({ latitude, longitude, address: 'Mock Address, Near Your Location' });
        },
        () => {
          setError('Location access denied. Using a default location.');
          setLocation({ latitude: 0, longitude: 0, address: 'Location Unavailable' });
        }
      );
    } else {
      setError('Geolocation is not supported by this browser.');
      setLocation({ latitude: 0, longitude: 0, address: 'Location Unavailable' });
    }
  };

  useEffect(() => {
    if (isOpen) {
      startCamera();
      getLocation();
    } else {
      stopCamera();
      setSelfie(null); // Reset selfie on close
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, startCamera]);
  
  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (video && canvas) {
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        setSelfie(canvas.toDataURL('image/png'));
        stopCamera();
      }
    }
  };

  const handleRetake = () => {
    setSelfie(null);
    startCamera();
  };
  
  const handleConfirm = () => {
      if (selfie && location) {
          onConfirm(type, selfie, location);
      } else {
          setError('Please capture a selfie and allow location access.');
      }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4" onClick={onClose}>
      <div className="bg-white rounded-lg shadow-xl w-full max-w-md transform transition-all" onClick={(e) => e.stopPropagation()}>
        <header className="p-4 border-b">
          <h2 className="text-xl font-bold text-gray-800 capitalize">Confirm Clock {type}</h2>
        </header>
        <main className="p-6 space-y-4">
          {error && <p className="text-red-500 bg-red-100 p-2 rounded-md text-sm">{error}</p>}

          <div className="relative w-full aspect-[4/3] bg-gray-200 rounded-lg overflow-hidden flex items-center justify-center">
            {selfie ? (
                <img src={selfie} alt="Selfie" className="w-full h-full object-cover" />
            ) : (
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover"></video>
            )}
            <canvas ref={canvasRef} className="hidden"></canvas>
          </div>
          
          <div className="p-3 bg-gray-100 rounded-md text-sm">
              <p className="font-semibold text-gray-700">Location:</p>
              <p className="text-gray-600">{location ? location.address : 'Fetching location...'}</p>
          </div>

        </main>
        <footer className="p-4 bg-gray-50 flex justify-between items-center">
            <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-transparent rounded-lg hover:bg-gray-200">Cancel</button>
            {!selfie ? (
                <button onClick={handleCapture} disabled={!stream} className="px-4 py-2 text-sm font-semibold text-white bg-sky-500 rounded-lg hover:bg-sky-600 disabled:bg-gray-400">Capture</button>
            ) : (
                <div className="flex space-x-2">
                    <button onClick={handleRetake} className="px-4 py-2 text-sm font-semibold text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300">Retake</button>
                    <button onClick={handleConfirm} className="px-4 py-2 text-sm font-semibold text-white bg-green-500 rounded-lg hover:bg-green-600">Confirm Clock {type}</button>
                </div>
            )}
        </footer>
      </div>
    </div>
  );
};

export default ClockInModal;

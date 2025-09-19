import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';

declare const QRCode: any; // From the CDN script

interface LoginPageProps {
  onLogin: (user: User) => void;
  users: User[];
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin, users }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isQrModalOpen, setQrModalOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Form entrance animation
    const timer = setTimeout(() => setIsMounted(true), 100);
    return () => clearTimeout(timer);
  }, []);

  // Background particle animation effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let particles: { x: number; y: number; vx: number; vy: number; radius: number }[] = [];
    
    const getThemeColors = () => {
        const isDarkMode = document.documentElement.classList.contains('dark');
        return {
            particleColor: isDarkMode ? 'rgba(203, 213, 225, 0.7)' : 'rgba(71, 85, 105, 0.7)',
            lineColor: isDarkMode ? 'rgba(100, 116, 139, 0.3)' : 'rgba(156, 163, 175, 0.3)',
        };
    };

    let { particleColor, lineColor } = getThemeColors();

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      ({ particleColor, lineColor } = getThemeColors());
      createParticles();
    };

    const createParticles = () => {
      particles = [];
      const particleCount = Math.floor((canvas.width * canvas.height) / 20000);
      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          radius: Math.random() * 1.5 + 1,
        });
      }
    };

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = particleColor;
        ctx.fill();
      });

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 150) {
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 1 - distance / 150;
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Also re-run on theme change
    const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
            if (mutation.attributeName === "class") {
                resizeCanvas();
            }
        });
    });
    observer.observe(document.documentElement, { attributes: true });

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      observer.disconnect();
      cancelAnimationFrame(animationFrameId);
    };
  }, []);


  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
      onLogin(user);
    } else {
      setError('Invalid email or password.');
    }
  };

  const sampleQrUsers = users.slice(0, 4); // Show QR codes for the first 4 users as a demo

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-gray-900 flex flex-col justify-center items-center p-4 overflow-hidden relative">
       <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full z-0" />
      <div className={`w-full max-w-sm z-10 transition-all duration-700 ease-out transform ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
        <h1 className="text-2xl font-bold text-center text-sky-600 dark:text-sky-400 mb-2">
          AQUINT INFRATEL INDIA PVT LTD
        </h1>
        <p className="text-center text-gray-600 dark:text-gray-400 mb-8">
          Welcome to your digital workspace. Please log in to continue.
        </p>
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-bold text-center text-gray-800 dark:text-gray-200 mb-6">Welcome Back</h2>
          
          {error && <p className="bg-red-100 text-red-700 p-3 rounded-lg text-sm mb-4">{error}</p>}
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Email Address</label>
              <input 
                type="email"
                value={email}
                onChange={e => { setEmail(e.target.value); setError(''); }}
                className="w-full mt-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white/50 dark:bg-slate-900/50 dark:text-gray-200"
                placeholder="you@example.com"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium text-gray-600 dark:text-gray-300">Password</label>
              <input 
                type="password"
                value={password}
                onChange={e => { setPassword(e.target.value); setError(''); }}
                className="w-full mt-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white/50 dark:bg-slate-900/50 dark:text-gray-200"
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="w-full bg-sky-500 text-white font-bold py-2 px-4 rounded-lg hover:bg-sky-600 transition-all duration-300 transform active:scale-95">
              Login
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm text-gray-500 dark:text-gray-400">Or</span>
            </div>
          </div>

          <button onClick={() => setQrModalOpen(true)} className="w-full flex items-center justify-center gap-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-bold py-2 px-4 rounded-lg hover:bg-gray-50/80 dark:hover:bg-slate-700/80 transition-all duration-300 transform active:scale-95">
             <QrCodeIcon />
             Login with QR Code
          </button>
        </div>
      </div>
      <QrLoginModal 
        isOpen={isQrModalOpen} 
        onClose={() => setQrModalOpen(false)}
        users={sampleQrUsers}
        onLogin={onLogin}
      />
    </div>
  );
};

const QrCodeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707m12.728 0l-.707.707M12 20v-1m0-10a3 3 0 013 3v1h-6v-1a3 3 0 013-3z" /></svg>;

// QR Code Modal
interface QrLoginModalProps {
    isOpen: boolean;
    onClose: () => void;
    users: User[];
    onLogin: (user: User) => void;
}
const QrLoginModal: React.FC<QrLoginModalProps> = ({ isOpen, onClose, users, onLogin }) => {
    const [show, setShow] = useState(false);
    
    useEffect(() => {
        if(isOpen) {
            requestAnimationFrame(() => setShow(true));
        } else {
            setShow(false);
        }
    }, [isOpen]);

    const handleClose = () => {
        setShow(false);
        setTimeout(onClose, 300);
    }
    
    if(!isOpen) return null;

    return (
        <div className={`fixed inset-0 bg-black z-50 flex justify-center items-center p-4 transition-opacity duration-300 ease-in-out ${show ? 'bg-opacity-60' : 'bg-opacity-0'}`} onClick={handleClose}>
            <div className={`bg-white dark:bg-slate-800 rounded-lg shadow-xl w-full max-w-2xl transition-all duration-300 ease-in-out ${show ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`} onClick={e => e.stopPropagation()}>
                <header className="p-4 border-b dark:border-gray-700">
                    <h3 className="text-lg font-bold dark:text-gray-200">Scan to Login</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">For this demo, click a QR code to log in as that user.</p>
                </header>
                <main className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
                    {users.map(user => (
                        <div key={user.id} className="text-center">
                            <QrCodeGenerator data={user.id} onScan={() => onLogin(user)} />
                            <p className="mt-2 font-semibold text-gray-800 dark:text-gray-300">{user.name}</p>
                        </div>
                    ))}
                </main>
            </div>
        </div>
    );
};

const QrCodeGenerator: React.FC<{ data: string; onScan: () => void }> = ({ data, onScan }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        if (canvasRef.current) {
            QRCode.toCanvas(canvasRef.current, data, { 
                errorCorrectionLevel: 'H', 
                width: 150,
                color: {
                    dark: document.documentElement.classList.contains('dark') ? '#FFFFFF' : '#000000',
                    light: '#00000000' // transparent background
                }
             }, (error: any) => {
                if (error) console.error(error);
            });
        }
    }, [data]);

    return (
        <canvas 
            ref={canvasRef} 
            className="mx-auto cursor-pointer rounded-lg border-4 border-white dark:border-slate-700 shadow-md hover:border-sky-500 dark:hover:border-sky-400 transition-all"
            onClick={onScan}
        />
    );
};

export default LoginPage;
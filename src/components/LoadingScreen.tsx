import { useState, useEffect } from 'react';

interface LoadingScreenProps {
  onComplete: () => void;
}

const messages = [
  'Analyzing your data...',
  'Crunching numbers...',
  'Computing body metrics...',
  'Building your health matrix...',
];

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const duration = 2500;
    const interval = 30;
    const increment = 100 / (duration / interval);
    const timer = setInterval(() => {
      setProgress(p => {
        const next = p + increment;
        if (next >= 100) { clearInterval(timer); setTimeout(onComplete, 300); return 100; }
        return next;
      });
    }, interval);
    return () => clearInterval(timer);
  }, [onComplete]);

  useEffect(() => {
    const timer = setInterval(() => setMsgIndex(i => (i + 1) % messages.length), 700);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4">
      <div className="space-y-8 text-center">
        {/* Pulsing logo */}
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-primary glow-text animate-pulse-glow">
          BODY<span className="text-foreground">MATRIX</span>
        </h1>

        {/* Progress bar */}
        <div className="w-64 mx-auto">
          <div className="h-2 bg-secondary rounded-full overflow-hidden">
            <div className="h-full bg-primary rounded-full transition-all duration-100 ease-linear"
              style={{ width: `${progress}%` }} />
          </div>
          <p className="text-sm text-muted-foreground mt-2 font-mono">{Math.round(progress)}%</p>
        </div>

        {/* Rotating message */}
        <p className="text-muted-foreground text-lg h-7 transition-opacity duration-300">
          {messages[msgIndex]}
        </p>
      </div>
    </div>
  );
}

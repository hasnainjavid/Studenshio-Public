import { useState, useEffect, useCallback, useRef } from 'react';
import { Play, Pause, RotateCcw, Coffee, Timer, ChevronUp, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PomodoroSettings } from '@/types';

type TimerMode = 'work' | 'break';

interface TimerBarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const DEFAULT_SETTINGS: PomodoroSettings = {
  workDuration: 25,
  breakDuration: 5,
  tickingSound: false,
  startSound: true,
  endSound: true,
};

const playSound = (frequency: number, duration: number, type: 'start' | 'end' | 'tick' = 'end') => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'start') {
      oscillator.frequency.value = 880;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.3;
    } else if (type === 'end') {
      oscillator.frequency.value = frequency;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.4;
    } else {
      oscillator.frequency.value = 1000;
      oscillator.type = 'sine';
      gainNode.gain.value = 0.05;
    }
    
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (e) {
    console.log('Audio not available');
  }
};

export function TimerBar({ collapsed = false, onToggleCollapse }: TimerBarProps) {
  const [settings] = useState<PomodoroSettings>(DEFAULT_SETTINGS);
  const [mode, setMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(settings.workDuration * 60);
  const [isRunning, setIsRunning] = useState(false);
  const tickIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setTimeLeft(mode === 'work' ? settings.workDuration * 60 : settings.breakDuration * 60);
  }, [mode, settings.workDuration, settings.breakDuration]);

  const switchMode = useCallback(() => {
    const newMode = mode === 'work' ? 'break' : 'work';
    setMode(newMode);
    setTimeLeft(newMode === 'work' ? settings.workDuration * 60 : settings.breakDuration * 60);
    setIsRunning(false);
  }, [mode, settings.workDuration, settings.breakDuration]);

  const handleStart = useCallback(() => {
    if (!isRunning && settings.startSound) {
      playSound(880, 0.15, 'start');
    }
    setIsRunning(!isRunning);
  }, [isRunning, settings.startSound]);

  // Ticking sound
  useEffect(() => {
    if (isRunning && settings.tickingSound) {
      tickIntervalRef.current = setInterval(() => {
        playSound(1000, 0.02, 'tick');
      }, 1000);
    } else if (tickIntervalRef.current) {
      clearInterval(tickIntervalRef.current);
    }
    
    return () => {
      if (tickIntervalRef.current) {
        clearInterval(tickIntervalRef.current);
      }
    };
  }, [isRunning, settings.tickingSound]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (settings.endSound) {
            playSound(523, 0.2, 'end');
            setTimeout(() => playSound(659, 0.2, 'end'), 200);
            setTimeout(() => playSound(784, 0.3, 'end'), 400);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, settings.endSound]);

  const workDuration = settings.workDuration * 60;
  const breakDuration = settings.breakDuration * 60;
  const progress = mode === 'work' 
    ? (workDuration - timeLeft) / workDuration 
    : (breakDuration - timeLeft) / breakDuration;

  if (collapsed) {
    return (
      <div className="bg-card border-t border-border px-2 py-1">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <div className="flex items-center gap-2">
            <Timer className={`w-3 h-3 ${mode === 'work' ? 'text-primary' : 'text-secondary'}`} />
            <span className="font-mono text-sm font-semibold text-foreground">
              {formatTime(timeLeft)}
            </span>
            {isRunning && (
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            className="h-6 w-6 p-0 text-muted-foreground hover:text-foreground"
          >
            <ChevronUp className="w-4 h-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border-t border-border px-4 py-2">
      {/* Progress bar */}
      <div className="h-0.5 bg-muted rounded-full mb-2 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ${
            mode === 'work' ? 'bg-primary' : 'bg-secondary'
          }`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>
      
      <div className="flex items-center justify-between max-w-md mx-auto">
        {/* Timer display */}
        <div className="flex items-center gap-2">
          <Timer className={`w-4 h-4 ${mode === 'work' ? 'text-primary' : 'text-secondary'}`} />
          <span className="font-mono font-semibold text-foreground">
            {formatTime(timeLeft)}
          </span>
          <span className="text-xs text-muted-foreground">
            {mode === 'work' ? 'Focus' : 'Break'}
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={switchMode}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <Coffee className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={resetTimer}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>
          <Button
            variant={isRunning ? 'secondary' : 'default'}
            size="sm"
            onClick={handleStart}
            className="h-8 px-3 gap-1"
          >
            {isRunning ? (
              <>
                <Pause className="w-3 h-3" />
                <span className="text-xs">Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3 h-3" />
                <span className="text-xs">Start</span>
              </>
            )}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onToggleCollapse}
            className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
          >
            <ChevronDown className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
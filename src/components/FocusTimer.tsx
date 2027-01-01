import { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw, Coffee, Settings, Volume2, VolumeX } from 'lucide-react';
import { PomodoroSettings } from '@/types';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

type TimerMode = 'work' | 'break';

const DEFAULT_SETTINGS: PomodoroSettings = {
  workDuration: 25,
  breakDuration: 5,
  tickingSound: false,
  startSound: true,
  endSound: true,
};

// Simple audio context for sounds
const playSound = (frequency: number, duration: number, type: 'start' | 'end' | 'tick' = 'end') => {
  try {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    if (type === 'start') {
      oscillator.frequency.value = 880; // A5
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

export function FocusTimer() {
  const [settings, setSettings] = useState<PomodoroSettings>(DEFAULT_SETTINGS);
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

  // Update timer when settings change
  useEffect(() => {
    if (!isRunning) {
      setTimeLeft(mode === 'work' ? settings.workDuration * 60 : settings.breakDuration * 60);
    }
  }, [settings.workDuration, settings.breakDuration, mode, isRunning]);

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
            // Play end sound sequence
            playSound(523, 0.2, 'end'); // C5
            setTimeout(() => playSound(659, 0.2, 'end'), 200); // E5
            setTimeout(() => playSound(784, 0.3, 'end'), 400); // G5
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

  const updateSetting = <K extends keyof PomodoroSettings>(key: K, value: PomodoroSettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-card rounded-2xl p-5 shadow-soft border border-border mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-foreground">Focus Timer</h2>
        <div className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
              >
                <Settings className="w-4 h-4" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-72" align="end">
              <div className="space-y-4">
                <h3 className="font-semibold text-sm">Timer Settings</h3>
                
                {/* Work Duration */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-sm">Work Duration</Label>
                    <span className="text-sm text-muted-foreground">{settings.workDuration} min</span>
                  </div>
                  <Slider
                    value={[settings.workDuration]}
                    onValueChange={([v]) => updateSetting('workDuration', v)}
                    min={5}
                    max={60}
                    step={5}
                    className="w-full"
                  />
                </div>

                {/* Break Duration */}
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Label className="text-sm">Break Duration</Label>
                    <span className="text-sm text-muted-foreground">{settings.breakDuration} min</span>
                  </div>
                  <Slider
                    value={[settings.breakDuration]}
                    onValueChange={([v]) => updateSetting('breakDuration', v)}
                    min={1}
                    max={30}
                    step={1}
                    className="w-full"
                  />
                </div>

                {/* Sound Settings */}
                <div className="space-y-3 pt-2 border-t border-border">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {settings.tickingSound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                      <Label className="text-sm">Ticking Sound</Label>
                    </div>
                    <Switch 
                      checked={settings.tickingSound} 
                      onCheckedChange={(v) => updateSetting('tickingSound', v)} 
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Start Sound</Label>
                    <Switch 
                      checked={settings.startSound} 
                      onCheckedChange={(v) => updateSetting('startSound', v)} 
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">End Sound</Label>
                    <Switch 
                      checked={settings.endSound} 
                      onCheckedChange={(v) => updateSetting('endSound', v)} 
                    />
                  </div>
                </div>
              </div>
            </PopoverContent>
          </Popover>
          <Button
            variant="ghost"
            size="sm"
            onClick={switchMode}
            className="text-xs gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <Coffee className="w-3.5 h-3.5" />
            {mode === 'work' ? 'Take break' : 'Back to work'}
          </Button>
        </div>
      </div>

      {/* Timer display */}
      <div className="text-center mb-4">
        <div className="text-4xl font-bold tracking-tight text-foreground mb-1">
          {formatTime(timeLeft)}
        </div>
        <p className="text-sm text-muted-foreground">
          {mode === 'work' ? '🎯 Focus session' : '☕ Break time'}
        </p>
      </div>

      {/* Progress bar */}
      <div className="h-1.5 bg-muted rounded-full mb-4 overflow-hidden">
        <div 
          className={`h-full rounded-full transition-all duration-1000 ${
            mode === 'work' ? 'bg-primary' : 'bg-secondary'
          }`}
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      {/* Controls */}
      <div className="flex justify-center gap-2">
        <Button
          variant="outline"
          size="icon"
          onClick={resetTimer}
          className="h-10 w-10"
        >
          <RotateCcw className="w-4 h-4" />
        </Button>
        <Button
          onClick={handleStart}
          className={`h-10 px-6 gap-2 ${
            mode === 'work' 
              ? 'bg-primary hover:bg-primary/90' 
              : 'bg-secondary hover:bg-secondary/90 text-secondary-foreground'
          }`}
        >
          {isRunning ? (
            <>
              <Pause className="w-4 h-4" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              {timeLeft === (mode === 'work' ? workDuration : breakDuration) ? 'Start' : 'Resume'}
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';

export default function PomodoroPage() {
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [workDuration, setWorkDuration] = useState(25);
  const [breakDuration, setBreakDuration] = useState(5);
  const [showSettings, setShowSettings] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setSeconds((prev) => {
          if (prev === 0) {
            setMinutes((prevMin) => {
              if (prevMin === 0) {
                // Timer finished
                handleTimerComplete();
                return prevMin;
              }
              return prevMin - 1;
            });
            return 59;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const handleTimerComplete = () => {
    setIsRunning(false);
    if (!isBreak) {
      // Work session complete, start break
      setIsBreak(true);
      setMinutes(breakDuration);
      setSeconds(0);
    } else {
      // Break complete, start work
      setIsBreak(false);
      setMinutes(workDuration);
      setSeconds(0);
    }
    // Play notification sound (optional)
    if (typeof window !== 'undefined' && 'Notification' in window) {
      new Notification('Pomodoro Timer', {
        body: isBreak ? 'Break complete! Time to work.' : 'Work session complete! Take a break.',
      });
    }
  };

  const handleStartPause = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsBreak(false);
    setMinutes(workDuration);
    setSeconds(0);
  };

  const handleApplySettings = () => {
    setMinutes(workDuration);
    setSeconds(0);
    setIsBreak(false);
    setIsRunning(false);
    setShowSettings(false);
  };

  const formatTime = (min: number, sec: number) => {
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  const progress = isBreak
    ? ((breakDuration * 60 - (minutes * 60 + seconds)) / (breakDuration * 60)) * 100
    : ((workDuration * 60 - (minutes * 60 + seconds)) / (workDuration * 60)) * 100;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-heading font-bold mb-2">Pomodoro Timer</h1>
        <p className="text-[#A9B0B8]">
          Focus on your work with the Pomodoro Technique.
        </p>
      </div>

      <div className="flex justify-center">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{isBreak ? 'Break Time' : 'Work Time'}</CardTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSettings(!showSettings)}
              >
                <Settings className="w-5 h-5" />
              </Button>
            </div>
            <CardDescription>
              {isBreak
                ? 'Take a well-deserved break!'
                : 'Stay focused and productive'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {showSettings ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Work Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="60"
                    value={workDuration}
                    onChange={(e) => setWorkDuration(parseInt(e.target.value) || 25)}
                    className="w-full h-10 rounded-lg border border-[#4F5D75] bg-[#0A0B10] px-3 text-[#E6EEF3]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Break Duration (minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={breakDuration}
                    onChange={(e) => setBreakDuration(parseInt(e.target.value) || 5)}
                    className="w-full h-10 rounded-lg border border-[#4F5D75] bg-[#0A0B10] px-3 text-[#E6EEF3]"
                  />
                </div>
                <Button onClick={handleApplySettings} className="w-full">
                  Apply Settings
                </Button>
              </div>
            ) : (
              <>
                <div className="relative w-64 h-64 mx-auto">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="128"
                      cy="128"
                      r="120"
                      stroke="#11141A"
                      strokeWidth="8"
                      fill="none"
                    />
                    <circle
                      cx="128"
                      cy="128"
                      r="120"
                      stroke={isBreak ? '#4F5D75' : '#00E6A8'}
                      strokeWidth="8"
                      fill="none"
                      strokeDasharray={`${2 * Math.PI * 120}`}
                      strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                      strokeLinecap="round"
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-5xl font-bold text-[#E6EEF3] mb-2">
                        {formatTime(minutes, seconds)}
                      </div>
                      <div className="text-sm text-[#A9B0B8]">
                        {Math.round(progress)}% complete
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 justify-center">
                  <Button
                    onClick={handleStartPause}
                    size="lg"
                    className="flex-1"
                  >
                    {isRunning ? (
                      <>
                        <Pause className="w-5 h-5 mr-2" />
                        Pause
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 mr-2" />
                        Start
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={handleReset}
                    variant="outline"
                    size="lg"
                  >
                    <RotateCcw className="w-5 h-5 mr-2" />
                    Reset
                  </Button>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


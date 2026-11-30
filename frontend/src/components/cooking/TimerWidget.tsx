'use client';

import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Timer, CheckCircle } from 'lucide-react';

interface TimerWidgetProps {
  initialSeconds: number;
  stepNumber: number;
}

export const TimerWidget: React.FC<TimerWidgetProps> = ({ initialSeconds, stepNumber }) => {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isRunning && secondsLeft > 0) {
      interval = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsCompleted(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, secondsLeft]);

  const toggleTimer = () => {
    if (secondsLeft === 0) {
      setSecondsLeft(initialSeconds);
      setIsCompleted(false);
      setIsRunning(true);
    } else {
      setIsRunning(!isRunning);
    }
  };

  const resetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(initialSeconds);
    setIsCompleted(false);
  };

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formatted = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  return (
    <div
      className={`inline-flex items-center gap-3 px-3.5 py-1.5 rounded-2xl border transition-all ${
        isCompleted
          ? 'bg-emerald-100 border-emerald-400 text-emerald-900 animate-bounce'
          : isRunning
          ? 'bg-orange-50 border-orange-300 text-orange-900 shadow-xs'
          : 'bg-white border-slate-200 text-slate-700 shadow-xs'
      }`}
    >
      <div className="flex items-center gap-1.5">
        {isCompleted ? (
          <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
        ) : (
          <Timer
            className={`w-4 h-4 shrink-0 ${
              isRunning ? 'text-orange-500 animate-spin' : 'text-slate-400'
            }`}
          />
        )}
        <span className="font-mono font-extrabold text-xs tracking-wider">
          {formatted}
        </span>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={toggleTimer}
          className={`p-1 rounded-lg transition-colors ${
            isRunning
              ? 'bg-orange-200/80 text-orange-900 hover:bg-orange-300'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
          aria-label={isRunning ? 'Pause Timer' : 'Start Timer'}
        >
          {isRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3 fill-current" />}
        </button>

        <button
          onClick={resetTimer}
          className="p-1 rounded-lg bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-900 transition-colors"
          aria-label="Reset Timer"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

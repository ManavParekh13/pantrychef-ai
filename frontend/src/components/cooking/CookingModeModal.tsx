'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronLeft, ChevronRight, CheckCircle2, Sparkles, Flame, Timer } from 'lucide-react';
import { Recipe, RecipeInstruction } from '../../types';
import { Button } from '../ui/Button';

interface CookingModeModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipe: Recipe;
  onFinishCook?: () => void;
}

export const CookingModeModal: React.FC<CookingModeModalProps> = ({
  isOpen,
  onClose,
  recipe,
  onFinishCook,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  const instructions = recipe.instructions || [];
  const currentStep = instructions[currentStepIndex];

  useEffect(() => {
    if (currentStep?.timerSeconds) {
      setTimerSeconds(currentStep.timerSeconds);
      setIsTimerRunning(false);
    }
  }, [currentStepIndex, currentStep]);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerSeconds]);

  if (!isOpen) return null;

  const totalSteps = instructions.length;
  const isLastStep = currentStepIndex === totalSteps - 1;

  const toggleStepCompleted = (idx: number) => {
    const next = new Set(completedSteps);
    if (next.has(idx)) next.delete(idx);
    else next.add(idx);
    setCompletedSteps(next);
  };

  const handleNext = () => {
    if (currentStepIndex < totalSteps - 1) {
      setCurrentStepIndex(currentStepIndex + 1);
    } else {
      if (onFinishCook) onFinishCook();
      onClose();
    }
  };

  const handlePrev = () => {
    if (currentStepIndex > 0) {
      setCurrentStepIndex(currentStepIndex - 1);
    }
  };

  const progressPercent = Math.round(((currentStepIndex + 1) / totalSteps) * 100);

  const formatTimer = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between overflow-hidden">
      {/* Top Header */}
      <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-slate-900/60 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <Flame className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Cooking Mode · Hands-Free View
            </span>
            <h2 className="text-base sm:text-lg font-extrabold text-white truncate max-w-md sm:max-w-xl">
              {recipe.title}
            </h2>
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          aria-label="Exit Cooking Mode"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-800 h-1.5">
        <div
          className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Large Step Display */}
      <div className="flex-1 flex flex-col justify-center max-w-4xl mx-auto px-6 py-8 w-full">
        <div className="space-y-6">
          {/* Step Indicator Badge */}
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 text-sm font-extrabold">
              Step {currentStepIndex + 1} of {totalSteps}
            </span>

            <button
              onClick={() => toggleStepCompleted(currentStepIndex)}
              className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                completedSteps.has(currentStepIndex)
                  ? 'bg-emerald-600 text-white border-emerald-500'
                  : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-slate-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{completedSteps.has(currentStepIndex) ? 'Completed' : 'Mark as Done'}</span>
            </button>
          </div>

          {/* Large High Contrast Step Instruction */}
          <h3 className="text-2xl sm:text-4xl font-extrabold leading-snug tracking-tight text-slate-100">
            {currentStep?.instruction}
          </h3>

          {/* Chef's Pro Tip if available */}
          {currentStep?.tip && (
            <div className="p-4 rounded-2xl bg-slate-900/80 border border-amber-500/30 flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400 block">Chef's Pro Tip</span>
                <p className="text-sm text-slate-300 mt-0.5">{currentStep.tip}</p>
              </div>
            </div>
          )}

          {/* Dedicated Step Timer if configured */}
          {currentStep?.timerSeconds ? (
            <div className="p-5 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Timer className="w-6 h-6 text-orange-400 animate-pulse" />
                <div>
                  <span className="text-xs font-semibold text-slate-400">Step Timer</span>
                  <span className="text-2xl font-black font-mono text-white block">
                    {formatTimer(timerSeconds)}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="warmth"
                  size="sm"
                  onClick={() => setIsTimerRunning(!isTimerRunning)}
                >
                  {isTimerRunning ? 'Pause' : 'Start Timer'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setIsTimerRunning(false);
                    setTimerSeconds(currentStep.timerSeconds || 120);
                  }}
                  className="text-slate-900"
                >
                  Reset
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Bottom Sticky Step Nav Controller */}
      <div className="px-6 py-6 border-t border-slate-800 bg-slate-900/70 backdrop-blur-md">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <Button
            variant="outline"
            size="lg"
            onClick={handlePrev}
            disabled={currentStepIndex === 0}
            leftIcon={<ChevronLeft className="w-5 h-5" />}
            className="text-slate-900 bg-white hover:bg-slate-100"
          >
            Previous
          </Button>

          <div className="hidden sm:flex items-center gap-2">
            {instructions.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStepIndex(idx)}
                className={`w-3 h-3 rounded-full transition-all ${
                  idx === currentStepIndex
                    ? 'w-8 bg-emerald-500'
                    : completedSteps.has(idx)
                    ? 'bg-emerald-700'
                    : 'bg-slate-700'
                }`}
                aria-label={`Go to step ${idx + 1}`}
              />
            ))}
          </div>

          <Button
            variant={isLastStep ? 'primary' : 'warmth'}
            size="lg"
            onClick={handleNext}
            rightIcon={!isLastStep ? <ChevronRight className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
          >
            {isLastStep ? 'Finish & Log Cook 🎉' : 'Next Step'}
          </Button>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef } from "react";
import { useAudio } from "../../hooks/useAudio";
// 1. Remove storageService
// import { storageService } from "../../services/storageService";
// 2. Import the Redux Mutation
import { useCreateSessionMutation } from "../slices/sessionsApiSlice";
import { ArrowLeft, Square, AlertCircle } from "lucide-react";

const BaselineTest = ({ onComplete, onCancel }) => {
  const [phase, setPhase] = useState("prepare");
  const [seconds, setSeconds] = useState(15);
  const [holdSeconds, setHoldSeconds] = useState(0);
  const { speak } = useAudio();
  const timerRef = useRef(null);

  // 3. Initialize the mutation hook
  const [createSession, { isLoading }] = useCreateSessionMutation();

  useEffect(() => {
    if (phase === "prepare") {
      speak(
        "Relax your body. Inhale and exhale gently. We will begin in 15 seconds."
      );
    }
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (phase === "prepare") {
      if (seconds === 12) speak("Prepare for a deep breath");
      if (seconds <= 5 && seconds > 0) speak(seconds.toString());
      if (seconds === 0) {
        setPhase("hold");
        speak("Hold.");
      }
    }
  }, [seconds, phase, speak]);

  useEffect(() => {
    timerRef.current = window.setInterval(() => {
      if (phase === "prepare") {
        setSeconds((s) => (s > 0 ? s - 1 : 0));
      } else if (phase === "hold") {
        setHoldSeconds((s) => s + 1);
      }
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [phase]);

  // 4. Update the Stop Handler to use the Database
  const handleStop = async () => {
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      // Send data to backend (MongoDB)
      await createSession({
        type: "baseline",
        date: new Date().toISOString(),
        maxHold: holdSeconds, // <--- Saving the result
        status: "completed",
      }).unwrap();

      // Tell Home.jsx we are done so it can refresh the list
      onComplete();
    } catch (err) {
      console.error("Failed to save session:", err);
      alert("Error saving result. Check console.");
    }
  };

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 space-y-12 animate-in fade-in zoom-in-95 duration-500">
      <div className="w-full flex items-center justify-between absolute top-6 left-0 px-6">
        <button
          onClick={onCancel}
          className="p-2 text-slate-400 hover:text-slate-800 transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <span className="text-sm font-semibold text-slate-400 uppercase tracking-widest">
          Baseline Test
        </span>
        <div className="w-10"></div>
      </div>

      <div className="relative flex items-center justify-center">
        {/* Progress Ring */}
        <svg className="w-64 h-64">
          <circle
            className="text-slate-100"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r="120"
            cx="128"
            cy="128"
          />
          <circle
            className={`${
              phase === "hold" ? "text-indigo-600" : "text-emerald-500"
            } progress-ring-circle`}
            strokeWidth="8"
            strokeDasharray={2 * Math.PI * 120}
            strokeDashoffset={
              phase === "prepare" ? 2 * Math.PI * 120 * (seconds / 15) : 0
            }
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r="120"
            cx="128"
            cy="128"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-6xl font-light tracking-tighter text-slate-800">
            {phase === "prepare" ? seconds : holdSeconds}
          </span>
          <span className="text-sm font-semibold uppercase text-slate-400 tracking-widest mt-2">
            {phase === "prepare" ? "Prepare" : "Holding"}
          </span>
        </div>
      </div>

      <div className="text-center space-y-2 max-w-xs">
        <h3 className="text-xl font-bold text-slate-800">
          {phase === "prepare" ? "Take it easy" : "Don't push too hard"}
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed">
          {phase === "prepare"
            ? "Deep diagrammatic inhale to 80% capacity before the timer hits zero."
            : "Focus on staying relaxed. Tap 'Finish' when you need to breathe."}
        </p>
      </div>

      <div className="w-full max-w-xs pt-8">
        {phase === "hold" ? (
          <button
            onClick={handleStop}
            disabled={isLoading} // Disable button while saving
            className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-lg flex items-center justify-center gap-3 active:scale-95 transition-transform disabled:opacity-50"
          >
            <Square fill="white" size={18} />
            {isLoading ? "Saving..." : "Finish Hold"}
          </button>
        ) : (
          <div className="flex items-center gap-3 bg-slate-100 p-4 rounded-2xl">
            <AlertCircle className="text-slate-400 flex-shrink-0" size={20} />
            <p className="text-xs text-slate-600">
              Ensure you're in a safe, seated position. Do not practice in
              water.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BaselineTest;

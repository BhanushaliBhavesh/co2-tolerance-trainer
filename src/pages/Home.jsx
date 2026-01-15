import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux"; // <--- Add useDispatch
import { useGetSessionsQuery } from "../slices/sessionsApiSlice";
import { logout } from "../slices/authSlice"; // <--- Import logout action

import Layout from "../components/Layout";
import Dashboard from "../components/Dashboard";
import BaselineTest from "../views/BaselineTest";
import TrainingSession from "../views/TrainingSession";
import { Timer, Zap, Trash2, ArrowLeft, LogOut } from "lucide-react"; // <--- Ensure LogOut is imported

// --- HELPER: PHONE FRAME ---
const PhoneFrame = ({ children }) => (
  <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 font-sans">
    <div className="w-full max-w-md bg-white h-[850px] rounded-[40px] shadow-2xl overflow-hidden relative border-8 border-gray-900 flex flex-col">
      {children}
    </div>
  </div>
);

const Home = () => {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [view, setView] = useState("main");

  const dispatch = useDispatch(); // <--- Hook to trigger actions

  const { data: sessions, isLoading, refetch } = useGetSessionsQuery();
  const { userInfo } = useSelector((state) => state.auth);

  const latestMaxHold =
    sessions && sessions.length > 0
      ? sessions
          .filter((s) => s.type === "baseline")
          .reduce((max, curr) => Math.max(max, curr.maxHold || 0), 0)
      : 0;

  const handleSessionComplete = () => {
    setView("main");
    setActiveTab("dashboard");
    refetch();
  };

  const handleClearHistory = () => {
    alert("Backend delete required.");
  };

  // --- LOGOUT HANDLER ---
  const handleLogout = () => {
    if (window.confirm("Are you sure you want to log out?")) {
      dispatch(logout()); // <--- This clears user info, forcing App.jsx to show Login
      // Optional: If you have a backend logout endpoint, call it here too.
    }
  };

  // --- FULL SCREEN MODES ---
  if (view === "baseline") {
    return (
      <PhoneFrame>
        <BaselineTest
          onComplete={handleSessionComplete}
          onCancel={() => setView("main")}
        />
      </PhoneFrame>
    );
  }

  if (view === "training") {
    return (
      <PhoneFrame>
        <TrainingSession
          latestMaxHold={latestMaxHold}
          onComplete={handleSessionComplete}
          onCancel={() => setView("main")}
        />
      </PhoneFrame>
    );
  }

  const isTrainingMode = view === "baseline" || view === "training";

  // --- MAIN LAYOUT ---
  return (
    <Layout
      activeTab={activeTab}
      isFullScreen={isTrainingMode}
      onTabChange={(tab) => {
        if (tab === "training_select") setView("training_select");
        else {
          setActiveTab(tab);
          setView("main");
        }
      }}
    >
      {/* 1. DASHBOARD */}
      {view === "main" && activeTab === "dashboard" && <Dashboard />}

      {/* 2. HISTORY */}
      {view === "main" && activeTab === "history" && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-xl font-bold text-slate-800 mb-6">
            Activity Log
          </h2>
          {isLoading ? (
            <div className="text-center py-10 text-slate-400">Loading...</div>
          ) : !sessions || sessions.length === 0 ? (
            <div className="py-20 text-center text-slate-400">
              No logs found.
            </div>
          ) : (
            sessions
              .slice()
              .reverse()
              .map((s) => (
                <div
                  key={s._id || s.id}
                  className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        s.type === "baseline"
                          ? "bg-indigo-50 text-indigo-500"
                          : "bg-emerald-50 text-emerald-500"
                      }`}
                    >
                      {s.type === "baseline" ? (
                        <Timer size={18} />
                      ) : (
                        <Zap size={18} />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-800 capitalize">
                        {s.type} Test
                      </p>
                      <p className="text-[10px] font-medium text-slate-400 uppercase tracking-tighter">
                        {new Date(s.date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-slate-800">
                      {s.maxHold || s.holdDuration}s
                    </p>
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {/* 3. SETTINGS */}
      {view === "main" && activeTab === "settings" && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <h2 className="text-xl font-bold text-slate-800 mb-6">Settings</h2>
          <div className="bg-white p-4 rounded-2xl border border-slate-100">
            <p className="text-gray-500 text-center">
              Audio & Vibration settings coming soon.
            </p>
          </div>
        </div>
      )}

      {/* 4. PROFILE (NOW WITH LOGOUT BUTTON) */}
      {view === "main" && activeTab === "profile" && (
        <div className="flex flex-col items-center py-10 animate-in fade-in duration-500">
          {/* Avatar */}
          <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-full flex items-center justify-center text-white text-3xl font-bold shadow-xl mb-6 ring-4 ring-indigo-50">
            {userInfo?.name?.charAt(0) || "U"}
          </div>
          <h2 className="text-2xl font-bold text-slate-800">
            {userInfo?.name || "User"}
          </h2>
          <p className="text-slate-400 text-sm mb-8">{userInfo?.email}</p>

          {/* Stats Grid */}
          <div className="w-full grid grid-cols-2 gap-4 mb-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
              <p className="text-2xl font-bold text-slate-800">
                {sessions ? sessions.length : 0}
              </p>
              <p className="text-xs text-slate-400 font-medium uppercase mt-1">
                Sessions
              </p>
            </div>
            <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm text-center">
              <p className="text-2xl font-bold text-slate-800">Elite</p>
              <p className="text-xs text-slate-400 font-medium uppercase mt-1">
                Tier
              </p>
            </div>
          </div>

          {/* LOGOUT BUTTON */}
          <button
            onClick={handleLogout}
            className="w-full p-4 bg-white border border-slate-200 rounded-2xl flex items-center justify-center gap-2 text-rose-500 font-bold shadow-sm active:scale-95 transition-all hover:bg-rose-50 hover:border-rose-100"
          >
            <LogOut size={20} />
            Sign Out
          </button>
        </div>
      )}

      {/* 5. TRAINING SELECTION MODAL */}
      {view === "training_select" && (
        <div className="absolute inset-0 bg-white z-[100] p-8 flex flex-col justify-end gap-4 animate-in slide-in-from-bottom-full duration-500">
          <button
            onClick={() => setView("main")}
            className="absolute top-8 left-8 p-2 text-slate-400"
          >
            <ArrowLeft size={24} />
          </button>
          <div className="mb-auto mt-20">
            <h2 className="text-3xl font-bold text-slate-800 mb-4">
              Select Session
            </h2>
          </div>
          <button
            onClick={() => setView("baseline")}
            className="w-full p-6 bg-slate-50 border border-slate-200 rounded-3xl flex items-center justify-between group"
          >
            <div className="text-left">
              <h3 className="text-lg font-bold text-slate-800">
                Baseline Test
              </h3>
            </div>
            <Timer size={28} className="text-indigo-500" />
          </button>
          <button
            onClick={() => setView("training")}
            className="w-full p-6 bg-indigo-600 rounded-3xl flex items-center justify-between text-white shadow-xl"
          >
            <div className="text-left">
              <h3 className="text-lg font-bold">Training Session</h3>
            </div>
            <Zap fill="white" size={28} />
          </button>
        </div>
      )}
    </Layout>
  );
};

export default Home;

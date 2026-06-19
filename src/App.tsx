/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { DataProvider, useData } from "./lib/DataContext";
import { LandingPage } from "./components/LandingPage";
import { Dashboard } from "./components/Dashboard";
import { Leaf } from "lucide-react";

const AppContent: React.FC = () => {
  const { user, loading } = useData();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-4" id="app-loader">
        <div className="relative flex items-center justify-center" id="loader-symbol">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500 animate-spin flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <Leaf className="w-6 h-6" />
          </div>
          <span className="absolute -inset-2 rounded-full border border-teal-500/10 animate-ping"></span>
        </div>
        <div className="text-center space-y-1" id="loader-captions">
          <h3 className="font-sans font-bold text-slate-800 text-sm">CarbonTrack Loader</h3>
          <p className="text-[10px] text-slate-400 font-semibold tracking-wider uppercase">Reviewing Carbon Parameters...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LandingPage />;
  }

  return <Dashboard />;
};

export default function App() {
  return (
    <DataProvider>
      <AppContent />
    </DataProvider>
  );
}

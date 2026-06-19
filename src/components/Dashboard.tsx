import React, { useState } from "react";
import { useData } from "../lib/DataContext";
import { HomeView } from "./HomeView";
import { LogView } from "./LogView";
import { InsightsView } from "./InsightsView";
import { GoalsView } from "./GoalsView";
import { ProfileView } from "./ProfileView";
import { 
  Home, PlusCircle, Lightbulb, Trophy, User, Leaf, LogOut, Sun, Moon 
} from "lucide-react";

export const Dashboard: React.FC = () => {
  const { preferences, logout } = useData();
  const [activeTab, setActiveTab] = useState<"home" | "log" | "insights" | "goals" | "profile">("home");

  const navItems = [
    { id: "home", label: "Home", icon: Home },
    { id: "log", label: "Log", icon: PlusCircle },
    { id: "insights", label: "Insights", icon: Lightbulb },
    { id: "goals", label: "Goals", icon: Trophy },
    { id: "profile", label: "Profile", icon: User }
  ] as const;

  const renderActiveView = () => {
    switch (activeTab) {
      case "home":
        return <HomeView />;
      case "log":
        return <LogView />;
      case "insights":
        return <InsightsView />;
      case "goals":
        return <GoalsView />;
      case "profile":
        return <ProfileView />;
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] text-[#E5E5E5] font-sans flex flex-col justify-between" id="dashboard-outer">
      {/* Top Header */}
      <header className="px-6 py-4 bg-[#0A0A0A] border-b border-white/5 flex justify-between items-center sticky top-0 z-40 shadow-sm" id="dashboard-header">
        <div className="flex items-center space-x-2" id="db-header-logo">
          <div className="w-8 h-8 rounded-xl bg-[#C5A059] text-black flex items-center justify-center shadow-md shadow-[#C5A059]/10">
            <Leaf className="w-4.5 h-4.5" />
          </div>
          <span className="font-serif text-lg tracking-tight text-white">CarbonTrack</span>
        </div>

        {/* Dynamic header summary elements */}
        <div className="flex items-center space-x-4" id="db-header-right">
          <div className="hidden sm:flex flex-col text-right" id="db-header-user-badge">
            <span className="text-xs font-bold text-white">{preferences?.displayName || "Elena Richardson"}</span>
            <span className="text-[10px] text-white/40 font-medium">{preferences?.region || "United Kingdom"}</span>
          </div>

          <button 
            type="button"
            onClick={logout}
            className="p-2 bg-white/5 border border-white/10 rounded-xl hover:bg-red-950/30 text-white/50 hover:text-red-400 transition-colors shadow-sm"
            title="Sign Out"
            id="db-header-logout"
          >
            <LogOut className="w-4.5 h-4.5" />
          </button>
        </div>
      </header>

      {/* Main content body panel */}
      <main className="flex-grow max-w-6xl mx-auto w-full px-5 py-6 pb-24 md:pb-28" id="dashboard-main-viewport">
        {renderActiveView()}
      </main>

      {/* Bottom Navigation Drawer/Sill Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-[#0A0A0A]/90 backdrop-blur-md border-t border-white/5 py-2.5 px-4 block z-50 shadow-lg" id="dashboard-nav-bar">
        <div className="max-w-md mx-auto flex justify-between items-center" id="nav-itens-inner">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                type="button"
                className={`flex flex-col items-center space-y-1 py-1 px-3 rounded-2xl transition-all relative ${isActive ? "text-[#C5A059] scale-105" : "text-white/40 hover:text-white/75"}`}
                id={`nav-tab-tab-${item.id}`}
              >
                {/* Active status bubble backing */}
                {isActive && (
                  <span className="absolute inset-0 bg-[#C5A059]/10 rounded-2xl scale-120 -z-10 animate-pulse"></span>
                )}
                <Icon className={`w-5.5 h-5.5 transition-transform duration-300 ${isActive ? 'scale-110' : ''}`} />
                <span className="text-[10px] font-bold tracking-wide uppercase font-sans select-none">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

import React, { useState } from "react";
import { useData } from "../lib/DataContext";
import { 
  CheckCircle, Shield, Award, Calendar, Heart, Zap, Play, CheckCircle2 
} from "lucide-react";

export const GoalsView: React.FC = () => {
  const { activities } = useData();
  const [challengeStarted, setChallengeStarted] = useState(false);

  // Badge unlock evaluations tied to database activities
  const hasThreeLogs = activities.length >= 3;
  
  const hasZeroE = activities.some(
    (a) => (a.transportMode === "Bicycle" || a.transportMode === "Walk") && a.transportDistance > 0
  );

  const hasRenewableLogs = activities.some((a) => a.usesRenewable);

  const hasNonVegLogs = activities.some((a) => a.mealType === "Non-Veg");
  const isMeatless = activities.length > 0 && !hasNonVegLogs;

  const badges = [
    {
      id: "badge-warrior",
      title: "3 Day Eco-Warrior",
      desc: "Logged carbon parameters on 3 or more separate days.",
      condition: "Requires 3 cumulative logs",
      unlocked: hasThreeLogs,
      icon: Award,
      unlockedColor: "bg-emerald-500 text-white shadow-emerald-250",
      lockedColor: "bg-slate-100 text-slate-400"
    },
    {
      id: "badge-pedal",
      title: "Pedal Power Hero",
      desc: "Logged at least 1 zero-emission bicycle or walking commute.",
      condition: "Requires active Bicycle or Walk log",
      unlocked: hasZeroE,
      icon: Shield,
      unlockedColor: "bg-blue-500 text-white shadow-blue-250",
      lockedColor: "bg-slate-100 text-slate-400"
    },
    {
      id: "badge-greens",
      title: "Meatless Champion",
      desc: "Kept a fully vegetarian or vegan food log with zero non-veg inputs.",
      condition: "No Non-Veg inputs logged this week",
      unlocked: isMeatless,
      icon: Heart,
      unlockedColor: "bg-amber-500 text-white shadow-amber-250",
      lockedColor: "bg-slate-100 text-slate-400"
    },
    {
      id: "badge-energy",
      title: "Energy Saver",
      desc: "Verified 100% renewable electricity supply on home plans.",
      condition: "Uses Renewable provider box checked",
      unlocked: hasRenewableLogs,
      icon: Zap,
      unlockedColor: "bg-teal-500 text-white shadow-teal-250",
      lockedColor: "bg-slate-100 text-slate-400"
    }
  ];

  return (
    <div className="space-y-6" id="goals-view-root">
      {/* Banner */}
      <div className="glass px-6 py-5 rounded-2xl" id="goals-hdr">
        <h2 className="text-xl font-bold text-white font-serif">Your Progress & Milestones</h2>
        <p className="text-xs text-white/50 mt-1 font-sans">Track targets, review badges, and activate community challenges to keep your index high.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="goals-main-grid">
        {/* Active Goal card widget */}
        <div className="glass p-6 rounded-2xl md:col-span-8 space-y-5 shadow-sm" id="active-goal-card">
          <div className="flex justify-between items-start" id="goal-info-hdr">
            <div className="space-y-1" id="goal-titles">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest block font-mono">Active Weekly Goal</span>
              <h3 className="font-bold text-white font-serif text-base">Reduce cumulative footprint by 10%</h3>
            </div>
            <div className="flex items-center space-x-1 text-white/50 text-xs font-semibold px-2.5 py-1 bg-white/5 border border-white/10 rounded-lg">
              <Calendar className="w-3.5 h-3.5" />
              <span>4 Days Left</span>
            </div>
          </div>

          <div className="space-y-2" id="goal-bar-prog">
            <div className="flex justify-between items-center text-xs" id="goal-ratio-row">
              <span className="text-white/60 font-semibold">68% progress toward reduction goal</span>
              <span className="font-mono text-[#C5A059] font-bold">14.6 kg left</span>
            </div>
            <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden" id="goal-bar-outer">
              <div 
                className="h-full bg-[#C5A059] rounded-full transition-all duration-500"
                style={{ width: "68%" }}
                id="goal-bar-inner"
              ></div>
            </div>
          </div>

          <p className="text-xs text-white/50 leading-relaxed font-sans border-t border-white/5 pt-3">
            Your current baseline tracking indicates excellent compliance! Logging 1 additional vegan lunch this week secures this milestone badge.
          </p>
        </div>

        {/* Consistency score widget */}
        <div className="bg-slate-900 text-white p-6 rounded-2xl md:col-span-4 flex flex-col justify-between shadow-sm" id="consistency-score-card">
          <div className="space-y-1" id="consistency-hdr">
            <span className="text-[10px] font-bold tracking-widest text-[#C5A059] uppercase block font-mono">Consistency index</span>
            <h3 className="font-bold text-white text-base">Ecological Rating</h3>
          </div>

          <div className="py-2" id="consistency-num">
            <div className="flex items-baseline space-x-1" id="cscore-digits">
              <span className="text-5xl font-extrabold text-white tracking-tighter">84</span>
              <span className="text-sm font-bold text-[#C5A059]">/ 100</span>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold block mt-1">Up 12% compared to last week's streams</span>
          </div>

          <span className="text-[10px] text-slate-400 font-medium block border-t border-slate-800 pt-3">
            Scores improve with every consecutive checklist log. Keep the streak active!
          </span>
        </div>
      </div>

      {/* Badges and achievements grid */}
      <div className="space-y-4" id="badges-container">
        <h3 className="font-bold text-white font-serif text-base">Earned Milestones & Badges</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="badges-subgrid">
          {badges.map((badge) => {
            const IconComponent = badge.icon;
            return (
              <div 
                key={badge.id} 
                className={`glass rounded-2xl p-5 space-y-3 transition-opacity ${badge.unlocked ? "border-white/10" : "opacity-40 border-white/5"}`}
                id={`badge-card-${badge.id}`}
              >
                <div className="flex justify-between items-start" id={`badge-box-iconstate-${badge.id}`}>
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-sm ${badge.unlocked ? "bg-[#C5A059] text-black" : "bg-white/5 text-white/40"}`} id={`badge-logo-frame-${badge.id}`}>
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${badge.unlocked ? "bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/20" : "bg-white/5 text-white/40 border border-white/5"}`}>
                    {badge.unlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>

                <div className="space-y-1" id={`badge-captions-${badge.id}`}>
                  <h4 className="font-bold text-white font-serif text-sm leading-tight">{badge.title}</h4>
                  <p className="text-[11px] text-white/70 leading-normal font-sans">{badge.desc}</p>
                </div>

                <span className="text-[10px] text-white/40 font-semibold block border-t border-white/5 pt-2 font-mono" id={`badge-rule-${badge.id}`}>
                  {badge.condition}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Start Challenge Action Card with Leaf Vector image */}
      <div className="bg-gradient-to-r from-[#0a0a0a] via-[#15120c] to-[#0a0a0a] border border-white/5 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row gap-6 items-stretch justify-between shadow-sm relative overflow-hidden" id="challenge-action-card">
        {/* Abstract leaf shape backdrop decoration */}
        <div className="absolute right-0 top-0 w-48 h-48 bg-[#C5A059]/5 rounded-full blur-xl pointer-events-none"></div>
        
        <div className="space-y-4 max-w-xl flex flex-col justify-between" id="challenge-texts">
          <div className="space-y-1.5" id="challenge-titles">
            <span className="text-[10px] bg-[#C5A059]/10 text-[#C5A059] border border-[#C5A059]/20 px-3 py-1 rounded-full font-bold uppercase tracking-widest block w-fit font-mono">Continuous challenge</span>
            <h3 className="text-xl font-bold text-white font-serif tracking-tight">Ready for a new eco challenge?</h3>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed font-sans">
              Commit to completely avoiding single-use plastics for 7 consecutive days. Logging consistent plastics offset checklists during your daily logs unlocks the rare <b>"Plastic Free Alliance"</b> gold badge.
            </p>
          </div>

          <div id="challenge-btn-box">
            <button
              type="button"
              onClick={() => setChallengeStarted(true)}
              disabled={challengeStarted}
              className={`text-xs px-5 py-3 font-bold rounded-xl flex items-center space-x-2 shadow-sm transition-all text-white cursor-pointer ${challengeStarted ? "bg-white/10 text-white/50 border border-white/5 cursor-default" : "bg-[#C5A059] text-black hover:bg-[#C5A059]/90 active:scale-[0.98]"}`}
              id="challenge-trigger-btn"
            >
              {challengeStarted ? (
                <>
                  <CheckCircle className="w-4 h-4 text-[#C5A059]" />
                  <span>"Plastic Free" Challenge Active (7 Days)</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-black text-black" />
                  <span>Start Plastics Challenge</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Hotlinked graphic of leaf ornament representing challenge vector */}
        <div className="md:w-64 h-40 rounded-2xl overflow-hidden relative border border-white/5 flex-shrink-0 bg-black flex items-center justify-center" id="challenge-vector-graphic">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrDuk_AHz4G83lyKE6nn4p0qFkwxsOSNjVADBPecpPRcrAlYN_8oAd0FM1p3udqeKRwxezC9nnoDqg7xGnkfEmMY5HjvII2OPhck_bxc7pEBuzax2pZQIIXSczHU6UwoxuIOr-lsraOrzrGbl8-rASZns__YbLMqIKdQ2ua54yLfCckukERAbaeCJC_5pNOB8h9yjnjl1wWlS16Xvtpx_mUBMqNlJS6yRUmcu86hnTmQZPRjNFZ1M1PPMD1y33slxcVC1jtzy4jb4"
            alt="Leaf outline sustainability vector"
            className="absolute inset-0 w-full h-full object-cover opacity-35 transition-transform duration-700 hover:scale-105"
            referrerPolicy="no-referrer"
            id="leaf-outline-vector-img"
          />
        </div>
      </div>
    </div>
  );
};

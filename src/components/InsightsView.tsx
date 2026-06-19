import React, { useState } from "react";
import { useData } from "../lib/DataContext";
import { 
  CheckCircle2, Flame, Bike, Zap, Apple, Trash, Layers, Sparkles 
} from "lucide-react";

export const InsightsView: React.FC = () => {
  const { activities, addLog } = useData();
  const [filter, setFilter] = useState("All");
  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [actionDone, setActionDone] = useState<string | null>(null);

  // Dynamic calculations for summary cards
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const currentWeekActs = activities.filter(a => a.timestamp >= oneWeekAgo);
  const totalWeight = currentWeekActs.reduce((s, a) => s + a.co2e, 0);

  // Dynamic Eco Score formulation: 100 max, subtracts 0.25 points per kg of CO2e recorded in the week
  const calculatedEcoScore = Math.max(25, Math.min(100, Math.round(100 - (totalWeight * 0.25))));

  // Automatically find top sector
  let transportCount = 0;
  let electricCount = 0;
  let dietCount = 0;
  activities.forEach(a => {
    if (a.transportDistance > 0 && a.transportMode !== "Walk" && a.transportMode !== "Bicycle") transportCount++;
    if (a.electricityUnits > 0 && !a.usesRenewable) electricCount++;
    if (a.mealType === "Non-Veg") dietCount++;
  });

  let topSector = "Diet & meals";
  if (transportCount >= electricCount && transportCount >= dietCount) topSector = "Transportation";
  else if (electricCount >= transportCount && electricCount >= dietCount) topSector = "Electricity";

  // Eco tip list data structure
  const tips = [
    {
      id: "tip-cycle",
      title: "Cycle to the City Hub",
      category: "Transport",
      tier: "High Savings",
      reward: "Earn Pedal Power Badge",
      body: "Cycling or walking just 10km per week instead of driving an internal combustion vehicle offsets up to 12kg of direct carbon dioxide emissions.",
      actionText: "Track Action: Bicycle 10km",
      icon: Bike,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
      actionHandler: async () => {
        await addLog({
          transportMode: "Bicycle",
          transportDistance: 10,
          electricityUnits: 0,
          usesRenewable: true,
          mealType: "Vegan",
          recycled: true,
          composted: false,
          avoidedPlastic: true,
          notes: "Interactive bicycle tip tracked from Recommendations page!"
        });
      }
    },
    {
      id: "tip-monday",
      title: "Commit to Dry Oats or Meatless Meals",
      category: "Food",
      tier: "Medium Impact",
      reward: "Save 4.5kg CO2e",
      body: "Replacing non-vegetarian dinner loops with purely vegan or vegetarian soups saves up to 4.5kg CO2e per day. Join our Meatless challenge to progress.",
      actionText: "Track Action: Vegan Nutrition Log",
      icon: Apple,
      color: "text-amber-600 bg-amber-50 border-amber-100",
      actionHandler: async () => {
        await addLog({
          transportMode: "Walk",
          transportDistance: 1,
          electricityUnits: 0,
          usesRenewable: true,
          mealType: "Vegan",
          recycled: false,
          composted: true,
          avoidedPlastic: true,
          notes: "Interactive Vegan meal tracked from Recommendations page!"
        });
      }
    },
    {
      id: "tip-plug",
      title: "Vanish Standby Power Consumption",
      category: "Electricity",
      tier: "Direct Savings",
      reward: "Reduces home load",
      body: "Home electronics plugged into outlets continuously draw up to 5W each even when inactive. Power down socket bars before leaving.",
      actionText: "Standby Challenge Activated",
      icon: Zap,
      color: "text-blue-600 bg-blue-50 border-blue-100",
      hasImage: true,
      imageSource: "https://lh3.googleusercontent.com/aida-public/AB6AXuOnVX-CZ7nJF1mry_BjUPxhq4rX8pJgR71US6d13NwUesLL28iuQSBRiJOeFnSJZ1UdmLqA1WjKTvgt3b1QkTSZDnVfcvrzM2mfskq9xbxL6mpkUJq1TWjFnkMPdp1SLbq5wrHF2Ia5kS34lVRl4Voybf2rSUtqoauc46L8jXwLFCi3Nx_nki2dEMnmY70bfgjf7GsNeveilh-_lwos7ChnjcI7pIlCrM9pVm1adLOJX90ypb4iv2pRuujRmxMGg_8luaOw5TV0QM",
      actionHandler: async () => {} // pure banner triggers
    }
  ];

  const handleActionClick = async (tipId: string, actionFn: () => Promise<void>) => {
    setLoadingAction(tipId);
    try {
      await actionFn();
      setActionDone(tipId);
      setTimeout(() => setActionDone(null), 3000);
    } catch(err) {
      console.error(err);
    } finally {
      setLoadingAction(null);
    }
  };

  const filteredTips = filter === "All" ? tips : tips.filter(t => t.category === filter);

  return (
    <div className="space-y-6" id="insights-view-root">
      {/* View Header with category browse chips */}
      <div className="glass px-6 py-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="insights-hdr">
        <div>
          <h2 className="text-xl font-bold text-white font-serif">Personalized Insights</h2>
          <p className="text-xs text-white/50 mt-1 font-sans">AI-informed analysis of your cumulative lifestyle emissions and offset recommendations.</p>
        </div>

        {/* Category Search / Filter filter-chips */}
        <div className="flex items-center space-x-1.5 overflow-x-auto max-w-full py-1 text-xs" id="chips-scr">
          {["All", "Transport", "Electricity", "Food"].map((tag) => (
            <button
              key={tag}
              onClick={() => setFilter(tag)}
              className={`px-3 py-1.5 rounded-xl font-bold uppercase tracking-wider text-[10px] transition-all cursor-pointer ${filter === tag ? "bg-[#C5A059] text-black" : "bg-white/5 border border-white/10 text-white/50 hover:bg-white/10 hover:text-white"}`}
              id={`filter-chip-${tag}`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Top statistics overview row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6" id="insights-kpi-row">
        {/* Card 1: Weekly reduction estimation */}
        <div className="glass p-5 rounded-2xl flex items-center space-x-4" id="stats-weekly-red">
          <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 text-[#C5A059] flex items-center justify-center font-bold">
            <Flame className="w-5 h-5 fill-[#C5A059]" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-white/40 tracking-wider uppercase block">Weekly Reduction</span>
            <div className="flex items-baseline space-x-1 font-serif">
              <span className="text-2xl font-extrabold text-white">-12.4</span>
              <span className="text-xs font-bold text-white/40 font-sans">kg CO2</span>
            </div>
          </div>
        </div>

        {/* Card 2: Highest emission category block */}
        <div className="glass p-5 rounded-2xl flex items-center space-x-4" id="stats-sector">
          <div className="w-10 h-10 rounded-xl bg-white/5 text-white/80 flex items-center justify-center font-bold">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-white/40 tracking-wider uppercase block">Top Sector Risk</span>
            <span className="text-sm font-bold text-white font-serif block truncate max-w-40 mt-0.5">{topSector}</span>
          </div>
        </div>

        {/* Card 3: Dynamic Eco-Score */}
        <div className="glass p-5 rounded-2xl flex items-center space-x-4" id="stats-eco-score">
          <div className="w-10 h-10 rounded-xl bg-[#C5A059]/10 text-[#C5A059] flex items-center justify-center font-bold font-serif">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-bold text-white/40 tracking-wider uppercase block">Eco-Score</span>
            <div className="flex items-baseline space-x-1 font-serif">
              <span className="text-2xl font-bold text-[#C5A059]">{calculatedEcoScore}</span>
              <span className="text-xs font-bold text-white/40 font-sans">/ 100</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations Stack */}
      <div className="space-y-4" id="tips-container">
        {filteredTips.map((tip) => {
          const Icon = tip.icon;
          const isActDone = actionDone === tip.id;
          return (
            <div 
              key={tip.id} 
              className="glass rounded-3xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row gap-5 items-stretch justify-between"
              id={`tip-card-outer-${tip.id}`}
            >
              {/* Text content details */}
              <div className="space-y-3 flex-grow flex flex-col justify-between max-w-xl" id={`tip-text-zone-${tip.id}`}>
                <div className="space-y-1.5" id={`tip-titles-${tip.id}`}>
                  <div className="flex items-center space-x-2 text-[10px] font-bold uppercase tracking-wider" id={`tip-labels-${tip.id}`}>
                    <span className="px-2.5 py-0.5 bg-white/5 border border-white/10 rounded-full text-white/80">{tip.category}</span>
                    <span className="text-white/40">{tip.tier}</span>
                    <span className="text-[#C5A059] font-bold">{tip.reward}</span>
                  </div>
                  <h3 className="font-bold font-serif text-base text-white">{tip.title}</h3>
                  <p className="text-xs text-white/70 leading-relaxed font-sans">{tip.body}</p>
                </div>

                {/* Submitting Actions interactive handlers */}
                {tip.id !== "tip-plug" ? (
                  <div id={`tip-btn-box-${tip.id}`}>
                    <button
                      type="button"
                      disabled={loadingAction === tip.id || isActDone}
                      onClick={() => handleActionClick(tip.id, tip.actionHandler)}
                      className={`text-[10px] uppercase tracking-wider px-4 py-2 font-bold border rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer ${isActDone ? "bg-white/10 text-white/40 border-white/5 cursor-default" : "bg-[#C5A059] text-black hover:bg-[#C5A059]/90 border-transparent active:scale-[0.98]"}`}
                    >
                      {isActDone ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
                          <span>Action Logged! Score Recalculated</span>
                        </>
                      ) : (
                        <span>{loadingAction === tip.id ? "Syncing data..." : tip.actionText}</span>
                      )}
                    </button>
                  </div>
                ) : (
                  <span className="text-[10px] font-bold text-[#C5A059] uppercase tracking-widest block font-mono">Active Habit challenge available in Goals Tab</span>
                )}
              </div>

              {/* Optional Hotlinked Graphics illustration */}
              {tip.hasImage && tip.imageSource && (
                <div className="md:w-48 h-32 rounded-2xl overflow-hidden relative border border-white/5 flex-shrink-0" id={`tip-graphic-${tip.id}`}>
                  <img 
                    src={tip.imageSource} 
                    alt="Standby Vampires Outlet illustration"
                    className="absolute inset-0 w-full h-full object-cover opacity-85"
                    referrerPolicy="no-referrer"
                    id={`vampire-standby-illus`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Shrinking footprint ambient forest banner */}
      <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl overflow-hidden relative min-h-60 flex items-center justify-start group" id="shrinking-forest-banner">
        <img 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuDhExmnUeE1jmL-ZaGM00iol9ob6De83fPCptjmHWkLh8kifPDIdgW1V7Y2Pe55Y_2kOkVnSR5Qr05ArAYC59x4LvNCKqwMQtYuDIWnwK_LI2RASNOC7LEWcrSH5JzqxdAdgcqU6Ne8JBY_rGc6crGqpWqoMw9BNr57NB-f0B5biJRaKz6YnxdCU-HlQNwD81jHJaT-muSzR21LmXjdsonCM7Ia_yXs90_cItVs9RfkR_UcQS4KLlgF7YxqI_t4jrlSgH9g0oE35qo"
          alt="Lush misty green organic forest"
          className="absolute inset-0 w-full h-full object-cover opacity-20 transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
          id="forest-mist-bg"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
        <div className="relative p-6 md:p-8 max-w-lg space-y-3 text-white" id="forest-text-zone">
          <span className="text-[9px] bg-[#C5A059]/10 text-[#C5A059] px-2 py-0.5 border border-[#C5A059]/20 rounded-full font-bold uppercase tracking-widest block w-fit font-mono">Continuous optimization</span>
          <h3 className="text-xl md:text-2xl font-bold font-serif tracking-tight">Your Footprint is Shrinking</h3>
          <p className="text-white/60 text-xs md:text-sm leading-relaxed">
            By keeping your daily stats logged under the weekly limits, you prevent deforestation and encourage urban sustainability initiatives globally.
          </p>
          <div className="flex items-center space-x-1 text-[#C5A059] font-bold text-xs py-1 cursor-pointer" id="alliance-cite">
            <span>Learn about our global verification index →</span>
          </div>
        </div>
      </div>
    </div>
  );
};

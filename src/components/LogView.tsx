import React, { useState } from "react";
import { useData } from "../lib/DataContext";
import { calculateCO2e } from "../types";
import { 
  PlusCircle, Trash2, CheckCircle2, ChevronRight, Scale, Info, Sparkles 
} from "lucide-react";

export const LogView: React.FC = () => {
  const { addLog } = useData();
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // Form states initialized standard and clean
  const [transportMode, setTransportMode] = useState("Electric Car");
  const [transportDistance, setTransportDistance] = useState<number>(10);
  const [electricityUnits, setElectricityUnits] = useState<number>(5);
  const [usesRenewable, setUsesRenewable] = useState(false);
  const [mealType, setMealType] = useState("Vegan");
  const [recycled, setRecycled] = useState(false);
  const [composted, setComposted] = useState(false);
  const [avoidedPlastic, setAvoidedPlastic] = useState(false);
  const [notes, setNotes] = useState("");

  // Live estimate calculation
  const currentEstimate = calculateCO2e({
    transportMode,
    transportDistance,
    electricityUnits,
    usesRenewable,
    mealType,
    recycled,
    composted,
    avoidedPlastic
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addLog({
        transportMode,
        transportDistance,
        electricityUnits,
        usesRenewable,
        mealType,
        recycled,
        composted,
        avoidedPlastic,
        notes: notes || "Daily activity log entries"
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
      
      // Reset variables to defaults
      setTransportDistance(10);
      setElectricityUnits(5);
      setUsesRenewable(false);
      setRecycled(false);
      setComposted(false);
      setAvoidedPlastic(false);
      setNotes("");
    } catch (err) {
      console.error("Failed adding carbon activity logs:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6" id="log-view-root">
      {/* Banner */}
      <div className="glass px-6 py-5 rounded-2xl" id="log-header-banner">
        <h2 className="text-xl font-bold text-white font-serif">Record Daily Activities</h2>
        <p className="text-xs text-white/50 mt-1 max-w-xl font-sans">
          Record your daily transportation, diet, home outputs, and recycling habits. Every entry contributes to accuracy profiles, goals, and badges.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="log-main-grid">
        {/* Left Form Panel */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 glass p-6 sm:p-8 rounded-3xl space-y-6" id="log-inputs-form">
          {success && (
            <div className="p-4 bg-[#C5A059]/10 border border-[#C5A059]/20 rounded-xl flex items-center space-x-2.5 text-xs text-[#C5A059] font-bold animate-pulse" id="submit-success-banner">
              <CheckCircle2 className="w-5 h-5 text-[#C5A059] flex-shrink-0" />
              <span>Activity successfully synced with Cloud Firestore! Your trend and insights have updated.</span>
            </div>
          )}

          {/* Transportation Group */}
          <div className="space-y-4" id="form-group-transport">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/50 flex items-center space-x-2">
              <span className="w-1.5 h-3 bg-[#C5A059] rounded block"></span>
              <span>1. Transportation habits</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="transport-inputs-subgrid">
              <div className="space-y-1.5" id="transport-mode-box">
                <label className="text-xs font-semibold text-white/70 block">Commute Mode</label>
                <select
                  value={transportMode}
                  onChange={(e) => setTransportMode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-white/10 outline-none text-xs bg-black/40 focus:border-[#C5A059] focus:bg-black/60 text-white font-semibold transition-all"
                  id="log-transport-select"
                >
                  <option value="Electric Car">Electric Car (EV)</option>
                  <option value="Bicycle">Bicycle (Pedal)</option>
                  <option value="Walk">Walk / Run</option>
                  <option value="Public Bus">Public Bus</option>
                  <option value="Train">Public Train</option>
                  <option value="Internal Combustion Vehicle">Gas/Diesel Car (ICV)</option>
                </select>
              </div>

              <div className="space-y-1.5" id="distance-box">
                <div className="flex justify-between items-center" id="dist-lbl-box">
                  <label className="text-xs font-semibold text-white/70 block">Distance (km)</label>
                  <span className="text-xs font-bold text-[#C5A059] bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg">{transportDistance} km</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  step="1"
                  value={transportDistance}
                  onChange={(e) => setTransportDistance(parseInt(e.target.value))}
                  className="w-full accent-[#C5A059] cursor-ew-resize py-2"
                  id="log-distance-slider"
                />
              </div>
            </div>
          </div>

          <hr className="border-white/5" />

          {/* Home Electricity Group */}
          <div className="space-y-4" id="form-group-energy">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/50 flex items-center space-x-2">
              <span className="w-1.5 h-3 bg-white/40 rounded block"></span>
              <span>2. Home Electricity consumed</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="energy-inputs-subgrid">
              <div className="space-y-1.5" id="electricity-box">
                <div className="flex justify-between items-center" id="elec-lbl-box">
                  <label className="text-xs font-semibold text-white/70 block">Units Consumed (kWh)</label>
                  <span className="text-xs font-bold text-[#C5A059] bg-white/5 border border-white/10 px-2 py-0.5 rounded-lg">{electricityUnits} kWh</span>
                </div>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={electricityUnits}
                  onChange={(e) => setElectricityUnits(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-white/10 outline-none text-xs bg-black/40 focus:border-[#C5A059] text-white font-semibold"
                  id="log-electricity-input"
                />
              </div>

              <div className="flex items-center" id="renewable-check-box">
                <label className="flex items-center space-x-2.5 p-3.5 bg-black/40 border border-white/10 rounded-xl cursor-pointer text-xs font-semibold text-white/70 select-none w-full" id="renewable-label-container">
                  <input
                    type="checkbox"
                    checked={usesRenewable}
                    onChange={(e) => setUsesRenewable(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-[#C5A059] bg-black accent-[#C5A059]"
                    id="log-uses-renewable-checkbox"
                  />
                  <span>Provider uses 100% renewable plans</span>
                </label>
              </div>
            </div>
          </div>

          <hr className="border-white/5" />

          {/* Meals & Diet Group */}
          <div className="space-y-4" id="form-group-diet">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/50 flex items-center space-x-2">
              <span className="w-1.5 h-3 bg-[#404040] rounded block"></span>
              <span>3. Meals & Daily Nutrition diet</span>
            </h3>

            <div className="grid grid-cols-3 gap-3" id="diet-choice-cols">
              {[
                { name: "Vegan", desc: "No animal factors", factor: "1.5 kg" },
                { name: "Vegetarian", desc: "Dairy & vegetable mix", factor: "2.5 kg" },
                { name: "Non-Veg", desc: "Includes meat plans", factor: "6.0 kg" }
              ].map((item) => (
                <label 
                  key={item.name}
                  onClick={() => setMealType(item.name)}
                  className={`border-2 p-3.5 rounded-2xl flex flex-col justify-between h-24 cursor-pointer text-left transition-all ${mealType === item.name ? "border-[#C5A059] bg-[#C5A059]/5" : "border-white/5 bg-black/40 hover:bg-white/5 hover:border-white/10"}`}
                  id={`diet-card-${item.name}`}
                >
                  <div className="flex justify-between items-center" id={`diet-card-inner-box-${item.name}`}>
                    <span className="text-xs font-bold text-white">{item.name}</span>
                    <input
                      type="radio"
                      name="meal-type-group"
                      checked={mealType === item.name}
                      onChange={() => setMealType(item.name)}
                      className="accent-[#C5A059] w-3.5 h-3.5"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] text-white/40 font-semibold block">{item.desc}</span>
                    <span className="text-[10px] text-[#C5A059] font-bold mt-1 block">{item.factor} baseline</span>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <hr className="border-white/5" />

          {/* Waste Management Group */}
          <div className="space-y-4" id="form-group-waste">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white/50 flex items-center space-x-2">
              <span className="w-1.5 h-3 bg-white/25 rounded block"></span>
              <span>4. Recycling & Waste parameters</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3" id="waste-boxes">
              <label className="flex items-center space-x-2.5 p-3 border border-white/5 bg-black/40 rounded-xl text-xs font-semibold text-white/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recycled}
                  onChange={(e) => setRecycled(e.target.checked)}
                  className="accent-[#C5A059] w-4 h-4"
                />
                <span>Recycled plastics today</span>
              </label>

              <label className="flex items-center space-x-2.5 p-3 border border-white/5 bg-black/40 rounded-xl text-xs font-semibold text-white/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={composted}
                  onChange={(e) => setComposted(e.target.checked)}
                  className="accent-[#C5A059] w-4 h-4"
                />
                <span>Composted waste scraps</span>
              </label>

              <label className="flex items-center space-x-2.5 p-3 border border-white/5 bg-black/40 rounded-xl text-xs font-semibold text-white/70 cursor-pointer">
                <input
                  type="checkbox"
                  checked={avoidedPlastic}
                  onChange={(e) => setAvoidedPlastic(e.target.checked)}
                  className="accent-[#C5A059] w-4 h-4"
                />
                <span>Avoided single-use items</span>
              </label>
            </div>

            <div className="space-y-1.5" id="notes-input-box">
              <label className="text-xs font-semibold text-white/70 block">Reflections or Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Details of your low emission milestones or items consumed..."
                rows={2}
                className="w-full px-3 py-2.5 outline-none border border-white/10 focus:border-[#C5A059] rounded-xl text-xs bg-black/40 text-white"
                id="log-notes-textarea"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-[#C5A059] font-bold text-xs uppercase tracking-widest text-black hover:bg-[#C5A059]/90 font-bold text-xs rounded-xl transition-all shadow-md flex items-center justify-center space-x-2 cursor-pointer"
            id="log-form-submit-btn"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{loading ? "Syncing database..." : "Log Activity Entry"}</span>
          </button>
        </form>

        {/* Right Estimation Widget Column */}
        <div className="lg:col-span-4 space-y-6" id="log-sidebar-column">
          {/* Real-time Calculation Card */}
          <div className="bg-[#0A0A0A] border border-white/5 text-white p-6 rounded-3xl space-y-6 shadow-xl relative overflow-hidden" id="estimate-card">
            <div className="space-y-1" id="estimate-header-box">
              <span className="text-[10px] font-bold text-[#C5A059] tracking-widest uppercase block font-mono">Live carbon computation</span>
              <h3 className="font-bold text-white text-lg font-serif">Today's Entry Estimate</h3>
            </div>

            <div className="py-6 border-y border-white/5 flex flex-col items-center justify-center space-y-2" id="estimate-output-box">
              <div className="flex items-baseline space-x-1" id="estimate-nums">
                <span className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white to-[#C5A059] tracking-tighter font-serif">{currentEstimate}</span>
                <span className="text-sm font-bold text-white/40">kg CO2e</span>
              </div>
              <p className="text-[10px] text-white/40 font-medium text-center">Based on currently selected metrics in selectors.</p>
            </div>

            {/* Calculations breakdown list */}
            <div className="space-y-3" id="estimate-drilldown">
              <div className="flex justify-between text-xs" id="dr-ttext">
                <span className="text-white/40 flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-[#C5A059] rounded-full block"></span>
                  <span>Transport</span>
                </span>
                <span className="font-semibold text-white">
                  {Math.round((transportDistance * (transportMode === "Internal Combustion Vehicle" ? 0.22 : transportMode === "Electric Car" ? (usesRenewable ? 0.01 : 0.05) : transportMode === "Public Bus" ? 0.08 : transportMode === "Train" ? 0.04 : 0)) * 10) / 10} kg
                </span>
              </div>

              <div className="flex justify-between text-xs" id="dr-etext">
                <span className="text-white/40 flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-white/40 rounded-full block"></span>
                  <span>Electricity</span>
                </span>
                <span className="font-semibold text-white">
                  {Math.round((electricityUnits * (usesRenewable ? 0.02 : 0.4)) * 10) / 10} kg
                </span>
              </div>

              <div className="flex justify-between text-xs" id="dr-dtext">
                <span className="text-white/40 flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-[#404040] rounded-full block"></span>
                  <span>Meals Fact</span>
                </span>
                <span className="font-semibold text-white">
                  {mealType === "Vegan" ? 1.5 : mealType === "Vegetarian" ? 2.5 : 6.0} kg
                </span>
              </div>

              <div className="flex justify-between text-xs" id="dr-offtext">
                <span className="text-white/40 flex items-center space-x-1.5">
                  <span className="w-1.5 h-1.5 bg-white/20 rounded-full block"></span>
                  <span>Waste Offset</span>
                </span>
                <span className="font-bold text-[#C5A059]">
                  -{(recycled ? 0.5 : 0) + (composted ? 0.4 : 0) + (avoidedPlastic ? 0.3 : 0)} kg
                </span>
              </div>
            </div>
          </div>

          {/* Inspirational quotes panel with photo */}
          <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl overflow-hidden relative min-h-64 flex flex-col justify-end p-5 shadow-sm" id="inspire-card">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCYtf7Ci4YLwUSg5RmGLUaGOlg1vK0GdkCZzdpLiuIqWJHC1CeuNcyt-rrMtiLE181C9_pbae4HomYK_aWBmSa1ad4by6HGVR9y_-jlEDvZre08dqiW5uGLZnuVvM13JCdnVh4KkyvOzt55uaM5ZqxTqHOD1u7K63kuHjghwp-sfeLxgES-qvPyFNa43L1noU9XrEda25IaKf9nSC5YHpXODBmuv0EgoYhOkzDq8g5lb4lalnv5fxTD6SpOkFF3W_SEQSfzBztZ9A4"
              alt="Sustainable future clean landscape"
              className="absolute inset-0 w-full h-full object-cover opacity-20"
              referrerPolicy="no-referrer"
              id="inspire-landscape-image"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent"></div>
            
            <div className="relative text-white space-y-2 mt-12" id="inspire-content">
              <span className="text-[9px] font-bold tracking-widest text-[#C5A059] uppercase block font-mono">Daily Catalyst</span>
              <p className="text-sm font-serif font-bold leading-relaxed-snug italic text-white/90">
                "Small checks, constant updates. Change occurs not from one huge heroic act, but from millions of micro decisions."
              </p>
              <div className="flex items-center space-x-2 text-[10px] text-white/50 pointer-events-none mt-2" id="quote-signature">
                <span className="w-4 h-0.5 bg-[#C5A059]"></span>
                <span>Eco Conservation Board</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from "react";
import { useData } from "../lib/DataContext";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { 
  TrendingDown, TrendingUp, Compass, Calendar, Zap, Leaf, ShieldAlert, CheckCircle2 
} from "lucide-react";

const COLORS = ["#C5A059", "#E5E5E5", "#404040"];

export const HomeView: React.FC = () => {
  const { activities, preferences } = useData();
  const [joinedProject, setJoinedProject] = useState(false);

  // Calculate current week totals (last 7 days)
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weeklyActivities = activities.filter(act => act.timestamp >= oneWeekAgo);
  const totalFootprint = Math.round(weeklyActivities.reduce((sum, act) => sum + act.co2e, 0) * 10) / 10;

  // Let's implement static metrics comparable to mock-ups
  const weeklyTarget = 220; // 220 kg goal
  const progressPercent = Math.min(100, Math.round((totalFootprint / weeklyTarget) * 100));

  // Trend Chart details: Aggregate acts of past 7 days Mon - Sun index
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  
  const trendData = [...Array(7)].map((_, index) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - index));
    const dayName = daysOfWeek[d.getDay()];
    const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const endOfDay = startOfDay + 24 * 60 * 60 * 1000;
    
    const dayLogs = activities.filter(act => act.timestamp >= startOfDay && act.timestamp < endOfDay);
    const co2Sum = dayLogs.reduce((acc, act) => acc + act.co2e, 0);
    
    return {
      day: dayName,
      "Emissions (kg CO2e)": parseFloat(co2Sum.toFixed(1))
    };
  });

  // Calculate distinct sector weights
  let transportEmissions = 0;
  let electricEmissions = 0;
  let mealEmissions = 0;

  activities.forEach(act => {
    // Exact calculations using factored coefficients on standard rules
    if (act.transportMode === "Internal Combustion Vehicle") transportEmissions += act.transportDistance * 0.22;
    else if (act.transportMode === "Electric Car") transportEmissions += act.transportDistance * (act.usesRenewable ? 0.01 : 0.05);
    else if (act.transportMode === "Public Bus") transportEmissions += act.transportDistance * 0.08;
    else if (act.transportMode === "Train") transportEmissions += act.transportDistance * 0.04;

    if (!act.usesRenewable) {
      electricEmissions += act.electricityUnits * 0.4;
    } else {
      electricEmissions += act.electricityUnits * 0.02;
    }

    if (act.mealType === "Non-Veg") mealEmissions += 6.0;
    else if (act.mealType === "Vegetarian") mealEmissions += 2.5;
    else if (act.mealType === "Vegan") mealEmissions += 1.5;
  });

  const sumTotal = transportEmissions + electricEmissions + mealEmissions || 1;
  const categoryPlot = [
    { name: "Transport", value: parseFloat(transportEmissions.toFixed(1)) },
    { name: "Electricity", value: parseFloat(electricEmissions.toFixed(1)) },
    { name: "Diet & Food", value: parseFloat(mealEmissions.toFixed(1)) }
  ];

  const transportPercent = Math.round((transportEmissions / sumTotal) * 100);
  const electricityPercent = Math.round((electricEmissions / sumTotal) * 100);
  const dietPercent = Math.round((mealEmissions / sumTotal) * 100);

  // Dynamic Insight generation
  let customInsight = "Welcome to CarbonTrack! Start micro-logging to generate personalized tips.";
  if (transportEmissions > electricEmissions && transportEmissions > mealEmissions) {
    customInsight = "Your transport actions represent your highest emission category this week. Switching to light rail or public bus transits will optimize your eco-balance.";
  } else if (electricEmissions > transportEmissions && electricEmissions > mealEmissions) {
    customInsight = "Electricity consuming processes are high. Standby power blocks account for up to 10% of home bills. Enable our Action challenge under Goals page.";
  } else if (mealEmissions > 0) {
    customInsight = "Diet emissions represent a key sector. Logging meatless plant-focused meals this week could lower total footprint output by over 10kg.";
  }

  return (
    <div className="space-y-6" id="home-view-root">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#0A0A0A] via-[#1C170E] to-[#0A0A0A] rounded-3xl p-6 text-white border border-white/5 shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="home-welcome-hero">
        <div className="space-y-1.5" id="welcome-text-group">
          <h2 className="text-2xl font-bold font-serif tracking-tight" id="welcome-title">
            Welcome back, {preferences?.displayName || "Elena Richardson"}!
          </h2>
          <p className="text-sm text-white/70 leading-relaxed font-sans" id="welcome-subtitle">
            Your footprint is {totalFootprint < 150 ? "12% lower than last week. Great progress indeed!" : "currently tracking on active parameters. Record daily activities below."}
          </p>
        </div>
        <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-semibold text-[#C5A059] flex items-center space-x-2" id="geo-location-tag">
          <Compass className="w-4 h-4 text-[#C5A059]" />
          <span>Syncing Region: {preferences?.region || "United Kingdom"}</span>
        </div>
      </div>

      {/* Core KPI Panel: Budget & Statistics card rows */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="home-kpi-grid">
        {/* Left Card: Footprint Metric and Budget usage indicator */}
        <div className="glass p-6 rounded-2xl md:col-span-4 flex flex-col justify-between space-y-4" id="footprint-kpi-card">
          <div className="space-y-1" id="footprint-header-box">
            <span className="text-xs font-bold text-white/50 uppercase tracking-widest block">Total Footprint</span>
            <div className="flex items-baseline space-x-1.5" id="footprint-metric-box">
              <span className="text-4xl font-extrabold text-white font-serif tracking-tight">{totalFootprint}</span>
              <span className="text-sm font-bold text-white/40">kg CO2e</span>
            </div>
          </div>

          <div className="space-y-2" id="footprint-bar-box">
            <div className="flex justify-between items-center text-xs" id="footprint-ratio-details">
              <span className="text-white/60 font-semibold">{progressPercent}% of weekly budget utilized</span>
              <span className="font-mono text-white/40 font-medium">{weeklyTarget} kg limit</span>
            </div>
            <div className="w-full bg-white/5 h-2.5 rounded-full overflow-hidden" id="footprint-bar-outer">
              <div 
                className="h-full bg-[#C5A059] rounded-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
                id="footprint-bar-inner"
              ></div>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs" id="footprint-trend-indicator">
            {totalFootprint < 150 ? (
              <div className="inline-flex items-center space-x-1 text-[#C5A059] font-bold bg-[#C5A059]/10 px-2.5 py-1 rounded-lg border border-[#C5A059]/20">
                <TrendingDown className="w-3.5 h-3.5" />
                <span>Good Footprint Range</span>
              </div>
            ) : (
              <div className="inline-flex items-center space-x-1 text-amber-500 font-bold bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Elevated Emission Stream</span>
              </div>
            )}
            <span className="text-white/40 font-semibold">vs. baseline settings</span>
          </div>
        </div>

        {/* Right Card: Dynamic AI Insights block */}
        <div className="bg-[#0A0A0A] border border-white/5 text-white p-6 rounded-2xl md:col-span-8 flex flex-col justify-between space-y-4 shadow-sm relative overflow-hidden" id="insight-ai-card">
          <div className="absolute right-0 top-0 w-32 h-32 bg-[#C5A059]/5 rounded-full blur-2xl pointer-events-none"></div>
          <div className="flex items-center space-x-2" id="insight-head">
            <div className="w-8 h-8 rounded-lg bg-[#C5A059]/10 flex items-center justify-center text-[#C5A059]">
              <Zap className="w-4 h-4 fill-[#C5A059]" />
            </div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#C5A059]">Carbon Insight</span>
          </div>

          <p className="text-white/90 text-sm md:text-base leading-relaxed font-serif italic" id="insight-tip-body">
            "{customInsight}"
          </p>

          <div className="flex items-center justify-between text-xs text-white/40 border-t border-white/5 pt-3" id="insight-footer">
            <span className="flex items-center space-x-1.5 font-mono">
              <span className="inline-block w-2 h-2 rounded-full bg-[#C5A059] animate-pulse"></span>
              <span>Updated Real-Time</span>
            </span>
            <span className="text-[#C5A059] hover:underline cursor-pointer font-bold">Explore Recommendations →</span>
          </div>
        </div>
      </div>

      {/* Main Charts Block - Weekly trend + Category breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="home-charts-block">
        {/* Trend Area Chart (Line format via Recharts) */}
        <div className="glass p-6 rounded-2xl flex flex-col justify-between lg:col-span-8" id="trend-chart-box">
          <div className="flex justify-between items-center mb-4" id="trend-chart-header">
            <div>
              <h3 className="font-bold text-white font-serif text-base">Weekly Footprint Trend</h3>
              <p className="text-xs text-white/50 font-sans">Visual emission logs calculated on dynamic daily aggregations.</p>
            </div>
            <div className="flex items-center space-x-1.5 px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-xs font-semibold text-white/60">
              <Calendar className="w-3.5 h-3.5" />
              <span>Past 7 Days</span>
            </div>
          </div>

          <div className="h-64 w-full" id="trend-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.05)" />
                <XAxis dataKey="day" stroke="rgba(255, 255, 255, 0.4)" fontSize={11} tickLine={false} />
                <YAxis stroke="rgba(255, 255, 255, 0.4)" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0A0A0A", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)" }}
                  labelStyle={{ color: "rgba(255, 255, 255, 0.6)", fontWeight: "bold", fontSize: "11px" }}
                  itemStyle={{ color: "#ffffff", fontSize: "12px" }}
                />
                <Line 
                  type="monotone" 
                  dataKey="Emissions (kg CO2e)" 
                  stroke="#C5A059" 
                  strokeWidth={3} 
                  dot={{ r: 4, strokeWidth: 2, fill: "#0A0A0A", stroke: "#C5A059" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Breakdown list & Mini PieChart */}
        <div className="glass p-6 rounded-2xl flex flex-col justify-between lg:col-span-4" id="category-chart-box">
          <div className="mb-2" id="category-chart-header">
            <h3 className="font-bold text-white font-serif text-base">Emissions by Category</h3>
            <p className="text-xs text-white/50 font-sans">Composition of current cumulative entries.</p>
          </div>

          {/* Pie Visualizer */}
          <div className="h-44 w-full flex justify-center items-center relative" id="category-pie-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryPlot}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryPlot.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute text-center flex flex-col items-center justify-center pointer-events-none" id="pie-center-stat">
              <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Accumulated</span>
              <span className="text-lg font-bold text-white font-serif mt-0.5">{Math.round(sumTotal)} kg</span>
            </div>
          </div>

          {/* Custom Legendary Categories List representation */}
          <div className="space-y-2 mt-2 font-sans text-xs" id="category-legendary-list">
            <div className="flex justify-between items-center font-semibold border-b border-white/5 pb-2 ml-1" id="legend-p1">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C5A059] block"></span>
                <span className="text-white/60">Transport Factors</span>
              </div>
              <span className="text-white">{transportPercent || 0}%</span>
            </div>

            <div className="flex justify-between items-center font-semibold border-b border-white/5 pb-2 ml-1" id="legend-p2">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#E5E5E5] block"></span>
                <span className="text-white/60">Home Electricity</span>
              </div>
              <span className="text-white">{electricityPercent || 0}%</span>
            </div>

            <div className="flex justify-between items-center font-semibold ml-1" id="legend-p3">
              <div className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#404040] block"></span>
                <span className="text-white/60">Meals & Diet</span>
              </div>
              <span className="text-white">{dietPercent || 0}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Featured visual section banner: Tree Plantation Project card */}
      <div className="bg-[#0A0A0A] border border-white/5 rounded-3xl overflow-hidden relative min-h-60 flex items-center justify-start group" id="featured-tree-card">
        <img 
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuA6m2VQ_PN2m8HzfeOOmdJou3IbEKe0RHCWh90Ng8H_OHVZ9PXqXl-b4PJN3JckMeLTxIzmn8YD-Ut0jXo6N3kRvwb4NU9hKG0-NqTXfGdg-VG9eL8Oq8qgymxddSTWk987543O6ukP1xNuZ54MAzYX3sZQTTFtH31FFi1rJ7NBDokLGn0NQxZyX8SJTZaVQtNOY-6DVe7qsbYqR5cob2OGpfBS3kN5QAiVovBApFS6Fp9ImLvvHsyETg70szoJrWJBIpH9PEOg6y4"
          alt="Tree plantation woodland background"
          className="absolute inset-0 w-full h-full object-cover opacity-25 transition-transform duration-700 group-hover:scale-105"
          referrerPolicy="no-referrer"
          id="woodland-bg-image"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent"></div>
        <div className="relative p-6 md:p-8 max-w-lg space-y-4 text-white" id="tree-text-content">
          <div className="inline-flex items-center space-x-1 px-2.5 py-1 bg-[#C5A059]/10 text-[#C5A059] rounded-full text-[10px] font-bold uppercase tracking-widest border border-[#C5A059]/20">
            <Leaf className="w-3 h-3 fill-[#C5A059]" />
            <span>Eco reforestation Initiative</span>
          </div>
          <h3 className="text-xl md:text-2xl font-bold font-serif tracking-tight">Plant a Tree - Join the 2026 Woodland Project</h3>
          <p className="text-white/60 text-xs md:text-sm leading-relaxed">
            Support our localized carbon offsets. Offset your remaining transport emissions by committing to our monthly community woodland plantation drives.
          </p>

          <button 
            type="button"
            onClick={() => setJoinedProject(true)}
            disabled={joinedProject}
            className={`px-5 py-2.5 rounded-xl text-xs uppercase tracking-widest font-bold shadow transition-all ${joinedProject ? 'bg-white/15 text-white/50 border border-white/5 cursor-default' : 'bg-[#C5A059] text-black hover:bg-[#C5A059]/90'}`}
          >
            {joinedProject ? (
              <span className="flex items-center space-x-1 justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>Enrolled in 2026 Woodland Alliance</span>
              </span>
            ) : "Join Woodland Alliance"}
          </button>
        </div>
      </div>
    </div>
  );
};

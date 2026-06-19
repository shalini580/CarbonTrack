import React, { useState } from "react";
import { useData } from "../lib/DataContext";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell
} from "recharts";
import { 
  Download, RefreshCw, LogOut, CheckCircle2, Save, Globe, ShieldAlert 
} from "lucide-react";

export const ProfileView: React.FC = () => {
  const { activities, preferences, updatePreferences, resetData, logout } = useData();
  const [success, setSuccess] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [saving, setSaving] = useState(false);

  // Editable settings local state
  const [displayName, setDisplayName] = useState(preferences?.displayName || "");
  const [title, setTitle] = useState(preferences?.title || "");
  const [region, setRegion] = useState(preferences?.region || "United Kingdom");
  const [weeklySummary, setWeeklySummary] = useState(preferences?.weeklySummary ?? true);
  const [actionReminders, setActionReminders] = useState(preferences?.actionReminders ?? true);
  const [communityAlerts, setCommunityAlerts] = useState(preferences?.communityAlerts ?? false);

  // Calculate current week footprint
  const oneWeekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const currentWeekActs = activities.filter(a => a.timestamp >= oneWeekAgo);
  const totalFootprint = Math.round(currentWeekActs.reduce((s, a) => s + a.co2e, 0) * 10) / 10;

  // Comparison plot dataset
  const compareData = [
    { name: "Your Footprint", value: totalFootprint, fill: "#C5A059" },
    { name: "National Avg", value: 198, fill: "rgba(255, 255, 255, 0.4)" },
    { name: "Global Avg", value: 380, fill: "rgba(255, 255, 255, 0.15)" }
  ];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updatePreferences({
        displayName,
        title,
        region,
        weeklySummary,
        actionReminders,
        communityAlerts
      });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (window.confirm("Are you sure you want to rebuild the initial mock activity data? This deletes and regenerates standard seed logs.")) {
      try {
        await resetData();
        setResetSuccess(true);
        setTimeout(() => setResetSuccess(false), 3000);
      } catch (err) {
        console.error("Failed to seed initial activities list:", err);
      }
    }
  };

  const handleExportJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(activities, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `CarbonTrack_export_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6" id="profile-view-root">
       {/* View Header with Elena's avatar representation */}
      <div className="glass p-6 rounded-2xl flex flex-col sm:flex-row items-center gap-6" id="profile-banner">
        {/* Avatar image container using exact requested hotlink */}
        <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-[#C5A059] flex-shrink-0 bg-black" id="profile-avatar-frame">
          <img 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuC6-DjQpBhoT5mC8QIzRiZq5TVe9g4CoIdk70mgE04IZ9wxPBGi_mTfqg8aL4Q2-UJZctfzY1x8dVJv_yBpLaLiOHY2LBMK22EixS0wJ_TKqwPLZ-EVt_xy2eE-rtzFM0c8FYhHfyVAEga8Rh2tL2dtHEmC_bSn4gVEhssyvA_Ax0bGSd-YjG-SffMF9ExgRmVmZamZrq-HkGztZYjZlYEoD0dU7ht-fqZD0W7gVNAVr5tQghPDM9nMl8botezcT9WwXRwXP7dSzys"
            alt="Elena Richardson avatar profile"
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
            id="avatar-img-element"
          />
        </div>

        <div className="space-y-1.5 text-center sm:text-left flex-grow" id="profile-intro">
          <div className="flex flex-col sm:flex-row sm:items-baseline sm:space-x-2 justify-center sm:justify-start" id="profile-name-tier">
            <h2 className="text-xl font-bold text-white font-serif">{preferences?.displayName || "Elena Richardson"}</h2>
            <span className="text-[10px] uppercase font-bold tracking-widest text-[#C5A059] font-mono bg-[#C5A059]/10 border border-[#C5A059]/20 px-2 py-0.5 rounded-full w-fit mx-auto sm:mx-0">
              verified Advocate
            </span>
          </div>
          <p className="text-white/60 text-xs font-semibold leading-relaxed font-sans">{preferences?.title || "Sustainability Advocate & Data Scientist"}</p>
          <div className="flex items-center justify-center sm:justify-start space-x-1.5 text-white/40 text-xs mt-1" id="profile-meta">
            <Globe className="w-3.5 h-3.5 text-[#C5A059]" />
            <span>Region context: {preferences?.region || "United Kingdom"}</span>
          </div>
        </div>

        <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-2.5" id="profile-hdr-actions">
          <button 
            type="button"
            onClick={logout}
            className="px-4 py-2 bg-white/5 text-white/80 hover:bg-white/10 font-bold border border-white/10 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-sm cursor-pointer transition-all"
            id="profile-logout-btn"
          >
            <LogOut className="w-4 h-4 text-white/50" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Comparison Chart + Settings Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="profile-main-grid">
        {/* Left Column: Comparisons Bar chart widget */}
        <div className="glass p-6 rounded-2xl lg:col-span-4 flex flex-col justify-between space-y-4 shadow-sm animate-fade-in" id="profile-compare-card">
          <div className="space-y-1" id="compare-hdr">
            <h3 className="font-bold text-white font-serif text-base">How You Compare</h3>
            <p className="text-xs text-white/50">Visual index comparing your weekly averages against global indicators.</p>
          </div>

          <div className="h-56 w-full text-xs" id="compare-bar-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={compareData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.05)" />
                <XAxis dataKey="name" stroke="rgba(255, 255, 255, 0.3)" fontSize={9} tickLine={false} />
                <YAxis stroke="rgba(255, 255, 255, 0.3)" fontSize={10} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0A0A0A", borderRadius: "12px", border: "1px solid rgba(255, 255, 255, 0.1)" }}
                  labelStyle={{ color: "rgba(255, 255, 255, 0.5)", fontSize: "10px" }}
                  itemStyle={{ fontSize: "11px" }}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {compareData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-[11px] text-white/55 leading-relaxed font-sans border-t border-white/5 pt-2 text-center">
            Your footprints represent <b className="text-[#C5A059]">{Math.round((totalFootprint / 198) * 100)}%</b> of the national index. Well done!
          </p>
        </div>

        {/* Right Column: Settings Forms & Advanced operations */}
        <form onSubmit={handleSave} className="glass p-6 sm:p-8 rounded-3xl flex flex-col justify-between space-y-6 shadow-sm" id="profile-inputs-form">
          {success && (
            <div className="p-3.5 bg-white/5 border border-[#C5A059]/20 rounded-xl flex items-center space-x-2 text-xs text-[#C5A059] font-bold font-serif leading-snug" id="profile-save-success">
              <CheckCircle2 className="w-5 h-5 text-[#C5A059] flex-shrink-0" />
              <span>Preferences successfully committed to Cloud Firestore!</span>
            </div>
          )}

          {resetSuccess && (
            <div className="p-3.5 bg-white/5 border border-white/10 rounded-xl flex items-center space-x-2 text-xs text-white/80 font-bold font-serif leading-snug" id="profile-reset-success">
              <CheckCircle2 className="w-5 h-5 text-white/50 flex-shrink-0" />
              <span>Standard seed indicators successfully reconstructed in subcollections.</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="form-profile-fields">
            {/* Display Name Input */}
            <div className="space-y-1.5" id="pfield-name bg-white">
              <label className="text-xs font-semibold text-white/70 block">Advocate Name</label>
              <input 
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full px-3 py-2.5 outline-none border border-white/10 rounded-xl text-xs bg-black/60 focus:border-[#C5A059] text-white font-medium"
              />
            </div>

            {/* Profession Title Input */}
            <div className="space-y-1.5" id="pfield-title">
              <label className="text-xs font-semibold text-white/70 block">Title or Subtitle</label>
              <input 
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full px-3 py-2.5 outline-none border border-white/10 rounded-xl text-xs bg-black/60 focus:border-[#C5A059] text-white font-medium"
              />
            </div>

            {/* Region Selector Input */}
            <div className="space-y-1.5 md:col-span-2" id="pfield-region">
              <label className="text-xs font-semibold text-white/70 block">Synchronize Regional Guidelines</label>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                className="w-full px-3 py-2.5 outline-none border border-white/10 rounded-xl text-xs bg-black/60 focus:border-[#C5A059] text-white font-medium"
              >
                <option value="United Kingdom">United Kingdom (UK Average Guidelines)</option>
                <option value="United States">United States (US Average Guidelines)</option>
                <option value="European Union">European Union (EU Average Guidelines)</option>
                <option value="Global Standard">Global Average Standard Indicator</option>
              </select>
            </div>
          </div>

          <hr className="border-white/5" />

          {/* Preferences toggler switches */}
          <div className="space-y-3" id="toggle-switches-box">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white/40 font-mono">Notifications & Summary Preferences</h4>
            
            <div className="space-y-2" id="t-group">
              {/* Toggle 1: Weekly summary */}
              <label className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5 cursor-pointer hover:border-white/10 transition-colors" id="t1-label">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-white block">Weekly Performance Summary</span>
                  <span className="text-[10px] text-white/50 font-medium">Receive compiled carbon efficiency summaries in mail.</span>
                </div>
                <input 
                  type="checkbox"
                  checked={weeklySummary}
                  onChange={(e) => setWeeklySummary(e.target.checked)}
                  className="accent-[#C5A059] w-4 h-4 cursor-pointer"
                  id="toggle-week"
                />
              </label>

              {/* Toggle 2: Action reminders */}
              <label className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5 cursor-pointer hover:border-white/10 transition-colors" id="t2-label">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-white block">Action & Habit Reminders</span>
                  <span className="text-[10px] text-white/50 font-medium">Enable daily local indicators push alerts.</span>
                </div>
                <input 
                  type="checkbox"
                  checked={actionReminders}
                  onChange={(e) => setActionReminders(e.target.checked)}
                  className="accent-[#C5A059] w-4 h-4 cursor-pointer"
                  id="toggle-remind"
                />
              </label>

              {/* Toggle 3: Community Alerts */}
              <label className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5 cursor-pointer hover:border-white/10 transition-colors" id="t3-label">
                <div className="space-y-0.5">
                  <span className="text-xs font-bold text-white block">Community & Project Alerts</span>
                  <span className="text-[10px] text-white/50 font-medium">Alerts on regional woodland or reforestation projects.</span>
                </div>
                <input 
                  type="checkbox"
                  checked={communityAlerts}
                  onChange={(e) => setCommunityAlerts(e.target.checked)}
                  className="accent-[#C5A059] w-4 h-4 cursor-pointer"
                  id="toggle-community"
                />
              </label>
            </div>
          </div>

          <hr className="border-white/5" />

          {/* Advanced Controls and Save block */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2" id="advanced-actions-pane">
            <div className="flex flex-col sm:flex-row gap-2.5" id="system-operators">
              {/* Rebuild seed logs */}
              <button
                type="button"
                onClick={handleReset}
                className="px-3 py-2 text-xs font-bold bg-white/5 hover:bg-red-950/40 hover:text-red-400 rounded-xl text-white/80 transition-colors flex items-center justify-center space-x-1 border border-white/10 cursor-pointer"
                id="profile-seed-btn"
              >
                <RefreshCw className="w-3.5 h-3.5 text-white/40" />
                <span>Reset Seed Data</span>
              </button>

              {/* Download JSON log history */}
              <button
                type="button"
                onClick={handleExportJSON}
                className="px-3 py-2 text-xs font-bold bg-white/5 hover:bg-white/10 rounded-xl text-white/80 transition-colors flex items-center justify-center space-x-1 border border-white/10 cursor-[#C5A059] cursor-pointer"
                id="profile-export-btn"
              >
                <Download className="w-3.5 h-3.5 text-white/40" />
                <span>Export logs JSON</span>
              </button>
            </div>

            {/* Save Settings Button */}
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-xs font-bold bg-[#C5A059] text-black rounded-xl hover:bg-[#C5A059]/90 cursor-pointer transition-colors flex items-center justify-center space-x-1.5"
              id="profile-save-btn"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving settings..." : "Save Preferences"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

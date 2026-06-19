export interface ActivityLog {
  id: string;
  userId: string;
  timestamp: number; // Unix epoch ms
  transportMode: string;
  transportDistance: number; // km
  electricityUnits: number; // kWh
  usesRenewable: boolean;
  mealType: string;
  recycled: boolean;
  composted: boolean;
  avoidedPlastic: boolean;
  notes: string;
  co2e: number; // calculated total in kg
}

export interface UserGoal {
  weeklyGoal: number; // e.g. 220 kg
  activeGoalText: string;
  activeGoalPercent: number; // 68%
  activeGoalDaysLeft: number;
}

export interface UserPreferences {
  weeklySummary: boolean;
  actionReminders: boolean;
  communityAlerts: boolean;
  region: string;
  displayName: string;
  title: string; // e.g. "Sustainability Advocate & Data Scientist"
}

export const TRANSPORT_FACTORS: Record<string, number> = {
  "Electric Car": 0.05,
  "Bicycle": 0,
  "Walk": 0,
  "Public Bus": 0.08,
  "Train": 0.04,
  "Internal Combustion Vehicle": 0.22
};

export const ELECTRICITY_FACTOR = 0.4; // kg CO2e per kWh
export const RENEWABLE_ELECTRICITY_FACTOR = 0.02; // if renewable

export const MEAL_FACTORS: Record<string, number> = {
  "Vegan": 1.5,
  "Vegetarian": 2.5,
  "Non-Veg": 6.0
};

export const RECYCLE_OFFSET = -0.5;
export const COMPOST_OFFSET = -0.4;
export const PLASTIC_OFFSET = -0.3;

export function calculateCO2e(log: Partial<ActivityLog>): number {
  let transport = (log.transportDistance || 0) * (TRANSPORT_FACTORS[log.transportMode || "Electric Car"] ?? 0.15);
  
  let electricityFactor = log.usesRenewable ? RENEWABLE_ELECTRICITY_FACTOR : ELECTRICITY_FACTOR;
  let electricity = (log.electricityUnits || 0) * electricityFactor;
  
  let meal = MEAL_FACTORS[log.mealType || "Vegan"] ?? 2.5;
  
  let wasteOffset = 0;
  if (log.recycled) wasteOffset += RECYCLE_OFFSET;
  if (log.composted) wasteOffset += COMPOST_OFFSET;
  if (log.avoidedPlastic) wasteOffset += PLASTIC_OFFSET;
  
  // Return rounded to 1 decimal place, minimum 0
  return Math.max(0, Math.round((transport + electricity + meal + wasteOffset) * 10) / 10);
}

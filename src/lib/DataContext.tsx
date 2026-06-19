import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  User as FirebaseUser
} from "firebase/auth";
import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  addDoc, 
  getDocs, 
  query, 
  orderBy, 
  deleteDoc
} from "firebase/firestore";
import { auth, db } from "./firebase";
import { ActivityLog, UserPreferences, calculateCO2e } from "../types";

interface DataContextProps {
  user: FirebaseUser | null;
  preferences: UserPreferences | null;
  activities: ActivityLog[];
  loading: boolean;
  login: (email: string, pass: string) => Promise<void>;
  register: (email: string, pass: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  addLog: (data: Omit<ActivityLog, "id" | "co2e" | "timestamp" | "userId">) => Promise<void>;
  updatePreferences: (updated: Partial<UserPreferences>) => Promise<void>;
  resetData: () => Promise<void>;
}

const DataContext = createContext<DataContextProps | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Monitor auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        try {
          const prefRef = doc(db, "users", currentUser.uid);
          const snap = await getDoc(prefRef);
          if (snap.exists()) {
            setPreferences(snap.data() as UserPreferences);
          } else {
            // Create default profile preferences on first access
            const defaults: UserPreferences = {
              displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "Elena Richardson",
              title: "Sustainability Advocate & Data Scientist",
              weeklySummary: true,
              actionReminders: true,
              communityAlerts: false,
              region: "United Kingdom"
            };
            await setDoc(prefRef, defaults);
            setPreferences(defaults);
          }
          await fetchActivities(currentUser.uid);
        } catch (e) {
          console.error("Error fetching database stats:", e);
        }
      } else {
        setPreferences(null);
        setActivities([]);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const fetchActivities = async (uid: string) => {
    try {
      const q = query(
        collection(db, "users", uid, "activities"), 
        orderBy("timestamp", "desc")
      );
      const snap = await getDocs(q);
      const list: ActivityLog[] = [];
      snap.forEach((d) => {
        list.push({ id: d.id, ...d.data() } as ActivityLog);
      });
      setActivities(list);
    } catch (e) {
      console.error("Error loading activities from subcollection:", e);
    }
  };

  const handleLogin = async (email: string, pass: string) => {
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (email: string, pass: string, name: string) => {
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const defaults: UserPreferences = {
        displayName: name || email.split("@")[0],
        title: "Sustainability Advocate & Data Scientist",
        weeklySummary: true,
        actionReminders: true,
        communityAlerts: false,
        region: "United Kingdom"
      };
      await setDoc(doc(db, "users", cred.user.uid), defaults);
      setPreferences(defaults);

      // Generate seed activities for past 7 days so statistics populates with visual trendlines
      const oneDay = 24 * 60 * 60 * 1000;
      const now = Date.now();
      const mockSeeds = [
        { transportMode: "Electric Car", transportDistance: 25, electricityUnits: 6, usesRenewable: true, mealType: "Vegan", recycled: true, composted: true, avoidedPlastic: true, days: 6, notes: "Logged zero-emission commute using the electric car plan" },
        { transportMode: "Public Bus", transportDistance: 14, electricityUnits: 8, usesRenewable: false, mealType: "Vegetarian", recycled: true, composted: false, avoidedPlastic: true, days: 5, notes: "Shared public transit commute into town today" },
        { transportMode: "Internal Combustion Vehicle", transportDistance: 32, electricityUnits: 15, usesRenewable: false, mealType: "Non-Veg", recycled: false, composted: false, avoidedPlastic: false, days: 4, notes: "Drove gas-powered vehicle, carbon footprint slightly elevated" },
        { transportMode: "Train", transportDistance: 50, electricityUnits: 7, usesRenewable: true, mealType: "Vegan", recycled: true, composted: true, avoidedPlastic: true, days: 3, notes: "Perfect long-distance train commute, completely zero waste" },
        { transportMode: "Bicycle", transportDistance: 10, electricityUnits: 4, usesRenewable: false, mealType: "Vegetarian", recycled: true, composted: false, avoidedPlastic: true, days: 2, notes: "Cycled fully green into the office" },
        { transportMode: "Walk", transportDistance: 4, electricityUnits: 5, usesRenewable: true, mealType: "Vegan", recycled: true, composted: true, avoidedPlastic: true, days: 1, notes: "Super low-impact walking day with organic salads" }
      ];

      const actCol = collection(db, "users", cred.user.uid, "activities");
      for (const log of mockSeeds) {
        const co2e = calculateCO2e(log);
        await addDoc(actCol, {
          transportMode: log.transportMode,
          transportDistance: log.transportDistance,
          electricityUnits: log.electricityUnits,
          usesRenewable: log.usesRenewable,
          mealType: log.mealType,
          recycled: log.recycled,
          composted: log.composted,
          avoidedPlastic: log.avoidedPlastic,
          co2e,
          timestamp: now - log.days * oneDay,
          notes: log.notes,
          userId: cred.user.uid
        });
      }

      await fetchActivities(cred.user.uid);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
    } finally {
      setLoading(false);
    }
  };

  const handleAddLog = async (data: Omit<ActivityLog, "id" | "co2e" | "timestamp" | "userId">) => {
    if (!user) throw new Error("Authentication required");
    const co2e = calculateCO2e(data);
    const timestamp = Date.now();

    await addDoc(collection(db, "users", user.uid, "activities"), {
      ...data,
      co2e,
      timestamp,
      userId: user.uid
    });
    await fetchActivities(user.uid);
  };

  const handleUpdatePreferences = async (updated: Partial<UserPreferences>) => {
    if (!user) return;
    await setDoc(doc(db, "users", user.uid), updated, { merge: true });
    setPreferences((prev) => prev ? { ...prev, ...updated } : null);
  };

  const handleResetData = async () => {
    if (!user) return;
    const actCol = collection(db, "users", user.uid, "activities");
    const snap = await getDocs(actCol);
    for (const d of snap.docs) {
      await deleteDoc(doc(db, "users", user.uid, "activities", d.id));
    }
    await fetchActivities(user.uid);
  };

  return (
    <DataContext.Provider value={{
      user,
      preferences,
      activities,
      loading,
      login: handleLogin,
      register: handleRegister,
      logout: handleLogout,
      addLog: handleAddLog,
      updatePreferences: handleUpdatePreferences,
      resetData: handleResetData
    }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be wrapped inside a DataProvider");
  }
  return context;
};

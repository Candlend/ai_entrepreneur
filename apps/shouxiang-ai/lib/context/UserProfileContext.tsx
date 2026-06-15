'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { UserProfile, ActivityLevel } from '@/types';
import { getStorage } from '@/lib/storage/local-store';
import { calculateBMR, calculateTDEE, calculateDailyCalorieGoal, updateUserProfileCalculations } from '@/lib/calculations/nutrition';

interface UserProfileContextType {
  profile: UserProfile | null;
  isLoading: boolean;
  saveProfile: (data: Partial<UserProfile>) => Promise<void>;
  clearProfile: () => Promise<void>;
  calculateBMR: (weight: number, height: number, age: number, gender: 'male' | 'female') => number;
  calculateTDEE: (bmr: number, activityLevel: ActivityLevel) => number;
  calculateDailyCalorieGoal: (tdee: number, goal?: 'lose' | 'maintain' | 'gain') => number;
}

const UserProfileContext = createContext<UserProfileContextType | undefined>(undefined);

const DEFAULT_USER_ID = 'default-user';

export function UserProfileProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Load profile on mount
  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      const storage = getStorage();
      const savedProfile = await storage.getUserProfile(DEFAULT_USER_ID);
      setProfile(savedProfile || null);
    } catch (error) {
      console.error('Failed to load profile:', error);
      setProfile(null);
    } finally {
      setIsLoading(false);
    }
  };

  const saveProfile = async (data: Partial<UserProfile>) => {
    try {
      const now = new Date().toISOString();
      let updatedProfile: UserProfile;

      if (profile) {
        // Update existing profile
        updatedProfile = {
          ...profile,
          ...data,
          updatedAt: now,
        };
      } else {
        // Create new profile
        const baseProfile: Partial<UserProfile> = {
          id: DEFAULT_USER_ID,
          createdAt: now,
          updatedAt: now,
          ...data,
        };

        // Calculate initial values if we have required data
        if (baseProfile.weight && baseProfile.height && baseProfile.age && baseProfile.gender) {
          updatedProfile = updateUserProfileCalculations(baseProfile as UserProfile) as UserProfile;
        } else {
          updatedProfile = baseProfile as UserProfile;
        }
      }

      // Recalculate BMR/TDEE if weight/height/age/gender changed
      const hasBodyChanges =
        data.weight !== undefined ||
        data.height !== undefined ||
        data.age !== undefined ||
        data.gender !== undefined ||
        data.activityLevel !== undefined;

      if (hasBodyChanges && updatedProfile.weight && updatedProfile.height && updatedProfile.age && updatedProfile.gender) {
        updatedProfile = updateUserProfileCalculations(updatedProfile) as UserProfile;
      }

      const storage = getStorage();
      await storage.saveUserProfile(updatedProfile);
      setProfile(updatedProfile);
    } catch (error) {
      console.error('Failed to save profile:', error);
      throw error;
    }
  };

  const clearProfile = async () => {
    try {
      if (profile) {
        const storage = getStorage();
        // Delete all user data
        await storage.deleteFoodEntriesByUserId(profile.id);
        await storage.deleteBodyFatEntriesByUserId(profile.id);
        await storage.deleteUserProfile(profile.id);
      }
      setProfile(null);
    } catch (error) {
      console.error('Failed to clear profile:', error);
      throw error;
    }
  };

  return (
    <UserProfileContext.Provider
      value={{
        profile,
        isLoading,
        saveProfile,
        clearProfile,
        calculateBMR,
        calculateTDEE,
        calculateDailyCalorieGoal,
      }}
    >
      {children}
    </UserProfileContext.Provider>
  );
}

export function useUserProfile() {
  const context = useContext(UserProfileContext);
  if (context === undefined) {
    throw new Error('useUserProfile must be used within a UserProfileProvider');
  }
  return context;
}

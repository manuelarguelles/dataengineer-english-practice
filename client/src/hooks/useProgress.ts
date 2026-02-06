import { useState, useEffect, useCallback } from 'react';

interface UserProgress {
  totalXP: number;
  level: number;
  completedMissions: string[];
  missionProgress: Record<string, {
    currentTask: number;
    responses: Record<string, string>;
    evaluations: Record<string, unknown>;
    completedAt?: string;
  }>;
  streak: number;
  lastActiveDate: string;
}

const STORAGE_KEY = 'de-english-progress';

const initialProgress: UserProgress = {
  totalXP: 0,
  level: 1,
  completedMissions: [],
  missionProgress: {},
  streak: 0,
  lastActiveDate: new Date().toISOString().split('T')[0]
};

function calculateLevel(xp: number): number {
  // XP needed per level: 100, 250, 450, 700, 1000, ...
  // Formula: level n needs 50 * n * (n + 1) total XP
  let level = 1;
  let totalNeeded = 100;
  while (xp >= totalNeeded) {
    level++;
    totalNeeded += 50 * level * (level + 1) / level;
  }
  return level;
}

export function useProgress() {
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Update streak based on last active date
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
        
        if (parsed.lastActiveDate === today) {
          return parsed;
        } else if (parsed.lastActiveDate === yesterday) {
          return { ...parsed, lastActiveDate: today, streak: parsed.streak + 1 };
        } else {
          return { ...parsed, lastActiveDate: today, streak: 1 };
        }
      }
    } catch (error) {
      console.error('Error loading progress:', error);
    }
    return initialProgress;
  });

  // Save to localStorage whenever progress changes
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.error('Error saving progress:', error);
    }
  }, [progress]);

  const addXP = useCallback((amount: number) => {
    setProgress(prev => {
      const newXP = prev.totalXP + amount;
      return {
        ...prev,
        totalXP: newXP,
        level: calculateLevel(newXP)
      };
    });
  }, []);

  const completeMission = useCallback((missionId: string, xp: number) => {
    setProgress(prev => {
      if (prev.completedMissions.includes(missionId)) {
        return prev; // Already completed
      }
      
      const newXP = prev.totalXP + xp;
      return {
        ...prev,
        totalXP: newXP,
        level: calculateLevel(newXP),
        completedMissions: [...prev.completedMissions, missionId],
        missionProgress: {
          ...prev.missionProgress,
          [missionId]: {
            ...prev.missionProgress[missionId],
            completedAt: new Date().toISOString()
          }
        }
      };
    });
  }, []);

  const saveMissionProgress = useCallback((
    missionId: string, 
    taskIndex: number, 
    response?: { key: string; value: string },
    evaluation?: { key: string; value: unknown }
  ) => {
    setProgress(prev => ({
      ...prev,
      missionProgress: {
        ...prev.missionProgress,
        [missionId]: {
          currentTask: taskIndex,
          responses: {
            ...(prev.missionProgress[missionId]?.responses || {}),
            ...(response ? { [response.key]: response.value } : {})
          },
          evaluations: {
            ...(prev.missionProgress[missionId]?.evaluations || {}),
            ...(evaluation ? { [evaluation.key]: evaluation.value } : {})
          }
        }
      }
    }));
  }, []);

  const getMissionProgress = useCallback((missionId: string) => {
    return progress.missionProgress[missionId];
  }, [progress.missionProgress]);

  const isMissionCompleted = useCallback((missionId: string) => {
    return progress.completedMissions.includes(missionId);
  }, [progress.completedMissions]);

  const resetProgress = useCallback(() => {
    setProgress(initialProgress);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const getXPForNextLevel = useCallback(() => {
    const currentLevelXP = 50 * progress.level * (progress.level - 1);
    const nextLevelXP = 50 * (progress.level + 1) * progress.level;
    return {
      current: progress.totalXP - currentLevelXP,
      needed: nextLevelXP - currentLevelXP,
      percentage: ((progress.totalXP - currentLevelXP) / (nextLevelXP - currentLevelXP)) * 100
    };
  }, [progress.totalXP, progress.level]);

  return {
    progress,
    addXP,
    completeMission,
    saveMissionProgress,
    getMissionProgress,
    isMissionCompleted,
    resetProgress,
    getXPForNextLevel
  };
}

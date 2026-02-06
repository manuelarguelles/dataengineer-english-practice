interface UserStats {
  level: number;
  xp: number;
  streak: number;
  completedMissions: number;
}

interface HeaderProps {
  userStats: UserStats;
}

export default function Header({ userStats }: HeaderProps) {
  const xpForNextLevel = userStats.level * 500;
  const xpProgress = (userStats.xp % 500) / 500 * 100;

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🎯</span>
            <h1 className="text-xl font-bold text-gray-800">
              DataEngineer <span className="text-jira-blue">English</span>
            </h1>
          </div>
        </div>
        
        <div className="flex items-center space-x-6">
          {/* Streak */}
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🔥</span>
            <span className="font-bold text-orange-500">{userStats.streak}</span>
          </div>
          
          {/* XP Progress */}
          <div className="flex items-center space-x-2">
            <div className="text-right">
              <div className="text-sm font-medium text-gray-600">Level {userStats.level}</div>
              <div className="text-xs text-gray-400">{userStats.xp} / {xpForNextLevel} XP</div>
            </div>
            <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-jira-green transition-all duration-300"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
          </div>
          
          {/* Profile */}
          <div className="w-10 h-10 bg-jira-purple rounded-full flex items-center justify-center text-white font-bold">
            DE
          </div>
        </div>
      </div>
    </header>
  );
}

interface Mission {
  id: string;
  title: string;
  type: string;
  priority: string;
  level: string;
  points: number;
}

interface UserStats {
  level: number;
  xp: number;
  streak: number;
  completedMissions: number;
}

interface DashboardProps {
  missions: Mission[];
  userStats: UserStats;
  onSelectMission: (mission: Mission) => void;
}

export default function Dashboard({ missions, userStats, onSelectMission }: DashboardProps) {
  return (
    <div className="max-w-4xl mx-auto">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-jira-blue to-jira-purple rounded-xl p-8 text-white mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome back, Data Engineer! 👋</h1>
        <p className="text-blue-100">
          Practice your English skills while solving real-world data engineering challenges.
        </p>
        
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-3xl font-bold">{userStats.completedMissions}</div>
            <div className="text-sm text-blue-100">Missions Completed</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-3xl font-bold">{userStats.xp}</div>
            <div className="text-sm text-blue-100">Total XP</div>
          </div>
          <div className="bg-white/10 rounded-lg p-4">
            <div className="text-3xl font-bold">{userStats.streak} 🔥</div>
            <div className="text-sm text-blue-100">Day Streak</div>
          </div>
        </div>
      </div>

      {/* Recommended Mission */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">📌 Recommended for You</h2>
        {missions.length > 0 && (
          <div 
            className="jira-card cursor-pointer border-l-4 border-jira-green"
            onClick={() => onSelectMission(missions[0])}
          >
            <div className="flex justify-between items-start">
              <div>
                <span className="text-sm text-gray-500">{missions[0].id}</span>
                <h3 className="text-lg font-semibold text-gray-800 mt-1">{missions[0].title}</h3>
                <div className="flex items-center space-x-3 mt-2">
                  <span className="badge badge-low capitalize">{missions[0].level}</span>
                  <span className="text-sm text-gray-500">📖 Story</span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-2xl font-bold text-jira-green">+{missions[0].points}</span>
                <div className="text-sm text-gray-500">XP</div>
              </div>
            </div>
            <button className="btn-primary mt-4 w-full">Start Mission →</button>
          </div>
        )}
      </div>

      {/* Skills Progress */}
      <div>
        <h2 className="text-xl font-semibold text-gray-800 mb-4">📊 Skills Progress</h2>
        <div className="grid grid-cols-2 gap-4">
          {[
            { name: 'Reading', progress: 75, icon: '📖' },
            { name: 'Listening', progress: 60, icon: '👂' },
            { name: 'Writing', progress: 45, icon: '✍️' },
            { name: 'Speaking', progress: 30, icon: '🎤' },
          ].map(skill => (
            <div key={skill.name} className="jira-card">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-700">
                  {skill.icon} {skill.name}
                </span>
                <span className="text-sm text-gray-500">{skill.progress}%</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-jira-blue transition-all duration-300"
                  style={{ width: `${skill.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

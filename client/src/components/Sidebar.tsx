interface Mission {
  id: string;
  title: string;
  type: string;
  priority: string;
  status: string;
  level: string;
  points: number;
}

interface SidebarProps {
  missions: Mission[];
  onSelectMission: (mission: Mission) => void;
  selectedMissionId?: string;
}

export default function Sidebar({ missions, onSelectMission, selectedMissionId }: SidebarProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-yellow-500';
      default: return 'text-green-500';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'bug': return '🐛';
      case 'story': return '📖';
      case 'task': return '✅';
      default: return '📋';
    }
  };

  const isCompleted = (status: string) => status === 'Done';

  return (
    <aside className="w-80 bg-white border-r border-gray-200 h-[calc(100vh-60px)] overflow-y-auto">
      <div className="p-4">
        <h2 className="text-lg font-semibold text-gray-700 mb-4 flex items-center">
          <span className="mr-2">📋</span> Mission Backlog
        </h2>
        
        <div className="space-y-2">
          {missions.map(mission => (
            <div
              key={mission.id}
              onClick={() => onSelectMission(mission)}
              className={`jira-card cursor-pointer relative ${
                selectedMissionId === mission.id ? 'border-blue-500 border-2' : ''
              } ${isCompleted(mission.status) ? 'bg-green-50 border-green-300' : ''}`}
            >
              {/* Completed badge */}
              {isCompleted(mission.status) && (
                <div className="absolute -top-2 -right-2 bg-green-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold shadow-md">
                  ✓
                </div>
              )}
              
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <span>{getTypeIcon(mission.type)}</span>
                  <span className="text-xs text-gray-500">{mission.id}</span>
                </div>
                <span className={`text-lg ${getPriorityColor(mission.priority)}`}>
                  {mission.priority === 'Critical' ? '🔴' : 
                   mission.priority === 'High' ? '🟠' : 
                   mission.priority === 'Medium' ? '🟡' : '🟢'}
                </span>
              </div>
              
              <h3 className={`font-medium mt-2 text-sm ${
                isCompleted(mission.status) ? 'text-green-700 line-through' : 'text-gray-800'
              }`}>
                {mission.title}
              </h3>
              
              <div className="flex items-center justify-between mt-3">
                <span className={`badge ${isCompleted(mission.status) ? 'bg-green-100 text-green-800' : 'badge-low'} capitalize`}>
                  {isCompleted(mission.status) ? '✓ Done' : mission.level}
                </span>
                <span className={`text-sm font-medium ${
                  isCompleted(mission.status) ? 'text-green-600' : 'text-green-500'
                }`}>
                  {isCompleted(mission.status) ? '✓ +' : '+'}{mission.points} XP
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}

import { useState, useEffect } from 'react'
import Dashboard from './components/Dashboard'
import MissionView from './components/MissionView'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import { useProgress } from './hooks/useProgress'

interface Mission {
  id: string;
  title: string;
  type: string;
  priority: string;
  status: string;
  level: string;
  points: number;
  description: string;
  technicalContext?: string;
  acceptanceCriteria?: string[];
}

function App() {
  const [missions, setMissions] = useState<Mission[]>([]);
  const [selectedMission, setSelectedMission] = useState<Mission | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Use progress hook for persistence
  const { progress, completeMission, isMissionCompleted } = useProgress();

  // Derived user stats from progress
  const userStats = {
    level: progress.level,
    xp: progress.totalXP,
    streak: progress.streak,
    completedMissions: progress.completedMissions.length
  };

  useEffect(() => {
    fetchMissions();
  }, []);

  const fetchMissions = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/missions');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setMissions(data);
    } catch (error) {
      console.error('Error fetching missions:', error);
      // Use mock data as fallback
      setMissions([
        {
          id: "DE-001",
          title: "Create Customer Data Pipeline",
          type: "Story",
          priority: "High",
          status: "To Do",
          level: "beginner",
          points: 100,
          description: `As a Data Analyst, I need a daily pipeline that ingests customer data from our CRM API 
so that I can analyze customer behavior patterns.`,
          technicalContext: `The CRM API endpoint is: https://api.company.com/customers
Authentication: Bearer token stored in secrets
Expected volume: ~50,000 records daily`,
          acceptanceCriteria: [
            "Pipeline runs daily at 6 AM UTC",
            "Data is stored in Delta Lake format",
            "Include data validation checks",
            "Document the pipeline in the README"
          ]
        },
        {
          id: "DE-002",
          title: "Implement Data Quality Checks",
          type: "Story",
          priority: "Medium",
          status: "To Do",
          level: "intermediate",
          points: 150,
          description: `As a Data Engineer, I need to implement automated data quality checks 
for the sales_transactions table so that we can ensure data reliability.`,
          technicalContext: `Table: bronze.sales_transactions
Required columns: transaction_id, customer_id, amount, transaction_date
Reference table: silver.customers`,
          acceptanceCriteria: [
            "Check for null values in required columns",
            "Validate date formats",
            "Verify referential integrity",
            "Alert via Slack if quality < 95%"
          ]
        },
        {
          id: "DE-003",
          title: "Optimize Slow Running Query",
          type: "Bug",
          priority: "Critical",
          status: "To Do",
          level: "advanced",
          points: 200,
          description: `The monthly_sales_report query is taking over 45 minutes to complete.
The business team needs this report within 10 minutes.`,
          technicalContext: `Current query joins 5 tables with ~100M rows total
No partitioning currently implemented
Running on a 4-node cluster`,
          acceptanceCriteria: [
            "Query execution time under 10 minutes",
            "No changes to output schema",
            "Document optimization techniques",
            "Add query execution metrics logging"
          ]
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMissionComplete = (xp: number) => {
    if (selectedMission) {
      completeMission(selectedMission.id, xp);
      setSelectedMission(null);
    }
  };

  // Filter out completed missions or mark them
  const missionsWithStatus = missions.map(m => ({
    ...m,
    status: isMissionCompleted(m.id) ? 'Done' : m.status
  }));

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading missions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Header userStats={userStats} />
      
      <div className="flex">
        <Sidebar 
          missions={missionsWithStatus} 
          onSelectMission={setSelectedMission}
          selectedMissionId={selectedMission?.id}
        />
        
        <main className="flex-1 p-6">
          {selectedMission ? (
            <MissionView 
              mission={selectedMission}
              onBack={() => setSelectedMission(null)}
              onComplete={handleMissionComplete}
            />
          ) : (
            <Dashboard 
              missions={missionsWithStatus.filter(m => m.status !== 'Done')}
              userStats={userStats}
              onSelectMission={setSelectedMission}
            />
          )}
        </main>
      </div>
    </div>
  )
}

export default App

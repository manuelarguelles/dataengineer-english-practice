import { useState } from 'react';
import { useAudioRecorder } from '../hooks/useAudioRecorder';
import { useApi } from '../hooks/useApi';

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

interface MissionViewProps {
  mission: Mission;
  onBack: () => void;
  onComplete: (xp: number) => void;
}

interface EvaluationFeedback {
  score: number;
  feedback: Record<string, { score: number; notes: string }>;
  suggestions: string[];
  highlights?: { strengths: string[]; improvements: string[] };
}

export default function MissionView({ mission, onBack, onComplete }: MissionViewProps) {
  const [currentTask, setCurrentTask] = useState(0);
  const [code, setCode] = useState(`# Write your solution here
from pyspark.sql import SparkSession

spark = SparkSession.builder.appName("Solution").getOrCreate()

# Your code here
`);
  const [writtenResponse, setWrittenResponse] = useState('');
  const [transcription, setTranscription] = useState('');
  const [evaluation, setEvaluation] = useState<EvaluationFeedback | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Audio recorder hook
  const {
    isRecording,
    recordingTime,
    audioBlob,
    audioUrl,
    startRecording,
    stopRecording,
    resetRecording
  } = useAudioRecorder();

  // API hook
  const { transcribeAudio, evaluateSpeaking, evaluateWriting, evaluateCode, isLoading } = useApi();

  const tasks = [
    { type: 'reading', title: 'Understand the Requirements' },
    { type: 'coding', title: 'Write the Solution' },
    { type: 'speaking', title: 'Explain Your Work' },
  ];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleTranscribe = async () => {
    if (!audioBlob) return;
    
    setIsProcessing(true);
    try {
      const result = await transcribeAudio(audioBlob);
      setTranscription(result.transcription);
      
      // Auto-evaluate after transcription
      const evalResult = await evaluateSpeaking(result.transcription, {
        missionTitle: mission.title,
        context: mission.technicalContext,
        actualDuration: recordingTime,
        expectedDuration: 60
      });
      setEvaluation(evalResult);
    } catch (error) {
      console.error('Error:', error);
      alert('Error processing audio. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEvaluateWriting = async () => {
    if (!writtenResponse.trim()) return;
    
    setIsProcessing(true);
    try {
      const result = await evaluateWriting(writtenResponse, {
        missionTitle: mission.title,
        context: mission.technicalContext
      });
      setEvaluation(result);
    } catch (error) {
      console.error('Error:', error);
      alert('Error evaluating. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleEvaluateCode = async () => {
    if (!code.trim()) return;
    
    setIsProcessing(true);
    try {
      const result = await evaluateCode(code, {
        missionTitle: mission.title,
        context: mission.technicalContext,
        acceptanceCriteria: mission.acceptanceCriteria
      });
      setEvaluation(result);
    } catch (error) {
      console.error('Error:', error);
      alert('Error evaluating code. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleComplete = () => {
    onComplete(mission.points);
  };

  const renderEvaluation = () => {
    if (!evaluation) return null;
    
    return (
      <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-bold text-lg text-gray-800">📊 Evaluation Results</h4>
          <div className={`text-2xl font-bold ${
            evaluation.score >= 80 ? 'text-green-600' : 
            evaluation.score >= 60 ? 'text-yellow-600' : 'text-red-600'
          }`}>
            {evaluation.score}/100
          </div>
        </div>
        
        {/* Feedback Categories */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {Object.entries(evaluation.feedback).map(([key, value]) => (
            <div key={key} className="bg-white p-3 rounded-lg shadow-sm">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm font-medium capitalize text-gray-700">
                  {key.replace(/([A-Z])/g, ' $1').trim()}
                </span>
                <span className={`text-sm font-bold ${
                  value.score >= 80 ? 'text-green-600' : 
                  value.score >= 60 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  {value.score}
                </span>
              </div>
              <p className="text-xs text-gray-500">{value.notes}</p>
            </div>
          ))}
        </div>
        
        {/* Suggestions */}
        {evaluation.suggestions.length > 0 && (
          <div className="mb-4">
            <h5 className="font-medium text-gray-700 mb-2">💡 Suggestions for Improvement</h5>
            <ul className="space-y-1">
              {evaluation.suggestions.map((suggestion, i) => (
                <li key={i} className="text-sm text-gray-600 flex items-start">
                  <span className="text-blue-500 mr-2">•</span>
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        )}
        
        {/* Highlights */}
        {evaluation.highlights && (
          <div className="grid grid-cols-2 gap-3">
            {evaluation.highlights.strengths.length > 0 && (
              <div className="bg-green-100 p-3 rounded-lg">
                <h5 className="font-medium text-green-800 mb-1">✅ Strengths</h5>
                <ul className="text-xs text-green-700">
                  {evaluation.highlights.strengths.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
            )}
            {evaluation.highlights.improvements.length > 0 && (
              <div className="bg-yellow-100 p-3 rounded-lg">
                <h5 className="font-medium text-yellow-800 mb-1">📈 To Improve</h5>
                <ul className="text-xs text-yellow-700">
                  {evaluation.highlights.improvements.map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <button 
          onClick={onBack}
          className="text-gray-600 hover:text-gray-800 flex items-center"
        >
          ← Back to Backlog
        </button>
        <div className="flex items-center space-x-4">
          <span className="badge badge-low capitalize">{mission.level}</span>
          <span className="text-green-600 font-bold">+{mission.points} XP</span>
        </div>
      </div>

      {/* Mission Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
              <span>📖 Story</span>
              <span>•</span>
              <span>{mission.id}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800">{mission.title}</h1>
          </div>
          <span className={`px-3 py-1 rounded text-sm font-medium ${
            mission.priority === 'High' || mission.priority === 'Critical' ? 'bg-red-100 text-red-700' : 
            mission.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
          }`}>
            {mission.priority}
          </span>
        </div>
        
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-700 mb-2">Description</h3>
          <p className="text-gray-600 whitespace-pre-line">{mission.description}</p>
        </div>
      </div>

      {/* Task Progress */}
      <div className="flex items-center space-x-2 mb-6">
        {tasks.map((task, index) => (
          <div key={index} className="flex items-center">
            <div 
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold cursor-pointer transition-all ${
                index < currentTask ? 'bg-green-500 text-white' :
                index === currentTask ? 'bg-blue-500 text-white scale-110' :
                'bg-gray-200 text-gray-500'
              }`}
              onClick={() => setCurrentTask(index)}
            >
              {index < currentTask ? '✓' : index + 1}
            </div>
            {index < tasks.length - 1 && (
              <div className={`w-16 h-1 mx-2 ${
                index < currentTask ? 'bg-green-500' : 'bg-gray-200'
              }`} />
            )}
          </div>
        ))}
      </div>

      {/* Current Task */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Task {currentTask + 1}: {tasks[currentTask].title}
        </h2>

        {/* Reading Task */}
        {tasks[currentTask].type === 'reading' && (
          <div>
            <p className="text-gray-600 mb-4">
              Read the user story carefully and make sure you understand the requirements.
            </p>
            
            <div className="bg-blue-50 p-4 rounded-lg mb-6">
              <h4 className="font-medium text-blue-800 mb-2">💡 Key Points to Understand</h4>
              <ul className="text-sm text-blue-700 space-y-1">
                <li>• What is the business requirement?</li>
                <li>• What technical approach is needed?</li>
                <li>• What are the acceptance criteria?</li>
              </ul>
            </div>

            {mission.acceptanceCriteria && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">✅ Acceptance Criteria</h4>
                <ul className="space-y-2">
                  {mission.acceptanceCriteria.map((criteria, i) => (
                    <li key={i} className="flex items-start text-sm text-gray-600">
                      <input type="checkbox" className="mt-1 mr-2" />
                      {criteria}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Coding Task */}
        {tasks[currentTask].type === 'coding' && (
          <div>
            <p className="text-gray-600 mb-4">
              Write the PySpark code to complete this task. Focus on clarity and best practices.
            </p>
            
            <div className="bg-gray-900 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between text-gray-400 text-sm mb-2">
                <span>solution.py</span>
                <button 
                  onClick={handleEvaluateCode}
                  disabled={isProcessing || isLoading}
                  className="px-3 py-1 bg-blue-600 text-white rounded text-xs hover:bg-blue-700 disabled:opacity-50"
                >
                  {isProcessing ? '⏳ Evaluating...' : '🔍 Evaluate Code'}
                </button>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-64 bg-transparent text-green-400 font-mono text-sm resize-none focus:outline-none"
                spellCheck={false}
              />
            </div>

            {renderEvaluation()}
          </div>
        )}

        {/* Speaking Task */}
        {tasks[currentTask].type === 'speaking' && (
          <div>
            <p className="text-gray-600 mb-4">
              Record yourself explaining your solution in English. Include what the code does, 
              why you made certain decisions, and any challenges you faced.
            </p>
            
            <div className="bg-gray-50 p-8 rounded-lg text-center">
              {/* Recording UI */}
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-4 transition-all ${
                isRecording ? 'bg-red-500 animate-pulse scale-110' : 'bg-blue-500'
              }`}>
                <span className="text-4xl text-white">🎤</span>
              </div>
              
              {/* Timer */}
              <div className="text-2xl font-mono font-bold text-gray-700 mb-4">
                {formatTime(recordingTime)}
              </div>
              
              {/* Controls */}
              <div className="flex justify-center space-x-3 mb-4">
                {!isRecording && !audioBlob && (
                  <button
                    onClick={startRecording}
                    className="px-6 py-3 bg-blue-500 text-white rounded-full font-medium hover:bg-blue-600 transition-all"
                  >
                    🔴 Start Recording
                  </button>
                )}
                
                {isRecording && (
                  <button
                    onClick={stopRecording}
                    className="px-6 py-3 bg-red-500 text-white rounded-full font-medium hover:bg-red-600 transition-all"
                  >
                    ⬛ Stop Recording
                  </button>
                )}
                
                {audioBlob && !isRecording && (
                  <>
                    <button
                      onClick={resetRecording}
                      className="px-4 py-2 bg-gray-500 text-white rounded-full font-medium hover:bg-gray-600"
                    >
                      🔄 Re-record
                    </button>
                    <button
                      onClick={handleTranscribe}
                      disabled={isProcessing || isLoading}
                      className="px-6 py-3 bg-green-500 text-white rounded-full font-medium hover:bg-green-600 disabled:opacity-50"
                    >
                      {isProcessing ? '⏳ Processing...' : '📝 Transcribe & Evaluate'}
                    </button>
                  </>
                )}
              </div>
              
              {/* Audio Playback */}
              {audioUrl && (
                <div className="mb-4">
                  <audio controls src={audioUrl} className="mx-auto" />
                </div>
              )}
              
              <p className="text-sm text-gray-500">
                Recommended duration: 60 seconds
              </p>
            </div>

            {/* Transcription */}
            {transcription && (
              <div className="mt-6 p-4 bg-white border border-gray-200 rounded-lg">
                <h4 className="font-medium text-gray-700 mb-2">📝 Your Transcription</h4>
                <p className="text-gray-600 italic">"{transcription}"</p>
              </div>
            )}

            {/* Evaluation */}
            {renderEvaluation()}
          </div>
        )}

        {/* Navigation */}
        <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={() => {
              setCurrentTask(Math.max(0, currentTask - 1));
              setEvaluation(null);
            }}
            disabled={currentTask === 0}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            ← Previous
          </button>
          
          {currentTask < tasks.length - 1 ? (
            <button
              onClick={() => {
                setCurrentTask(currentTask + 1);
                setEvaluation(null);
              }}
              className="px-6 py-2 bg-blue-500 text-white rounded font-medium hover:bg-blue-600"
            >
              Next Task →
            </button>
          ) : (
            <button
              onClick={handleComplete}
              className="px-6 py-2 bg-green-500 text-white rounded font-medium hover:bg-green-600"
            >
              Complete Mission ✓
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

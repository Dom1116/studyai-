import React, { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Clock, Book, Award, RefreshCw, TrendingUp, Target, Brain, Zap, Filter, SortAsc, BarChart3, PieChart, Activity, Flame, Trophy, Star, Download, Share2, Search } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';

interface StudyRecord {
  id: string;
  activity_type: string;
  topic: string;
  score: number | null;
  content: any;
  created_at: string;
}

interface Stats {
  total_sessions: number;
  total_hours: number;
  average_score: number;
  best_subjects: string[];
  streak: number;
  recent_improvement: number;
  unique_subjects: number;
  achievements: number;
  most_active_times: { hour: number; count: number }[];
  subject_scores: { [key: string]: number };
  weekly_activity: { date: string; count: number }[];
  monthly_progress: { month: string; sessions: number; avgScore: number }[];
  feature_usage: { [key: string]: number };
  learning_velocity: number;
  consistency_score: number;
}

const calculateStats = (history: StudyRecord[]): Stats => {
  const uniqueSubjects = new Set(history.map(record => record.topic));
  const subjectScores: { [key: string]: { total: number; count: number } } = {};
  const hourCounts: { [key: number]: number } = {};
  const weeklyActivity: { [key: string]: number } = {};
  const monthlyActivity: { [key: string]: { sessions: number; scores: number[] } } = {};
  const featureUsage: { [key: string]: number } = {};
  
  const totalHours = history.reduce((acc, record) => {
    const duration = record.content.duration || 300; // Default 5 minutes
    return acc + duration / 3600;
  }, 0);
  
  // Calculate various metrics
  history.forEach(record => {
    // Subject scores
    if (record.score !== null) {
      if (!subjectScores[record.topic]) {
        subjectScores[record.topic] = { total: 0, count: 0 };
      }
      subjectScores[record.topic].total += record.score;
      subjectScores[record.topic].count += 1;
    }
    
    // Activity by hour
    const hour = new Date(record.created_at).getHours();
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    
    // Weekly activity
    const date = new Date(record.created_at).toISOString().split('T')[0];
    weeklyActivity[date] = (weeklyActivity[date] || 0) + 1;
    
    // Monthly activity
    const month = new Date(record.created_at).toISOString().slice(0, 7);
    if (!monthlyActivity[month]) {
      monthlyActivity[month] = { sessions: 0, scores: [] };
    }
    monthlyActivity[month].sessions += 1;
    if (record.score !== null) {
      monthlyActivity[month].scores.push(record.score);
    }
    
    // Feature usage
    featureUsage[record.activity_type] = (featureUsage[record.activity_type] || 0) + 1;
  });
  
  // Calculate best subjects
  const subjectAverages = Object.entries(subjectScores).map(([subject, data]) => ({
    subject,
    average: data.total / data.count
  })).sort((a, b) => b.average - a.average);
  
  // Calculate current streak
  let currentStreak = 0;
  const today = new Date().toISOString().split('T')[0];
  const dates = Object.keys(weeklyActivity).sort().reverse();
  for (let i = 0; i < dates.length; i++) {
    if (dates[i] === today || i === 0) {
      currentStreak++;
    } else {
      const prevDate = new Date(dates[i - 1]);
      const currDate = new Date(dates[i]);
      const diffDays = Math.floor((prevDate.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) {
        currentStreak++;
      } else {
        break;
      }
    }
  }
  
  // Calculate recent improvement
  const recentScores = history
    .filter(record => record.score !== null)
    .slice(0, 10)
    .map(record => record.score as number);
  const improvement = recentScores.length >= 2 
    ? ((recentScores[0] - recentScores[recentScores.length - 1]) / recentScores[recentScores.length - 1]) * 100
    : 0;
  
  // Calculate achievements
  const achievements = history.reduce((acc, record) => {
    if (record.score === 100 || record.content.streak >= 5) {
      return acc + 1;
    }
    return acc;
  }, 0);

  // Calculate average score
  const scores = history.filter(record => record.score !== null).map(record => record.score as number);
  const averageScore = scores.length > 0 
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0;

  // Calculate learning velocity (sessions per week)
  const weeksActive = Math.max(1, Object.keys(weeklyActivity).length / 7);
  const learningVelocity = Math.round(history.length / weeksActive);

  // Calculate consistency score (how regularly they study)
  const consistencyScore = Math.min(100, Math.round((currentStreak / 30) * 100));

  // Monthly progress
  const monthlyProgress = Object.entries(monthlyActivity)
    .map(([month, data]) => ({
      month,
      sessions: data.sessions,
      avgScore: data.scores.length > 0 
        ? Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length)
        : 0
    }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-6);

  return {
    total_sessions: history.length,
    total_hours: Math.round(totalHours * 10) / 10,
    average_score: averageScore,
    best_subjects: subjectAverages.slice(0, 3).map(s => s.subject),
    streak: currentStreak,
    recent_improvement: Math.round(improvement),
    unique_subjects: uniqueSubjects.size,
    achievements,
    most_active_times: Object.entries(hourCounts)
      .map(([hour, count]) => ({ hour: parseInt(hour), count }))
      .sort((a, b) => b.count - a.count),
    subject_scores: Object.fromEntries(
      Object.entries(subjectScores).map(([subject, data]) => [
        subject,
        Math.round(data.total / data.count)
      ])
    ),
    weekly_activity: Object.entries(weeklyActivity)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-7),
    monthly_progress: monthlyProgress,
    feature_usage: featureUsage,
    learning_velocity: learningVelocity,
    consistency_score: consistencyScore
  };
};

export default function StudyHistory() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState<StudyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<Stats>({
    total_sessions: 0,
    total_hours: 0,
    unique_subjects: 0,
    achievements: 0,
    average_score: 0,
    best_subjects: [],
    streak: 0,
    recent_improvement: 0,
    most_active_times: [],
    subject_scores: {},
    weekly_activity: [],
    monthly_progress: [],
    feature_usage: {},
    learning_velocity: 0,
    consistency_score: 0
  });
  const [filterType, setFilterType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date' | 'score' | 'topic'>('date');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'list' | 'analytics'>('analytics');

  // Cost estimation based on usage
  const estimateUserCost = (history: StudyRecord[]) => {
    const costPerFeature = {
      'make-quiz': 0.008,
      'make-flashcards': 0.008,
      'academic-summarizer': 0.03,
      'make-essay': 0.05,
      'ai-grader': 0.02,
      'math-study': 0.008,
      'learn': 0.015,
      'record-lecture': 0.40, // Per hour average
      'ai-assistant': 0.01
    };

    return history.reduce((total, record) => {
      const featureCost = costPerFeature[record.activity_type as keyof typeof costPerFeature] || 0.01;
      return total + featureCost;
    }, 0);
  };

  const userMonthlyCost = estimateUserCost(history.filter(record => {
    const recordDate = new Date(record.created_at);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return recordDate >= thirtyDaysAgo;
  }));
  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const { data, error: fetchError } = await supabase
          .from('study_history')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (fetchError) {
          console.error('Error loading history:', fetchError);
          setError('Failed to load study history');
          return;
        }

        const formattedHistory: StudyRecord[] = (data || []).map((item: any) => ({
          id: item.id,
          activity_type: item.type,
          topic: item.title,
          score: item.content?.score || null,
          content: item.content,
          created_at: item.created_at
        }));

        setHistory(formattedHistory);
        setStats(calculateStats(formattedHistory));
      } catch (err) {
        console.error('Error loading history:', err);
        setError('Failed to load study history');
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [user]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatActivityType = (type: string) => {
    return type.split(/[-_]/).map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const getScoreDisplay = (record: StudyRecord) => {
    if (record.score === null) return 'N/A';
    return `${record.score}%`;
  };

  const getDuration = (record: StudyRecord) => {
    const duration = record.content.duration || 300;
    if (duration < 60) return `${duration}s`;
    if (duration < 3600) return `${Math.round(duration / 60)}m`;
    return `${Math.round(duration / 3600)}h`;
  };

  const handleRetry = (record: StudyRecord) => {
    sessionStorage.setItem('retryActivity', JSON.stringify({
      type: record.activity_type,
      content: record.content,
      topic: record.topic
    }));

    const routeMap: { [key: string]: string } = {
      'make-quiz': '/make-quiz',
      'make-flashcards': '/make-flashcards',
      'spanish-study': '/spanish-study',
      'math-study': '/math-study',
      'ai-grader': '/ai-grader',
      'academic-summarizer': '/academic-summarizer',
      'learn': '/learn'
    };

    const route = routeMap[record.activity_type];
    if (route) {
      navigate(route);
    }
  };

  const isRetryable = (activityType: string) => {
    return [
      'make-quiz',
      'make-flashcards', 
      'spanish-study',
      'math-study',
      'ai-grader',
      'academic-summarizer',
      'learn'
    ].includes(activityType);
  };

  const filteredHistory = history
    .filter(record => {
      if (filterType !== 'all' && record.activity_type !== filterType) return false;
      if (searchTerm && !record.topic.toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'score':
          return (b.score || 0) - (a.score || 0);
        case 'topic':
          return a.topic.localeCompare(b.topic);
        case 'date':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

  const getStreakEmoji = (streak: number) => {
    if (streak >= 30) return '🔥';
    if (streak >= 14) return '⚡';
    if (streak >= 7) return '🌟';
    if (streak >= 3) return '✨';
    return '📚';
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-100';
    if (score >= 80) return 'text-blue-600 bg-blue-100';
    if (score >= 70) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const exportData = () => {
    const dataStr = JSON.stringify(history, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'study-history.json';
    link.click();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                📊 Study Analytics Dashboard
              </h1>
              <p className="text-gray-600 mt-2">Track your learning progress and insights</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('analytics')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'analytics' 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <BarChart3 className="w-4 h-4 mr-2 inline" />
                  Analytics
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                    viewMode === 'list' 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Activity className="w-4 h-4 mr-2 inline" />
                  History
                </button>
              </div>
              <button
                onClick={exportData}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>

          {viewMode === 'analytics' ? (
            <>
              {/* Enhanced Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-blue-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <span className="text-2xl">{getStreakEmoji(stats.streak)}</span>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">{stats.total_sessions}</div>
                  <div className="text-blue-600 font-medium">Study Sessions</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {stats.learning_velocity} sessions/week avg
                  </div>
                </div>

                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 border border-green-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-green-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                      <Clock className="w-6 h-6" />
                    </div>
                    <Flame className="w-6 h-6 text-orange-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">{stats.streak}</div>
                  <div className="text-green-600 font-medium">Day Streak</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {stats.total_hours}h total study time
                  </div>
                </div>

                <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-6 border border-purple-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-purple-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <Trophy className="w-6 h-6 text-yellow-500" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">{stats.average_score}%</div>
                  <div className="text-purple-600 font-medium">Average Score</div>
                  <div className={`text-xs mt-1 ${stats.recent_improvement >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {stats.recent_improvement >= 0 ? '↗' : '↘'} {Math.abs(stats.recent_improvement)}% recent
                  </div>
                </div>

                <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-6 border border-amber-100">
                  <div className="flex items-center justify-between mb-4">
                    <div className="bg-amber-500 w-12 h-12 rounded-xl flex items-center justify-center text-white">
                      <Star className="w-6 h-6" />
                    </div>
                    <div className="text-2xl">{stats.consistency_score >= 80 ? '🏆' : stats.consistency_score >= 60 ? '🥈' : '🥉'}</div>
                  </div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">{stats.consistency_score}%</div>
                  <div className="text-amber-600 font-medium">Consistency</div>
                  <div className="text-xs text-gray-500 mt-1">
                    {stats.unique_subjects} subjects explored
                  </div>
                </div>
              </div>

              {/* Feature Usage Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <PieChart className="w-5 h-5 text-indigo-600" />
                    Feature Usage
                  </h3>
                  <div className="space-y-3">
                    {Object.entries(stats.feature_usage)
                      .sort(([,a], [,b]) => b - a)
                      .slice(0, 6)
                      .map(([feature, count]) => {
                        const percentage = Math.round((count / stats.total_sessions) * 100);
                        return (
                          <div key={feature} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-3 h-3 bg-indigo-500 rounded-full"></div>
                              <span className="text-sm font-medium text-gray-700">
                                {formatActivityType(feature)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <div className="w-20 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-indigo-500 h-2 rounded-full transition-all duration-300"
                                  style={{ width: `${percentage}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-600 w-8">{count}</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-green-600" />
                    Monthly Progress
                  </h3>
                  <div className="space-y-4">
                    {stats.monthly_progress.slice(-4).map((month, index) => (
                      <div key={month.month} className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900">
                            {new Date(month.month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                          </div>
                          <div className="text-sm text-gray-500">{month.sessions} sessions</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${month.avgScore}%` }}
                            ></div>
                          </div>
                          <span className={`text-sm px-2 py-1 rounded-full ${getScoreColor(month.avgScore)}`}>
                            {month.avgScore}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Best Subjects & Study Patterns */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-6 border border-emerald-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-emerald-600" />
                    Top Performing Subjects
                  </h3>
                  <div className="space-y-3">
                    {stats.best_subjects.slice(0, 5).map((subject, index) => (
                      <div key={index} className="flex items-center justify-between bg-white/60 rounded-lg p-3">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                            index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : 'bg-amber-600'
                          }`}>
                            {index + 1}
                          </div>
                          <span className="font-medium text-gray-900">{subject}</span>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(stats.subject_scores[subject])}`}>
                          {stats.subject_scores[subject]}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Brain className="w-5 h-5 text-blue-600" />
                    Study Patterns
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Most Productive Hours:</p>
                      <div className="flex gap-2">
                        {stats.most_active_times.slice(0, 3).map(({ hour, count }, index) => (
                          <span key={index} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                            {hour}:00 ({count})
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Weekly Activity:</p>
                      <div className="flex gap-1 h-12 items-end">
                        {stats.weekly_activity.map((day, index) => {
                          const maxCount = Math.max(...stats.weekly_activity.map(d => d.count));
                          const height = maxCount > 0 ? (day.count / maxCount) * 100 : 0;
                          return (
                            <div
                              key={index}
                              className="flex-1 bg-blue-200 rounded-t hover:bg-blue-300 transition-colors cursor-pointer"
                              style={{ height: `${Math.max(height, 8)}%` }}
                              title={`${day.date}: ${day.count} sessions`}
                            />
                          );
                        })}
                      </div>
                      <div className="flex justify-between text-xs text-gray-500 mt-1">
                        <span>7 days ago</span>
                        <span>Today</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Achievements & Recommendations */}
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-6 border border-purple-100">
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-purple-600" />
                  Insights & Recommendations
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-purple-900 mb-3">🏆 Achievements Unlocked</h4>
                    <ul className="space-y-2 text-sm">
                      {stats.streak >= 7 && (
                        <li className="flex items-center gap-2 text-green-700">
                          <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                          Week Warrior - 7+ day streak!
                        </li>
                      )}
                      {stats.average_score >= 85 && (
                        <li className="flex items-center gap-2 text-blue-700">
                          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          High Achiever - 85%+ average score!
                        </li>
                      )}
                      {stats.total_sessions >= 50 && (
                        <li className="flex items-center gap-2 text-purple-700">
                          <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                          Study Master - 50+ sessions completed!
                        </li>
                      )}
                      {stats.unique_subjects >= 10 && (
                        <li className="flex items-center gap-2 text-orange-700">
                          <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                          Knowledge Explorer - 10+ subjects studied!
                        </li>
                      )}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-purple-900 mb-3">💡 Personalized Tips</h4>
                    <ul className="space-y-2 text-sm text-gray-700">
                      {stats.streak < 3 && (
                        <li>• Try to study daily to build a streak and improve retention</li>
                      )}
                      {stats.average_score < 80 && (
                        <li>• Review past quizzes to identify knowledge gaps</li>
                      )}
                      {stats.unique_subjects < 5 && (
                        <li>• Explore more subjects to broaden your knowledge base</li>
                      )}
                      {stats.most_active_times.length > 0 && (
                        <li>• Your peak study time is {stats.most_active_times[0].hour}:00 - schedule important topics then</li>
                      )}
                      <li>• Consider upgrading to Pro for unlimited access to all features</li>
                    </ul>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* History View */}
              <div className="mb-6 flex flex-col sm:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by topic..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="all">All Activities</option>
                  <option value="make-quiz">Quizzes</option>
                  <option value="make-flashcards">Flashcards</option>
                  <option value="academic-summarizer">Summaries</option>
                  <option value="learn">Learning</option>
                  <option value="math-study">Math Study</option>
                </select>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'date' | 'score' | 'topic')}
                  className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="date">Sort by Date</option>
                  <option value="score">Sort by Score</option>
                  <option value="topic">Sort by Topic</option>
                </select>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
                <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  Recent Activity ({filteredHistory.length} sessions)
                </h2>
                {loading ? (
                  <div className="text-center py-8 text-gray-600">Loading history...</div>
                ) : error ? (
                  <div className="text-center py-8 text-red-600">{error}</div>
                ) : filteredHistory.length === 0 ? (
                  <div className="text-center py-8 text-gray-600">
                    {searchTerm || filterType !== 'all' ? 'No matching sessions found.' : 'No study history yet. Start learning!'}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredHistory.map((record) => (
                      <div
                        key={record.id}
                        className="bg-gradient-to-r from-gray-50 to-indigo-50 p-4 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center space-x-4">
                            <div className="text-gray-500 text-sm font-medium">
                              {formatDate(record.created_at)}
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 flex items-center gap-2">
                                {formatActivityType(record.activity_type)}
                                {record.score !== null && (
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getScoreColor(record.score)}`}>
                                    {record.score}%
                                  </span>
                                )}
                              </div>
                              <div className="text-sm text-gray-600">{record.topic}</div>
                            </div>
                          </div>
                          <div className="flex items-center space-x-4">
                            <div className="text-sm text-gray-500">
                              {getDuration(record)}
                            </div>
                            {isRetryable(record.activity_type) && (
                              <button
                                onClick={() => handleRetry(record)}
                                className="flex items-center gap-2 bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg hover:bg-indigo-200 transition-colors text-sm font-medium"
                              >
                                <RefreshCw className="w-4 h-4" />
                                Retry
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
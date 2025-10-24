import React, { useState, useEffect } from 'react';
import { ArrowLeft, Search, ExternalLink, ChevronDown, ChevronUp, BookOpen, Lightbulb, Target, Users, TrendingUp, Globe, Brain, Zap, Star, Clock, Award, Play, Bookmark, Share2, Download, Filter, SortAsc } from 'lucide-react';
import { Link } from 'react-router-dom';
import { getTopicInformation } from '../lib/openai';
import { useAuth } from '../contexts/AuthContext';
import UsageStatus from '../components/UsageStatus';

interface TopicInfo {
  overview: string;
  keyPoints: string[];
  details: { [subTopic: string]: string };
  examples: string[];
  relatedTopics: string[];
  resources: Array<{ title: string; description: string; url?: string }>;
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  topics: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  estimatedTime: string;
  icon: React.ReactNode;
  color: string;
}

const LEARNING_PATHS: LearningPath[] = [
  {
    id: 'ai-fundamentals',
    title: 'AI & Machine Learning Fundamentals',
    description: 'Complete guide from basic concepts to advanced applications',
    topics: ['Artificial Intelligence Basics', 'Machine Learning Algorithms', 'Neural Networks', 'Deep Learning', 'AI Ethics'],
    difficulty: 'beginner',
    estimatedTime: '8-10 hours',
    icon: <Brain className="w-6 h-6" />,
    color: 'from-purple-500 to-indigo-600'
  },
  {
    id: 'data-science',
    title: 'Data Science Mastery',
    description: 'Learn to analyze, visualize, and interpret data effectively',
    topics: ['Statistics Fundamentals', 'Data Visualization', 'Python for Data Science', 'Statistical Analysis', 'Predictive Modeling'],
    difficulty: 'intermediate',
    estimatedTime: '12-15 hours',
    icon: <TrendingUp className="w-6 h-6" />,
    color: 'from-blue-500 to-cyan-600'
  },
  {
    id: 'climate-science',
    title: 'Climate Science & Sustainability',
    description: 'Understand climate change and sustainable solutions',
    topics: ['Climate Change Basics', 'Renewable Energy', 'Carbon Footprint', 'Sustainable Development', 'Environmental Policy'],
    difficulty: 'beginner',
    estimatedTime: '6-8 hours',
    icon: <Globe className="w-6 h-6" />,
    color: 'from-green-500 to-emerald-600'
  },
  {
    id: 'quantum-physics',
    title: 'Quantum Physics Journey',
    description: 'Explore the fascinating world of quantum mechanics',
    topics: ['Quantum Mechanics Basics', 'Wave-Particle Duality', 'Quantum Entanglement', 'Quantum Computing', 'Applications'],
    difficulty: 'advanced',
    estimatedTime: '15-20 hours',
    icon: <Zap className="w-6 h-6" />,
    color: 'from-yellow-500 to-orange-600'
  }
];

const POPULAR_TOPICS = [
  { name: 'Artificial Intelligence', icon: <Brain className="w-5 h-5" />, color: 'bg-purple-500', category: 'Technology', trending: true },
  { name: 'Climate Change', icon: <Globe className="w-5 h-5" />, color: 'bg-green-500', category: 'Science', trending: true },
  { name: 'Quantum Physics', icon: <Zap className="w-5 h-5" />, color: 'bg-blue-500', category: 'Science', trending: false },
  { name: 'Machine Learning', icon: <TrendingUp className="w-5 h-5" />, color: 'bg-indigo-500', category: 'Technology', trending: true },
  { name: 'Renewable Energy', icon: <Lightbulb className="w-5 h-5" />, color: 'bg-yellow-500', category: 'Science', trending: false },
  { name: 'Space Exploration', icon: <Target className="w-5 h-5" />, color: 'bg-red-500', category: 'Science', trending: false },
  { name: 'Blockchain Technology', icon: <Brain className="w-5 h-5" />, color: 'bg-cyan-500', category: 'Technology', trending: true },
  { name: 'Biotechnology', icon: <Lightbulb className="w-5 h-5" />, color: 'bg-pink-500', category: 'Science', trending: false },
];

const SUBJECT_CATEGORIES = [
  { 
    name: 'Science', 
    topics: ['Biology', 'Chemistry', 'Physics', 'Environmental Science', 'Astronomy', 'Genetics'],
    icon: <Target className="w-5 h-5" />,
    color: 'from-emerald-500 to-teal-600'
  },
  { 
    name: 'Technology', 
    topics: ['Computer Science', 'Data Science', 'Cybersecurity', 'Robotics', 'Web Development', 'Mobile Apps'],
    icon: <Brain className="w-5 h-5" />,
    color: 'from-blue-500 to-indigo-600'
  },
  { 
    name: 'History', 
    topics: ['World War II', 'Ancient Rome', 'Renaissance', 'Industrial Revolution', 'Cold War', 'Medieval Times'],
    icon: <BookOpen className="w-5 h-5" />,
    color: 'from-amber-500 to-orange-600'
  },
  { 
    name: 'Literature', 
    topics: ['Shakespeare', 'Poetry Analysis', 'Modern Literature', 'Creative Writing', 'Literary Theory', 'World Literature'],
    icon: <BookOpen className="w-5 h-5" />,
    color: 'from-purple-500 to-pink-600'
  },
  { 
    name: 'Mathematics', 
    topics: ['Calculus', 'Statistics', 'Linear Algebra', 'Discrete Math', 'Number Theory', 'Geometry'],
    icon: <Target className="w-5 h-5" />,
    color: 'from-red-500 to-rose-600'
  },
  { 
    name: 'Social Sciences', 
    topics: ['Psychology', 'Sociology', 'Economics', 'Political Science', 'Anthropology', 'Philosophy'],
    icon: <Users className="w-5 h-5" />,
    color: 'from-teal-500 to-cyan-600'
  },
];

export default function Learn() {
  const { trackProgress } = useAuth();
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topicInfo, setTopicInfo] = useState<TopicInfo | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['overview']));
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);
  const [bookmarkedTopics, setBookmarkedTopics] = useState<string[]>([]);
  const [filterTrending, setFilterTrending] = useState(false);
  const [currentLearningPath, setCurrentLearningPath] = useState<LearningPath | null>(null);
  const [completedTopics, setCompletedTopics] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Load search history and bookmarks from localStorage
    const history = JSON.parse(localStorage.getItem('search_history') || '[]');
    const bookmarks = JSON.parse(localStorage.getItem('bookmarked_topics') || '[]');
    const completed = JSON.parse(localStorage.getItem('completed_topics') || '[]');
    setSearchHistory(history);
    setBookmarkedTopics(bookmarks);
    setCompletedTopics(new Set(completed));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    
    setLoading(true);
    setError(null);
    try {
      const info = await getTopicInformation(topic);
      setTopicInfo(info);
      setExpandedSections(new Set(['overview']));
      
      // Add to search history
      const newHistory = [topic, ...searchHistory.filter(h => h !== topic)].slice(0, 10);
      setSearchHistory(newHistory);
      localStorage.setItem('search_history', JSON.stringify(newHistory));
      
      // Track progress
      await trackProgress('learn', null, { topic, timestamp: Date.now() });
      
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to fetch topic information');
    }
    setLoading(false);
  };

  const handleTopicClick = (topicName: string) => {
    setTopic(topicName);
    const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
    handleSubmit(fakeEvent);
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  const toggleBookmark = (topicName: string) => {
    const newBookmarks = bookmarkedTopics.includes(topicName)
      ? bookmarkedTopics.filter(b => b !== topicName)
      : [...bookmarkedTopics, topicName];
    setBookmarkedTopics(newBookmarks);
    localStorage.setItem('bookmarked_topics', JSON.stringify(newBookmarks));
  };

  const markTopicComplete = (topicName: string) => {
    const newCompleted = new Set(completedTopics);
    newCompleted.add(topicName);
    setCompletedTopics(newCompleted);
    localStorage.setItem('completed_topics', JSON.stringify([...newCompleted]));
  };

  const startLearningPath = (path: LearningPath) => {
    setCurrentLearningPath(path);
    handleTopicClick(path.topics[0]);
  };

  const filteredTopics = filterTrending 
    ? POPULAR_TOPICS.filter(topic => topic.trending)
    : POPULAR_TOPICS;

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-800';
      case 'intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">
              🎓 AI-Powered Learning Hub
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore any topic with comprehensive AI-generated explanations, structured learning paths, and personalized progress tracking
            </p>
          </div>
          
          <UsageStatus feature="learn" />
          
          {/* Enhanced Search Form */}
          <form onSubmit={handleSubmit} className="mb-8">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder="Enter any topic you want to learn about..."
                  className="w-full px-6 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg bg-white/90 backdrop-blur-sm shadow-sm pr-12"
                  required
                />
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-xl font-medium hover:opacity-90 transition-all duration-300 disabled:opacity-50 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                {loading ? 'Exploring...' : 'Explore Topic'}
              </button>
            </div>
            
            {/* Search History */}
            {searchHistory.length > 0 && !topicInfo && (
              <div className="mt-4">
                <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  Recent Searches
                </h3>
                <div className="flex flex-wrap gap-2">
                  {searchHistory.slice(0, 5).map((historyTopic, index) => (
                    <button
                      key={index}
                      onClick={() => handleTopicClick(historyTopic)}
                      className="bg-gray-100 hover:bg-indigo-100 text-gray-700 hover:text-indigo-700 px-3 py-1 rounded-full text-sm transition-colors"
                    >
                      {historyTopic}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </form>

          {/* Learning Paths */}
          {!topicInfo && (
            <div className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <Star className="w-6 h-6 text-indigo-600" />
                  Structured Learning Paths
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {LEARNING_PATHS.map((path) => (
                  <div
                    key={path.id}
                    className="group bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className={`bg-gradient-to-r ${path.color} text-white w-12 h-12 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        {path.icon}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(path.difficulty)}`}>
                          {path.difficulty}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {path.estimatedTime}
                        </span>
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">{path.title}</h3>
                    <p className="text-gray-600 mb-4 text-sm">{path.description}</p>
                    <div className="mb-4">
                      <p className="text-xs font-medium text-gray-700 mb-2">Learning Topics:</p>
                      <div className="flex flex-wrap gap-1">
                        {path.topics.slice(0, 3).map((pathTopic, index) => (
                          <span key={index} className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                            {pathTopic}
                          </span>
                        ))}
                        {path.topics.length > 3 && (
                          <span className="text-xs text-gray-500">+{path.topics.length - 3} more</span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => startLearningPath(path)}
                      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 rounded-lg font-medium hover:opacity-90 transition-all duration-300 flex items-center justify-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      Start Learning Path
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Enhanced Popular Topics */}
          {!topicInfo && (
            <div className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                  <TrendingUp className="w-6 h-6 text-indigo-600" />
                  Popular Topics
                </h2>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => setFilterTrending(!filterTrending)}
                    className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      filterTrending 
                        ? 'bg-indigo-100 text-indigo-700' 
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Filter className="w-4 h-4" />
                    {filterTrending ? 'Show All' : 'Trending Only'}
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {filteredTopics.map((popularTopic, index) => (
                  <div key={index} className="relative">
                    <button
                      onClick={() => handleTopicClick(popularTopic.name)}
                      className="group bg-white/90 backdrop-blur-sm rounded-xl p-4 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100 w-full"
                    >
                      {popularTopic.trending && (
                        <div className="absolute -top-2 -right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-bold">
                          🔥 Hot
                        </div>
                      )}
                      <div className={`${popularTopic.color} text-white w-10 h-10 rounded-lg flex items-center justify-center mb-3 mx-auto group-hover:scale-110 transition-transform`}>
                        {popularTopic.icon}
                      </div>
                      <h3 className="font-medium text-gray-900 text-center text-sm">{popularTopic.name}</h3>
                      <p className="text-xs text-gray-500 text-center mt-1">{popularTopic.category}</p>
                    </button>
                    <button
                      onClick={() => toggleBookmark(popularTopic.name)}
                      className={`absolute top-2 right-2 p-1 rounded-full transition-colors ${
                        bookmarkedTopics.includes(popularTopic.name)
                          ? 'text-yellow-500 hover:text-yellow-600'
                          : 'text-gray-400 hover:text-yellow-500'
                      }`}
                    >
                      <Bookmark className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Enhanced Subject Categories */}
          {!topicInfo && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-indigo-600" />
                Browse by Subject
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {SUBJECT_CATEGORIES.map((category, index) => (
                  <div key={index} className="bg-white/90 backdrop-blur-sm rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`bg-gradient-to-r ${category.color} text-white w-10 h-10 rounded-lg flex items-center justify-center`}>
                        {category.icon}
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {category.topics.map((categoryTopic, topicIndex) => (
                        <button
                          key={topicIndex}
                          onClick={() => handleTopicClick(categoryTopic)}
                          className={`text-left px-3 py-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors text-sm flex items-center justify-between ${
                            completedTopics.has(categoryTopic) ? 'bg-green-50 text-green-700' : ''
                          }`}
                        >
                          <span>{categoryTopic}</span>
                          {completedTopics.has(categoryTopic) && (
                            <Award className="w-3 h-3 text-green-500" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Bookmarked Topics */}
          {bookmarkedTopics.length > 0 && !topicInfo && (
            <div className="mb-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Bookmark className="w-6 h-6 text-yellow-500" />
                Your Bookmarks
              </h2>
              <div className="flex flex-wrap gap-3">
                {bookmarkedTopics.map((bookmarkedTopic, index) => (
                  <button
                    key={index}
                    onClick={() => handleTopicClick(bookmarkedTopic)}
                    className="bg-yellow-50 hover:bg-yellow-100 text-yellow-800 px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2"
                  >
                    <Bookmark className="w-4 h-4" />
                    {bookmarkedTopic}
                  </button>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}
          
          {topicInfo && (
            <div className="space-y-6">
              {/* Topic Header with Actions */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-6 shadow-lg">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="bg-indigo-100 p-2 rounded-lg">
                      <Lightbulb className="w-6 h-6 text-indigo-600" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
                        {topic}
                      </h2>
                      <div className="flex items-center gap-4 mt-2">
                        <button
                          onClick={() => toggleBookmark(topic)}
                          className={`flex items-center gap-1 text-sm font-medium transition-colors ${
                            bookmarkedTopics.includes(topic)
                              ? 'text-yellow-600 hover:text-yellow-700'
                              : 'text-gray-600 hover:text-yellow-600'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" />
                          {bookmarkedTopics.includes(topic) ? 'Bookmarked' : 'Bookmark'}
                        </button>
                        <button
                          onClick={() => markTopicComplete(topic)}
                          className={`flex items-center gap-1 text-sm font-medium transition-colors ${
                            completedTopics.has(topic)
                              ? 'text-green-600'
                              : 'text-gray-600 hover:text-green-600'
                          }`}
                          disabled={completedTopics.has(topic)}
                        >
                          <Award className="w-4 h-4" />
                          {completedTopics.has(topic) ? 'Completed' : 'Mark Complete'}
                        </button>
                        <button
                          onClick={() => navigator.share?.({ title: topic, text: topicInfo.overview, url: window.location.href })}
                          className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-indigo-600 transition-colors"
                        >
                          <Share2 className="w-4 h-4" />
                          Share
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
                <p className="text-lg text-gray-700 leading-relaxed">{topicInfo.overview}</p>
              </div>

              {/* Rest of the existing topic info sections... */}
              {/* Interactive Sections */}
              <div className="grid gap-6">
                {/* Key Points */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
                  <button
                    onClick={() => toggleSection('keyPoints')}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-emerald-100 p-2 rounded-lg">
                        <Target className="w-5 h-5 text-emerald-600" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">Key Points</h3>
                    </div>
                    {expandedSections.has('keyPoints') ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                  {expandedSections.has('keyPoints') && (
                    <div className="px-6 py-4 border-t border-gray-100">
                      <div className="grid gap-3">
                        {topicInfo.keyPoints.map((point, index) => (
                          <div key={index} className="flex items-start gap-3 p-3 bg-emerald-50 rounded-lg">
                            <div className="w-6 h-6 bg-emerald-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0 mt-0.5">
                              {index + 1}
                            </div>
                            <p className="text-gray-700">{point}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Detailed Explanation */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
                  <button
                    onClick={() => toggleSection('details')}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <BookOpen className="w-5 h-5 text-blue-600" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">Detailed Explanation</h3>
                    </div>
                    {expandedSections.has('details') ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                  {expandedSections.has('details') && (
                    <div className="px-6 py-4 border-t border-gray-100">
                      <div className="space-y-6">
                        {Object.entries(topicInfo.details).map(([subTopic, content], index) => (
                          <div key={index} className="bg-blue-50 rounded-lg p-4">
                            <h4 className="font-semibold text-blue-900 mb-3 text-lg">{subTopic}</h4>
                            <p className="text-gray-700 leading-relaxed">{content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Examples */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
                  <button
                    onClick={() => toggleSection('examples')}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-amber-100 p-2 rounded-lg">
                        <Lightbulb className="w-5 h-5 text-amber-600" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">Real-World Examples</h3>
                    </div>
                    {expandedSections.has('examples') ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                  {expandedSections.has('examples') && (
                    <div className="px-6 py-4 border-t border-gray-100">
                      <div className="grid gap-4">
                        {topicInfo.examples.map((example, index) => (
                          <div key={index} className="bg-amber-50 rounded-lg p-4 border-l-4 border-amber-400">
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 bg-amber-500 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                                {index + 1}
                              </div>
                              <p className="text-gray-700">{example}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Resources */}
                <div className="bg-white/90 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
                  <button
                    onClick={() => toggleSection('resources')}
                    className="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-purple-100 p-2 rounded-lg">
                        <ExternalLink className="w-5 h-5 text-purple-600" />
                      </div>
                      <h3 className="text-lg font-bold text-gray-900">Additional Resources</h3>
                    </div>
                    {expandedSections.has('resources') ? (
                      <ChevronUp className="w-5 h-5 text-gray-500" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-500" />
                    )}
                  </button>
                  {expandedSections.has('resources') && (
                    <div className="px-6 py-4 border-t border-gray-100">
                      <div className="grid gap-4">
                        {topicInfo.resources.map((resource, index) => (
                          <div key={index} className="bg-purple-50 rounded-lg p-4 hover:bg-purple-100 transition-colors">
                            <h4 className="font-semibold text-purple-900 mb-2">{resource.title}</h4>
                            <p className="text-gray-700 text-sm mb-3">{resource.description}</p>
                            {resource.url && (
                              <a
                                href={resource.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-purple-600 hover:text-purple-500 text-sm inline-flex items-center gap-1 font-medium"
                              >
                                Visit Resource
                                <ExternalLink className="w-4 h-4" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Related Topics */}
              <div className="bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl p-6 shadow-lg">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-indigo-600" />
                  Explore Related Topics
                </h3>
                <div className="flex flex-wrap gap-3">
                  {topicInfo.relatedTopics.map((relatedTopic, index) => (
                    <button
                      key={index}
                      onClick={() => handleTopicClick(relatedTopic)}
                      className="bg-white px-4 py-2 rounded-full text-sm font-medium text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                    >
                      {relatedTopic}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 justify-center pt-6">
                <button
                  onClick={() => setTopicInfo(null)}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  Explore Another Topic
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
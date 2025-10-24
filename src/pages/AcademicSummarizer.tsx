import React, { useState, useEffect } from 'react';
import { summarizeText, fetchAndSummarizeUrl } from '../lib/openai';
import { ArrowLeft, Link as LinkIcon, FileText, Lightbulb, Target, Scale, Sparkles, BookOpen, Brain, TrendingUp, AlertCircle, CheckCircle, Users, Globe, Search, ChevronDown, ChevronUp, StickyNote, Plus, X, Clock, Star, Bookmark, Tag, Filter, Download, Share2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { saveToHistory } from '../lib/history';
import UsageStatus from '../components/UsageStatus';

interface SummaryData {
  executiveSummary: string;
  detailedSummary: string;
  keyFindings: Array<{
    finding: string;
    significance: string;
    evidence: string;
    confidence: string;
    implications: string;
    limitations: string;
    relatedFindings: string;
  }>;
  methodology: {
    approach: string;
    dataSource: string;
    limitations: string;
    reliability: string;
    strengths: string;
    alternatives: string;
    replication: string;
  };
  keyTerms: Array<{
    term: string;
    definition: string;
    context: string;
    relatedConcepts: string[];
    etymology: string;
    controversies: string;
    applications: string;
  }>;
  arguments: Array<{
    position: string;
    support: string;
    counterarguments: string;
    strength: string;
    assumptions: string;
    logicalStructure: string;
    empiricalSupport: string;
    gaps: string;
  }>;
  implications: {
    theoretical: string;
    practical: string;
    future: string;
    policy: string;
    societal: string;
    ethical: string;
    economic: string;
    technological: string;
  };
  criticalAnalysis: {
    strengths: Array<{
      aspect: string;
      explanation: string;
      impact: string;
      comparison: string;
    }>;
    weaknesses: Array<{
      aspect: string;
      explanation: string;
      impact: string;
      suggestions: string;
    }>;
    biases: string;
    gaps: string;
    assumptions: string;
    validity: string;
    reliability: string;
    generalizability: string;
  };
  contextualBackground: {
    historicalContext: string;
    currentDebate: string;
    keyAuthors: string;
    relatedWorks: string;
    paradigmShifts: string;
    controversies: string;
    emergingTrends: string;
    interdisciplinary: string;
  };
  dataAndEvidence: Array<{
    type: string;
    description: string;
    reliability: string;
    source: string;
    quality: string;
    relevance: string;
    sufficiency: string;
    triangulation: string;
  }>;
  questions: Array<{
    question: string;
    type: string;
    difficulty: string;
    purpose: string;
    keywords: string;
    followUp: string;
  }>;
  connections: {
    disciplines: string;
    realWorld: string;
    currentEvents: string;
    globalPerspective: string;
    historicalParallels: string;
    futureImplications: string;
  };
  studyGuide: {
    mainConcepts: string;
    reviewQuestions: string;
    practiceApplications: string;
    furtherReading: string;
    studyStrategies: string;
    commonMisconceptions: string;
    assessmentCriteria: string;
    prerequisites: string;
  };
  noteWorthyInsights: Array<{
    insight: string;
    significance: string;
    implications: string;
    evidence: string;
  }>;
}

interface Note {
  id: string;
  text: string;
  timestamp: number;
  type: 'insight' | 'question' | 'important' | 'connection';
  section?: string;
  tags: string[];
  createdAt: number;
}

interface BookmarkSection {
  id: string;
  title: string;
  content: string;
  importance: 'high' | 'medium' | 'low';
  timestamp: number;
}

export default function AcademicSummarizer() {
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['executive', 'detailed']));
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [noteType, setNoteType] = useState<'insight' | 'question' | 'important' | 'connection'>('insight');
  const [bookmarks, setBookmarks] = useState<BookmarkSection[]>([]);
  const [showNotesPanel, setShowNotesPanel] = useState(false);
  const [noteFilter, setNoteFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Check for retry data on component mount
  useEffect(() => {
    const retryData = sessionStorage.getItem('retryActivity');
    if (retryData) {
      const { content } = JSON.parse(retryData);
      if (content.text) {
        setText(content.text);
      }
      if (content.url) {
        setUrl(content.url);
      }
      sessionStorage.removeItem('retryActivity');
    }
  }, []);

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

  const addNote = (text: string, type: Note['type'] = 'insight', section?: string) => {
    const note: Note = {
      id: Date.now().toString(),
      text: text.trim(),
      timestamp: Date.now(),
      type,
      section,
      tags: extractTags(text),
      createdAt: Date.now()
    };
    
    setNotes(prev => [note, ...prev]);
    setNewNote('');
  };

  const removeNote = (noteId: string) => {
    setNotes(prev => prev.filter(note => note.id !== noteId));
  };

  const extractTags = (text: string): string[] => {
    const words = text.toLowerCase().split(/\s+/);
    const commonWords = ['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'can', 'this', 'that', 'these', 'those'];
    
    return words
      .filter(word => word.length > 3 && !commonWords.includes(word))
      .slice(0, 3);
  };

  const bookmarkSection = (title: string, content: string, importance: BookmarkSection['importance'] = 'medium') => {
    const bookmark: BookmarkSection = {
      id: Date.now().toString(),
      title,
      content: content.substring(0, 200) + (content.length > 200 ? '...' : ''),
      importance,
      timestamp: Date.now()
    };
    
    setBookmarks(prev => [bookmark, ...prev]);
  };

  const removeBookmark = (bookmarkId: string) => {
    setBookmarks(prev => prev.filter(bookmark => bookmark.id !== bookmarkId));
  };

  const filteredNotes = notes.filter(note => {
    const matchesFilter = noteFilter === 'all' || note.type === noteFilter;
    const matchesSearch = searchTerm === '' || 
      note.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.tags.some(tag => tag.includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const exportNotes = () => {
    const exportData = {
      notes,
      bookmarks,
      summary: summaryData?.executiveSummary,
      url: url || 'Custom Text',
      exportedAt: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url_obj = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url_obj;
    link.download = `academic-notes-${Date.now()}.json`;
    link.click();
  };

  const generateAutoNotes = (data: SummaryData) => {
    // Auto-generate notes from key findings
    data.keyFindings?.forEach((finding, index) => {
      if (finding.confidence === 'high') {
        addNote(`Key Finding: ${finding.finding}`, 'important', 'Key Findings');
      }
    });

    // Auto-generate questions from study questions
    data.questions?.slice(0, 3).forEach((q, index) => {
      addNote(q.question, 'question', 'Study Questions');
    });

    // Auto-generate insights from implications
    if (data.implications?.practical) {
      addNote(`Practical Application: ${data.implications.practical.substring(0, 150)}...`, 'insight', 'Implications');
    }

    // Auto-generate insights from noteworthy insights
    data.noteWorthyInsights?.slice(0, 2).forEach((insight, index) => {
      addNote(`Notable Insight: ${insight.insight}`, 'insight', 'Noteworthy Insights');
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSummaryData(null);

    if (!url && !text) {
      setError('Please enter either a URL or text to summarize');
      setLoading(false);
      return;
    }

    try {
      const result = url
        ? await fetchAndSummarizeUrl(url)
        : await summarizeText(text);
      
      if (result) {
        setSummaryData(result);
        
        // Auto-generate notes from the analysis
        generateAutoNotes(result);
        
        // Save to history
        await saveToHistory('academic-summarizer', url || 'Custom Text', null, {
          text,
          url,
          summary: result,
          startTime: Date.now(),
          notes: notes.length,
          bookmarks: bookmarks.length
        });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred while processing your request';
      console.error('Summarizer error:', message);
      setError(message);
      setSummaryData(null);
    }
    setLoading(false);
  };

  const getConfidenceColor = (confidence: string) => {
    switch (confidence.toLowerCase()) {
      case 'high': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'beginner': return 'text-green-600 bg-green-100';
      case 'intermediate': return 'text-yellow-600 bg-yellow-100';
      case 'advanced': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const SectionHeader = ({ id, title, icon, isExpanded, onToggle }: {
    id: string;
    title: string;
    icon: React.ReactNode;
    isExpanded: boolean;
    onToggle: () => void;
  }) => (
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-t-xl hover:from-indigo-100 hover:to-purple-100 transition-all duration-200"
    >
      <div className="flex items-center gap-3">
        <div className="bg-indigo-100 p-2 rounded-lg">
          {icon}
        </div>
        <h3 className="text-lg font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600">
          {title}
        </h3>
      </div>
      {isExpanded ? (
        <ChevronUp className="w-5 h-5 text-indigo-600" />
      ) : (
        <ChevronDown className="w-5 h-5 text-indigo-600" />
      )}
    </button>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Enhanced Academic Summarizer</h1>
          
          <UsageStatus feature="academic-summarizer" />
          <UsageStatus feature="academic-summarizer" showCostWarning={true} />
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
                Enter URL to summarize
              </label>
              <p className="text-sm text-gray-500 mb-2">
                Supports web pages and YouTube videos with English captions
              </p>
              <input
                type="url"
                id="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setText(''); // Clear text when URL is entered
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                placeholder="https://example.com/article or https://youtube.com/watch?v=..."
              />
            </div>
            
            <div className="text-center text-gray-500">- OR -</div>
            
            <div>
              <label htmlFor="text" className="block text-sm font-medium text-gray-700 mb-2">
                Enter your academic text
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  setUrl(''); // Clear URL when text is entered
                }}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-48"
                placeholder="Paste your academic text here for comprehensive analysis..."
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-150 disabled:opacity-50"
            >
              {loading ? 'Analyzing Content...' : 'Generate Comprehensive Analysis'}
            </button>
          </form>

          {/* Notes Panel Toggle */}
          <div className="mt-8 flex justify-between items-center">
            <button
              onClick={() => setShowNotesPanel(!showNotesPanel)}
              className="flex items-center gap-2 bg-indigo-100 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-200 transition-colors"
            >
              <StickyNote className="w-5 h-5" />
              {showNotesPanel ? 'Hide Notes Panel' : 'Show Notes Panel'}
              <span className="bg-indigo-200 text-indigo-800 px-2 py-1 rounded-full text-xs">
                {notes.length}
              </span>
            </button>
            
            {notes.length > 0 && (
              <div className="flex gap-2">
                <button
                  onClick={exportNotes}
                  className="flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export Notes
                </button>
                <button
                  onClick={() => navigator.share?.({ 
                    title: 'Academic Analysis Notes', 
                    text: notes.map(n => n.text).join('\n\n'),
                    url: window.location.href 
                  })}
                  className="flex items-center gap-2 bg-blue-100 text-blue-700 px-4 py-2 rounded-lg hover:bg-blue-200 transition-colors"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </div>
            )}
          </div>

          {/* Cost Optimization Notice */}
          <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-sm text-green-800">
              💰 <strong>Cost Optimized:</strong> Get AI-powered analysis of academic texts with cost-effective processing (85% cheaper than before!)
            </p>
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-3 max-w-md mx-auto">
              <p className="text-sm text-green-800">
                💰 <strong>Cost Optimized:</strong> Now using GPT-4o-mini for 85% cost savings while maintaining quality!
              </p>
            </div>
          </div>

          {/* Notes Panel */}
          {showNotesPanel && (
            <div className="mt-6 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 shadow-md">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <StickyNote className="w-5 h-5" />
                Smart Notes & Insights
              </h3>
              
              {/* Add Note Form */}
              <div className="mb-6 bg-white rounded-lg p-4 shadow-sm">
                <div className="flex gap-2 mb-3">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add your insight, question, or important note..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    onKeyPress={(e) => e.key === 'Enter' && newNote.trim() && addNote(newNote, noteType)}
                  />
                  <select
                    value={noteType}
                    onChange={(e) => setNoteType(e.target.value as Note['type'])}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="insight">💡 Insight</option>
                    <option value="question">❓ Question</option>
                    <option value="important">⭐ Important</option>
                    <option value="connection">🔗 Connection</option>
                  </select>
                  <button
                    onClick={() => newNote.trim() && addNote(newNote, noteType)}
                    disabled={!newNote.trim()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>
              </div>

              {/* Notes Filters */}
              <div className="mb-4 flex gap-4 items-center">
                <div className="flex gap-2">
                  <select
                    value={noteFilter}
                    onChange={(e) => setNoteFilter(e.target.value)}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  >
                    <option value="all">All Notes</option>
                    <option value="insight">💡 Insights</option>
                    <option value="question">❓ Questions</option>
                    <option value="important">⭐ Important</option>
                    <option value="connection">🔗 Connections</option>
                  </select>
                </div>
                <div className="flex-1">
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search notes and tags..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Notes List */}
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {filteredNotes.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {notes.length === 0 
                      ? "No notes yet. Start analyzing content to auto-generate insights!"
                      : "No notes match your current filter."
                    }
                  </div>
                ) : (
                  filteredNotes.map((note) => (
                    <div
                      key={note.id}
                      className={`p-4 rounded-lg border-l-4 ${
                        note.type === 'important' 
                          ? 'bg-amber-50 border-amber-500'
                          : note.type === 'question'
                          ? 'bg-purple-50 border-purple-500'
                          : note.type === 'connection'
                          ? 'bg-green-50 border-green-500'
                          : 'bg-blue-50 border-blue-500'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-sm">
                              {note.type === 'important' ? '⭐' : 
                               note.type === 'question' ? '❓' :
                               note.type === 'connection' ? '🔗' : '💡'}
                            </span>
                            <span className="text-xs text-gray-500">
                              {new Date(note.timestamp).toLocaleTimeString()}
                            </span>
                            {note.section && (
                              <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded-full">
                                {note.section}
                              </span>
                            )}
                          </div>
                          <p className="text-gray-700 mb-2">{note.text}</p>
                          {note.tags.length > 0 && (
                            <div className="flex gap-1">
                              {note.tags.map((tag, index) => (
                                <span key={index} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full">
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <button
                          onClick={() => removeNote(note.id)}
                          className="text-gray-400 hover:text-red-500 ml-2"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {summaryData && (
            <div className="mt-12 space-y-6">
              {/* Executive Summary */}
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl shadow-lg overflow-hidden">
                <SectionHeader
                  id="executive"
                  title="Executive Summary"
                  icon={<Sparkles className="w-6 h-6 text-indigo-600" />}
                  isExpanded={expandedSections.has('executive')}
                  onToggle={() => toggleSection('executive')}
                />
                {expandedSections.has('executive') && (
                  <div className="p-6 bg-white/80 backdrop-blur-sm">
                    <p className="text-lg text-gray-700 leading-relaxed">{summaryData.executiveSummary}</p>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => bookmarkSection('Executive Summary', summaryData.executiveSummary, 'high')}
                        className="text-sm bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full hover:bg-yellow-200 transition-colors flex items-center gap-1"
                      >
                        <Bookmark className="w-3 h-3" />
                        Bookmark
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Detailed Summary */}
              <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl shadow-lg overflow-hidden">
                <SectionHeader
                  id="detailed"
                  title="Detailed Analysis"
                  icon={<FileText className="w-6 h-6 text-emerald-600" />}
                  isExpanded={expandedSections.has('detailed')}
                  onToggle={() => toggleSection('detailed')}
                />
                {expandedSections.has('detailed') && (
                  <div className="p-6 bg-white/80 backdrop-blur-sm">
                    <div className="prose prose-lg max-w-none text-gray-700">
                      {summaryData.detailedSummary.split('\n\n').map((paragraph, index) => (
                        <p key={index} className="mb-4">{paragraph}</p>
                      ))}
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() => bookmarkSection('Detailed Analysis', summaryData.detailedSummary, 'high')}
                        className="text-sm bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full hover:bg-yellow-200 transition-colors flex items-center gap-1"
                      >
                        <Bookmark className="w-3 h-3" />
                        Bookmark
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Noteworthy Insights */}
              {summaryData.noteWorthyInsights && summaryData.noteWorthyInsights.length > 0 && (
                <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="insights"
                    title="Noteworthy Insights"
                    icon={<Lightbulb className="w-6 h-6 text-yellow-600" />}
                    isExpanded={expandedSections.has('insights')}
                    onToggle={() => toggleSection('insights')}
                  />
                  {expandedSections.has('insights') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-6">
                        {summaryData.noteWorthyInsights.map((insight, index) => (
                          <div key={index} className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-yellow-400">
                            <h4 className="text-lg font-semibold text-gray-900 mb-3">{insight.insight}</h4>
                            <p className="text-gray-700 mb-3"><strong>Significance:</strong> {insight.significance}</p>
                            <p className="text-gray-700 mb-3"><strong>Implications:</strong> {insight.implications}</p>
                            <p className="text-gray-600"><strong>Evidence:</strong> {insight.evidence}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Key Findings */}
              {summaryData.keyFindings && summaryData.keyFindings.length > 0 && (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="findings"
                    title="Key Findings"
                    icon={<Target className="w-6 h-6 text-amber-600" />}
                    isExpanded={expandedSections.has('findings')}
                    onToggle={() => toggleSection('findings')}
                  />
                  {expandedSections.has('findings') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-6">
                        {summaryData.keyFindings.map((finding, index) => (
                          <div key={index} className="bg-white rounded-lg p-6 shadow-sm border-l-4 border-amber-400">
                            <div className="flex items-start justify-between mb-3">
                              <h4 className="text-lg font-semibold text-gray-900">{finding.finding}</h4>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium ${getConfidenceColor(finding.confidence)}`}>
                                {finding.confidence} confidence
                              </span>
                            </div>
                            <p className="text-gray-700 mb-3"><strong>Significance:</strong> {finding.significance}</p>
                            <p className="text-gray-600 mb-3"><strong>Evidence:</strong> {finding.evidence}</p>
                            {finding.implications && (
                              <p className="text-gray-600 mb-3"><strong>Implications:</strong> {finding.implications}</p>
                            )}
                            {finding.limitations && (
                              <p className="text-gray-600"><strong>Limitations:</strong> {finding.limitations}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Methodology */}
              {summaryData.methodology && Object.keys(summaryData.methodology).length > 0 && (
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="methodology"
                    title="Methodology & Approach"
                    icon={<Search className="w-6 h-6 text-blue-600" />}
                    isExpanded={expandedSections.has('methodology')}
                    onToggle={() => toggleSection('methodology')}
                  />
                  {expandedSections.has('methodology') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-4">
                        {summaryData.methodology.approach && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-blue-900 mb-2">Research Approach</h4>
                            <p className="text-gray-700">{summaryData.methodology.approach}</p>
                          </div>
                        )}
                        {summaryData.methodology.dataSource && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-blue-900 mb-2">Data Source</h4>
                            <p className="text-gray-700">{summaryData.methodology.dataSource}</p>
                          </div>
                        )}
                        {summaryData.methodology.reliability && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-blue-900 mb-2">Reliability Assessment</h4>
                            <p className="text-gray-700">{summaryData.methodology.reliability}</p>
                          </div>
                        )}
                        {summaryData.methodology.strengths && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-green-400">
                            <h4 className="font-semibold text-blue-900 mb-2">Methodological Strengths</h4>
                            <p className="text-gray-700">{summaryData.methodology.strengths}</p>
                          </div>
                        )}
                        {summaryData.methodology.limitations && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-yellow-400">
                            <h4 className="font-semibold text-blue-900 mb-2">Limitations</h4>
                            <p className="text-gray-700">{summaryData.methodology.limitations}</p>
                          </div>
                        )}
                        {summaryData.methodology.alternatives && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-blue-900 mb-2">Alternative Approaches</h4>
                            <p className="text-gray-700">{summaryData.methodology.alternatives}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Key Terms */}
              {summaryData.keyTerms && summaryData.keyTerms.length > 0 && (
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="terms"
                    title="Key Terms & Concepts"
                    icon={<BookOpen className="w-6 h-6 text-purple-600" />}
                    isExpanded={expandedSections.has('terms')}
                    onToggle={() => toggleSection('terms')}
                  />
                  {expandedSections.has('terms') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-4">
                        {summaryData.keyTerms.map((term, index) => (
                          <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                            <h4 className="text-lg font-semibold text-purple-900 mb-2">{term.term}</h4>
                            <p className="text-gray-700 mb-3">{term.definition}</p>
                            <p className="text-gray-600 mb-3"><strong>Context:</strong> {term.context}</p>
                            {term.etymology && (
                              <p className="text-gray-600 mb-3"><strong>Etymology:</strong> {term.etymology}</p>
                            )}
                            {term.applications && (
                              <p className="text-gray-600 mb-3"><strong>Applications:</strong> {term.applications}</p>
                            )}
                            {term.controversies && (
                              <p className="text-gray-600 mb-3"><strong>Controversies:</strong> {term.controversies}</p>
                            )}
                            {term.relatedConcepts && term.relatedConcepts.length > 0 && (
                              <div>
                                <p className="text-sm font-medium text-gray-700 mb-2">Related Concepts:</p>
                                <div className="flex flex-wrap gap-2">
                                  {term.relatedConcepts.map((concept, i) => (
                                    <span key={i} className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm">
                                      {concept}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Arguments Analysis */}
              {summaryData.arguments && summaryData.arguments.length > 0 && (
                <div className="bg-gradient-to-br from-red-50 to-pink-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="arguments"
                    title="Arguments & Positions"
                    icon={<Scale className="w-6 h-6 text-red-600" />}
                    isExpanded={expandedSections.has('arguments')}
                    onToggle={() => toggleSection('arguments')}
                  />
                  {expandedSections.has('arguments') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-6">
                        {summaryData.arguments.map((argument, index) => (
                          <div key={index} className="bg-white rounded-lg p-6 shadow-sm">
                            <h4 className="text-lg font-semibold text-red-900 mb-3">{argument.position}</h4>
                            <div className="grid gap-4">
                              <div className="bg-green-50 p-4 rounded-lg">
                                <h5 className="font-medium text-green-900 mb-2">Supporting Evidence</h5>
                                <p className="text-gray-700">{argument.support}</p>
                              </div>
                              <div className="bg-red-50 p-4 rounded-lg">
                                <h5 className="font-medium text-red-900 mb-2">Counterarguments</h5>
                                <p className="text-gray-700">{argument.counterarguments}</p>
                              </div>
                              <div className="bg-gray-50 p-4 rounded-lg">
                                <h5 className="font-medium text-gray-900 mb-2">Argument Strength</h5>
                                <p className="text-gray-700">{argument.strength}</p>
                              </div>
                              {argument.assumptions && (
                                <div className="bg-blue-50 p-4 rounded-lg">
                                  <h5 className="font-medium text-blue-900 mb-2">Key Assumptions</h5>
                                  <p className="text-gray-700">{argument.assumptions}</p>
                                </div>
                              )}
                              {argument.empiricalSupport && (
                                <div className="bg-purple-50 p-4 rounded-lg">
                                  <h5 className="font-medium text-purple-900 mb-2">Empirical Support</h5>
                                  <p className="text-gray-700">{argument.empiricalSupport}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Implications */}
              {summaryData.implications && Object.keys(summaryData.implications).length > 0 && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="implications"
                    title="Implications & Applications"
                    icon={<Lightbulb className="w-6 h-6 text-green-600" />}
                    isExpanded={expandedSections.has('implications')}
                    onToggle={() => toggleSection('implications')}
                  />
                  {expandedSections.has('implications') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-4">
                        {summaryData.implications.theoretical && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-green-900 mb-2">Theoretical Implications</h4>
                            <p className="text-gray-700">{summaryData.implications.theoretical}</p>
                          </div>
                        )}
                        {summaryData.implications.practical && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-green-900 mb-2">Practical Applications</h4>
                            <p className="text-gray-700">{summaryData.implications.practical}</p>
                          </div>
                        )}
                        {summaryData.implications.future && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-green-900 mb-2">Future Directions</h4>
                            <p className="text-gray-700">{summaryData.implications.future}</p>
                          </div>
                        )}
                        {summaryData.implications.policy && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-green-900 mb-2">Policy Implications</h4>
                            <p className="text-gray-700">{summaryData.implications.policy}</p>
                          </div>
                        )}
                        {summaryData.implications.societal && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-green-900 mb-2">Societal Impact</h4>
                            <p className="text-gray-700">{summaryData.implications.societal}</p>
                          </div>
                        )}
                        {summaryData.implications.ethical && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-orange-400">
                            <h4 className="font-semibold text-green-900 mb-2">Ethical Considerations</h4>
                            <p className="text-gray-700">{summaryData.implications.ethical}</p>
                          </div>
                        )}
                        {summaryData.implications.economic && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-green-900 mb-2">Economic Impact</h4>
                            <p className="text-gray-700">{summaryData.implications.economic}</p>
                          </div>
                        )}
                        {summaryData.implications.technological && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-green-900 mb-2">Technological Implications</h4>
                            <p className="text-gray-700">{summaryData.implications.technological}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Critical Analysis */}
              {summaryData.criticalAnalysis && (
                <div className="bg-gradient-to-br from-gray-50 to-slate-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="critical"
                    title="Critical Analysis"
                    icon={<Brain className="w-6 h-6 text-gray-600" />}
                    isExpanded={expandedSections.has('critical')}
                    onToggle={() => toggleSection('critical')}
                  />
                  {expandedSections.has('critical') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-6">
                        {summaryData.criticalAnalysis.strengths && summaryData.criticalAnalysis.strengths.length > 0 && (
                          <div className="bg-green-50 rounded-lg p-6">
                            <h4 className="font-semibold text-green-900 mb-4 flex items-center gap-2">
                              <CheckCircle className="w-5 h-5" />
                              Strengths
                            </h4>
                            <div className="space-y-3">
                              {summaryData.criticalAnalysis.strengths.map((strength, index) => (
                                <div key={index} className="bg-white rounded-lg p-4">
                                  <h5 className="font-medium text-green-800 mb-2">{strength.aspect}</h5>
                                  <p className="text-gray-700 mb-2">{strength.explanation}</p>
                                  {strength.impact && (
                                    <p className="text-gray-600 text-sm"><strong>Impact:</strong> {strength.impact}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {summaryData.criticalAnalysis.weaknesses && summaryData.criticalAnalysis.weaknesses.length > 0 && (
                          <div className="bg-red-50 rounded-lg p-6">
                            <h4 className="font-semibold text-red-900 mb-4 flex items-center gap-2">
                              <AlertCircle className="w-5 h-5" />
                              Areas for Improvement
                            </h4>
                            <div className="space-y-3">
                              {summaryData.criticalAnalysis.weaknesses.map((weakness, index) => (
                                <div key={index} className="bg-white rounded-lg p-4">
                                  <h5 className="font-medium text-red-800 mb-2">{weakness.aspect}</h5>
                                  <p className="text-gray-700 mb-2">{weakness.explanation}</p>
                                  {weakness.suggestions && (
                                    <p className="text-gray-600 text-sm"><strong>Suggestions:</strong> {weakness.suggestions}</p>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {summaryData.criticalAnalysis.biases && (
                          <div className="bg-yellow-50 rounded-lg p-6">
                            <h4 className="font-semibold text-yellow-900 mb-2">Potential Biases</h4>
                            <p className="text-gray-700">{summaryData.criticalAnalysis.biases}</p>
                          </div>
                        )}

                        {summaryData.criticalAnalysis.gaps && (
                          <div className="bg-blue-50 rounded-lg p-6">
                            <h4 className="font-semibold text-blue-900 mb-2">Knowledge Gaps</h4>
                            <p className="text-gray-700">{summaryData.criticalAnalysis.gaps}</p>
                          </div>
                        )}

                        {summaryData.criticalAnalysis.validity && (
                          <div className="bg-purple-50 rounded-lg p-6">
                            <h4 className="font-semibold text-purple-900 mb-2">Validity Assessment</h4>
                            <p className="text-gray-700">{summaryData.criticalAnalysis.validity}</p>
                          </div>
                        )}

                        {summaryData.criticalAnalysis.generalizability && (
                          <div className="bg-indigo-50 rounded-lg p-6">
                            <h4 className="font-semibold text-indigo-900 mb-2">Generalizability</h4>
                            <p className="text-gray-700">{summaryData.criticalAnalysis.generalizability}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Contextual Background */}
              {summaryData.contextualBackground && Object.keys(summaryData.contextualBackground).length > 0 && (
                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="context"
                    title="Contextual Background"
                    icon={<Users className="w-6 h-6 text-orange-600" />}
                    isExpanded={expandedSections.has('context')}
                    onToggle={() => toggleSection('context')}
                  />
                  {expandedSections.has('context') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-4">
                        {summaryData.contextualBackground.historicalContext && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-orange-900 mb-2">Historical Context</h4>
                            <p className="text-gray-700">{summaryData.contextualBackground.historicalContext}</p>
                          </div>
                        )}
                        {summaryData.contextualBackground.currentDebate && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-orange-900 mb-2">Current Debate</h4>
                            <p className="text-gray-700">{summaryData.contextualBackground.currentDebate}</p>
                          </div>
                        )}
                        {summaryData.contextualBackground.keyAuthors && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-orange-900 mb-2">Key Authors & Contributors</h4>
                            <p className="text-gray-700">{summaryData.contextualBackground.keyAuthors}</p>
                          </div>
                        )}
                        {summaryData.contextualBackground.paradigmShifts && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-purple-400">
                            <h4 className="font-semibold text-orange-900 mb-2">Paradigm Shifts</h4>
                            <p className="text-gray-700">{summaryData.contextualBackground.paradigmShifts}</p>
                          </div>
                        )}
                        {summaryData.contextualBackground.emergingTrends && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-green-400">
                            <h4 className="font-semibold text-orange-900 mb-2">Emerging Trends</h4>
                            <p className="text-gray-700">{summaryData.contextualBackground.emergingTrends}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Data and Evidence */}
              {summaryData.dataAndEvidence && summaryData.dataAndEvidence.length > 0 && (
                <div className="bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="evidence"
                    title="Data & Evidence Analysis"
                    icon={<Target className="w-6 h-6 text-cyan-600" />}
                    isExpanded={expandedSections.has('evidence')}
                    onToggle={() => toggleSection('evidence')}
                  />
                  {expandedSections.has('evidence') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-4">
                        {summaryData.dataAndEvidence.map((evidence, index) => (
                          <div key={index} className="bg-white rounded-lg p-4 shadow-sm">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-cyan-900">{evidence.type}</h4>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(evidence.reliability)}`}>
                                {evidence.reliability} reliability
                              </span>
                            </div>
                            <p className="text-gray-700 mb-2">{evidence.description}</p>
                            <p className="text-gray-600 text-sm mb-1"><strong>Source:</strong> {evidence.source}</p>
                            {evidence.quality && (
                              <p className="text-gray-600 text-sm mb-1"><strong>Quality:</strong> {evidence.quality}</p>
                            )}
                            {evidence.relevance && (
                              <p className="text-gray-600 text-sm"><strong>Relevance:</strong> {evidence.relevance}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Study Questions */}
              {summaryData.questions && summaryData.questions.length > 0 && (
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="questions"
                    title="Study Questions"
                    icon={<Target className="w-6 h-6 text-indigo-600" />}
                    isExpanded={expandedSections.has('questions')}
                    onToggle={() => toggleSection('questions')}
                  />
                  {expandedSections.has('questions') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-4">
                        {summaryData.questions.map((q, index) => (
                          <div key={index} className="bg-white rounded-lg p-4 shadow-sm">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-medium text-gray-900 flex-1">{q.question}</h4>
                              <div className="flex gap-2 ml-4">
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(q.difficulty)}`}>
                                  {q.difficulty}
                                </span>
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                  {q.type}
                                </span>
                              </div>
                            </div>
                            {q.purpose && (
                              <p className="text-gray-600 text-sm mb-1"><strong>Purpose:</strong> {q.purpose}</p>
                            )}
                            {q.keywords && (
                              <p className="text-gray-600 text-sm"><strong>Key Terms:</strong> {q.keywords}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Connections */}
              {summaryData.connections && Object.keys(summaryData.connections).length > 0 && (
                <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="connections"
                    title="Connections & Context"
                    icon={<Globe className="w-6 h-6 text-teal-600" />}
                    isExpanded={expandedSections.has('connections')}
                    onToggle={() => toggleSection('connections')}
                  />
                  {expandedSections.has('connections') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-4">
                        {summaryData.connections.disciplines && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-teal-900 mb-2">Related Disciplines</h4>
                            <p className="text-gray-700">{summaryData.connections.disciplines}</p>
                          </div>
                        )}
                        {summaryData.connections.realWorld && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-teal-900 mb-2">Real-World Applications</h4>
                            <p className="text-gray-700">{summaryData.connections.realWorld}</p>
                          </div>
                        )}
                        {summaryData.connections.currentEvents && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-teal-900 mb-2">Current Events</h4>
                            <p className="text-gray-700">{summaryData.connections.currentEvents}</p>
                          </div>
                        )}
                        {summaryData.connections.globalPerspective && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-teal-900 mb-2">Global Perspective</h4>
                            <p className="text-gray-700">{summaryData.connections.globalPerspective}</p>
                          </div>
                        )}
                        {summaryData.connections.historicalParallels && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-teal-900 mb-2">Historical Parallels</h4>
                            <p className="text-gray-700">{summaryData.connections.historicalParallels}</p>
                          </div>
                        )}
                        {summaryData.connections.futureImplications && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-purple-400">
                            <h4 className="font-semibold text-teal-900 mb-2">Future Implications</h4>
                            <p className="text-gray-700">{summaryData.connections.futureImplications}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Study Guide */}
              {summaryData.studyGuide && Object.keys(summaryData.studyGuide).length > 0 && (
                <div className="bg-gradient-to-br from-violet-50 to-purple-50 rounded-xl shadow-lg overflow-hidden">
                  <SectionHeader
                    id="study"
                    title="Comprehensive Study Guide"
                    icon={<TrendingUp className="w-6 h-6 text-violet-600" />}
                    isExpanded={expandedSections.has('study')}
                    onToggle={() => toggleSection('study')}
                  />
                  {expandedSections.has('study') && (
                    <div className="p-6 bg-white/80 backdrop-blur-sm">
                      <div className="grid gap-4">
                        {summaryData.studyGuide.mainConcepts && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-violet-900 mb-2">Main Concepts to Master</h4>
                            <p className="text-gray-700">{summaryData.studyGuide.mainConcepts}</p>
                          </div>
                        )}
                        {summaryData.studyGuide.reviewQuestions && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-violet-900 mb-2">Review Questions</h4>
                            <p className="text-gray-700">{summaryData.studyGuide.reviewQuestions}</p>
                          </div>
                        )}
                        {summaryData.studyGuide.practiceApplications && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-violet-900 mb-2">Practice Applications</h4>
                            <p className="text-gray-700">{summaryData.studyGuide.practiceApplications}</p>
                          </div>
                        )}
                        {summaryData.studyGuide.furtherReading && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-violet-900 mb-2">Further Reading</h4>
                            <p className="text-gray-700">{summaryData.studyGuide.furtherReading}</p>
                          </div>
                        )}
                        {summaryData.studyGuide.studyStrategies && (
                          <div className="bg-white rounded-lg p-4 shadow-sm">
                            <h4 className="font-semibold text-violet-900 mb-2">Study Strategies</h4>
                            <p className="text-gray-700">{summaryData.studyGuide.studyStrategies}</p>
                          </div>
                        )}
                        {summaryData.studyGuide.commonMisconceptions && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-red-400">
                            <h4 className="font-semibold text-violet-900 mb-2">Common Misconceptions</h4>
                            <p className="text-gray-700">{summaryData.studyGuide.commonMisconceptions}</p>
                          </div>
                        )}
                        {summaryData.studyGuide.assessmentCriteria && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-blue-400">
                            <h4 className="font-semibold text-violet-900 mb-2">Assessment Criteria</h4>
                            <p className="text-gray-700">{summaryData.studyGuide.assessmentCriteria}</p>
                          </div>
                        )}
                        {summaryData.studyGuide.prerequisites && (
                          <div className="bg-white rounded-lg p-4 shadow-sm border-l-4 border-blue-400">
                            <h4 className="font-semibold text-violet-900 mb-2">Prerequisites</h4>
                            <p className="text-gray-700">{summaryData.studyGuide.prerequisites}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
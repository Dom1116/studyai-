import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Mic, MicOff, Play, Square, Settings, Trash, FileText, Loader, Activity, Download, Share2, BookOpen, Brain, Target, Clock, Volume2, Pause, SkipBack, SkipForward, Bookmark, Tag, Search, Filter, SortAsc, BarChart3, Headphones, Lightbulb, Wifi, WifiOff, Battery, BatteryLow, Save, AlertTriangle, CheckCircle, Plus, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { transcribeAndAnalyzeAudio } from '../lib/openai';
import { saveToHistory } from '../lib/history';
import { useAuth } from '../contexts/AuthContext';
import UsageStatus from '../components/UsageStatus';

interface TranscriptionSegment {
  text: string;
  timestamp: number;
  confidence?: number;
}

interface Note {
  id: string;
  text: string;
  timestamp: number;
  type: 'manual' | 'auto' | 'important';
  createdAt: number;
}

interface RecordingSession {
  id: string;
  startTime: number;
  duration: number;
  transcription: TranscriptionSegment[];
  notes: Note[];
  audioBlob?: Blob;
  isRecovery?: boolean;
}

export default function RecordLecture() {
  const { trackProgress } = useAuth();
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [duration, setDuration] = useState(0);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [transcription, setTranscription] = useState('');
  const [analysis, setAnalysis] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [liveTranscription, setLiveTranscription] = useState<TranscriptionSegment[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [batteryLevel, setBatteryLevel] = useState<number | null>(null);
  const [currentSession, setCurrentSession] = useState<RecordingSession | null>(null);
  const [showRecoveryPrompt, setShowRecoveryPrompt] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const autoSaveRef = useRef<NodeJS.Timeout | null>(null);
  const heartbeatRef = useRef<NodeJS.Timeout | null>(null);
  const recognitionRef = useRef<any>(null);

  // Connection and battery monitoring
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    let battery: any = null;
    let updateBattery: (() => void) | null = null;
    
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Battery monitoring
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        battery = batteryInstance;
        setBatteryLevel(battery.level * 100);
        
        updateBattery = () => setBatteryLevel(batteryInstance.level * 100);
        batteryInstance.addEventListener('levelchange', updateBattery);
      });
    }

    // Check for recovery session
    const savedSession = localStorage.getItem('recording_session_recovery');
    if (savedSession) {
      try {
        const session = JSON.parse(savedSession);
        if (session && Date.now() - session.startTime < 24 * 60 * 60 * 1000) { // Within 24 hours
          setShowRecoveryPrompt(true);
          setCurrentSession(session);
        } else {
          localStorage.removeItem('recording_session_recovery');
        }
      } catch (error) {
        console.error('Error parsing recovery session:', error);
        localStorage.removeItem('recording_session_recovery');
      }
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (battery && updateBattery) {
        battery.removeEventListener('levelchange', updateBattery);
      }
    };
  }, []);

  const formatDuration = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const saveSession = (session: RecordingSession) => {
    try {
      localStorage.setItem('recording_session_recovery', JSON.stringify({
        ...session,
        audioBlob: null // Don't save blob to localStorage due to size
      }));
    } catch (error) {
      console.error('Error saving session:', error);
    }
  };

  const startAutoSave = () => {
    if (autoSaveRef.current) clearInterval(autoSaveRef.current);
    
    autoSaveRef.current = setInterval(() => {
      if (currentSession) {
        const updatedSession = {
          ...currentSession,
          duration,
          transcription: liveTranscription,
          notes,
          audioBlob
        };
        saveSession(updatedSession);
      }
    }, 30000); // Save every 30 seconds
  };

  const startHeartbeat = () => {
    if (heartbeatRef.current) clearInterval(heartbeatRef.current);
    
    heartbeatRef.current = setInterval(() => {
      // Check connection and recording health
      if (!navigator.onLine) {
        console.warn('Connection lost during recording');
      }
      
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'inactive') {
        console.warn('Recording stopped unexpectedly');
        // Could implement auto-restart logic here
      }
    }, 30000); // Check every 30 seconds
  };

  const addNote = (text: string, type: 'manual' | 'auto' | 'important' = 'manual') => {
    const note: Note = {
      id: Date.now().toString(),
      text,
      timestamp: duration,
      type,
      createdAt: Date.now()
    };
    
    setNotes(prev => [...prev, note]);
    
    if (type === 'manual') {
      setNewNote('');
    }
  };

  const removeNote = (noteId: string) => {
    setNotes(prev => prev.filter(note => note.id !== noteId));
  };

  const markImportant = () => {
    const importantText = liveTranscription
      .slice(-3) // Last 3 segments
      .map(seg => seg.text)
      .join(' ');
    
    if (importantText.trim()) {
      addNote(`Important: ${importantText}`, 'important');
    } else {
      addNote(`Important moment at ${formatDuration(duration)}`, 'important');
    }
  };

  const startRecording = async () => {
    try {
      setError(null);
      
      // Check battery level
      if (batteryLevel !== null && batteryLevel < 20) {
        setError('Battery level is low. Please charge your device before recording.');
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        } 
      });
      
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      
      // Create new session
      const session: RecordingSession = {
        id: Date.now().toString(),
        startTime: Date.now(),
        duration: 0,
        transcription: [],
        notes: []
      };
      
      setCurrentSession(session);
      saveSession(session);

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        
        // Update session with final audio
        if (currentSession) {
          const finalSession = {
            ...currentSession,
            duration,
            transcription: liveTranscription,
            notes,
            audioBlob
          };
          saveSession(finalSession);
        }
        
        stream.getTracks().forEach(track => track.stop());
      };

      // Start live transcription
      if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.continuous = true;
        recognition.interimResults = true;
        recognition.lang = 'en-US';
        
        recognition.onresult = (event: any) => {
          let finalTranscript = '';
          let interimTranscript = '';
          
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const transcript = event.results[i][0].transcript;
            const confidence = event.results[i][0].confidence;
            
            if (event.results[i].isFinal) {
              finalTranscript += transcript;
              
              // Add to live transcription
              const segment: TranscriptionSegment = {
                text: transcript,
                timestamp: duration,
                confidence
              };
              
              setLiveTranscription(prev => [...prev, segment]);
              
              // Auto-generate notes for important segments
              if (transcript.length > 50 && confidence > 0.8) {
                addNote(transcript, 'auto');
              }
            } else {
              interimTranscript += transcript;
            }
          }
        };
        
        recognition.onerror = (event: any) => {
          console.error('Speech recognition error:', event.error);
        };
        
        recognitionRef.current = recognition;
        recognition.start();
      }

      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      setIsPaused(false);
      
      // Start timers
      intervalRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
      
      startAutoSave();
      startHeartbeat();
      
    } catch (error) {
      console.error('Error starting recording:', error);
      setError('Failed to start recording. Please check your microphone permissions.');
    }
  };

  const pauseRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
      
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    }
  };

  const resumeRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
      
      if (recognitionRef.current) {
        recognitionRef.current.start();
      }
      
      intervalRef.current = setInterval(() => {
        setDuration(prev => prev + 1);
      }, 1000);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      setIsPaused(false);
      
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      
      if (autoSaveRef.current) {
        clearInterval(autoSaveRef.current);
      }
      
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
      }
      
      // Clear recovery session
      localStorage.removeItem('recording_session_recovery');
    }
  };

  const handleAnalyze = async () => {
    if (!audioBlob) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const result = await transcribeAndAnalyzeAudio(audioBlob);
      setTranscription(result.transcription);
      setAnalysis(result.analysis);
      
      // Include notes in the analysis
      const analysisWithNotes = {
        ...result.analysis,
        sessionNotes: notes,
        liveTranscription: liveTranscription
      };
      
      // Save to history
      await trackProgress('record-lecture', null, {
        duration,
        transcription: result.transcription,
        analysis: analysisWithNotes,
        notesCount: notes.length,
        startTime: Date.now() - duration * 1000
      });
      
    } catch (error) {
      console.error('Error analyzing audio:', error);
      setError(error instanceof Error ? error.message : 'Failed to analyze recording');
    }
    
    setLoading(false);
  };

  const recoverSession = () => {
    if (currentSession) {
      setDuration(Math.floor((Date.now() - currentSession.startTime) / 1000));
      setLiveTranscription(currentSession.transcription);
      setNotes(currentSession.notes);
      setShowRecoveryPrompt(false);
    }
  };

  const discardRecovery = () => {
    localStorage.removeItem('recording_session_recovery');
    setShowRecoveryPrompt(false);
    setCurrentSession(null);
  };

  const getConnectionStatus = () => {
    if (!isOnline) return { icon: WifiOff, color: 'text-red-500', text: 'Offline' };
    return { icon: Wifi, color: 'text-green-500', text: 'Online' };
  };

  const getBatteryStatus = () => {
    if (batteryLevel === null) return { icon: Battery, color: 'text-gray-500', text: 'Unknown' };
    if (batteryLevel < 20) return { icon: BatteryLow, color: 'text-red-500', text: `${Math.round(batteryLevel)}%` };
    return { icon: Battery, color: 'text-green-500', text: `${Math.round(batteryLevel)}%` };
  };

  const connectionStatus = getConnectionStatus();
  const batteryStatus = getBatteryStatus();

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>

        {/* Recovery Prompt */}
        {showRecoveryPrompt && (
          <div className="mb-8 bg-amber-50 border border-amber-200 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-amber-900 mb-2">
                  Recording Session Found
                </h3>
                <p className="text-amber-800 mb-4">
                  We found an interrupted recording session from {new Date(currentSession?.startTime || 0).toLocaleString()}. 
                  Would you like to recover it?
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={recoverSession}
                    className="bg-amber-600 text-white px-4 py-2 rounded-lg hover:bg-amber-700 transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Recover Session
                  </button>
                  <button
                    onClick={discardRecovery}
                    className="bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Start Fresh
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">
              🎙️ Smart Lecture Recorder
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Record lectures with live transcription, smart note-taking, and AI-powered analysis
            </p>
          </div>

          <UsageStatus feature="record-lecture" />

          {/* Status Bar */}
          <div className="mb-8 bg-gradient-to-r from-gray-50 to-indigo-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <connectionStatus.icon className={`w-5 h-5 ${connectionStatus.color}`} />
                  <span className={`text-sm font-medium ${connectionStatus.color}`}>
                    {connectionStatus.text}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <batteryStatus.icon className={`w-5 h-5 ${batteryStatus.color}`} />
                  <span className={`text-sm font-medium ${batteryStatus.color}`}>
                    {batteryStatus.text}
                  </span>
                </div>
                {isRecording && (
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-red-600">
                      Recording {isPaused ? '(Paused)' : ''}
                    </span>
                  </div>
                )}
              </div>
              <div className="text-2xl font-mono font-bold text-indigo-600">
                {formatDuration(duration)}
              </div>
            </div>
          </div>

          {/* Recording Controls */}
          <div className="mb-8">
            <div className="flex justify-center items-center gap-4 mb-6">
              {!isRecording ? (
                <button
                  onClick={startRecording}
                  disabled={loading}
                  className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-full hover:from-red-600 hover:to-red-700 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50"
                >
                  <Mic className="w-8 h-8" />
                </button>
              ) : (
                <div className="flex items-center gap-4">
                  {!isPaused ? (
                    <button
                      onClick={pauseRecording}
                      className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white p-4 rounded-full hover:from-yellow-600 hover:to-yellow-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <Pause className="w-6 h-6" />
                    </button>
                  ) : (
                    <button
                      onClick={resumeRecording}
                      className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-full hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                    >
                      <Play className="w-6 h-6" />
                    </button>
                  )}
                  <button
                    onClick={stopRecording}
                    className="bg-gradient-to-r from-gray-500 to-gray-600 text-white p-4 rounded-full hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-lg hover:shadow-xl"
                  >
                    <Square className="w-6 h-6" />
                  </button>
                </div>
              )}
            </div>

            {isRecording && (
              <div className="text-center">
                <button
                  onClick={markImportant}
                  className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center gap-2 mx-auto"
                >
                  <Bookmark className="w-5 h-5" />
                  Mark Important
                </button>
              </div>
            )}
          </div>

          {/* Live Notes Section */}
          {isRecording && (
            <div className="mb-8 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 shadow-md">
              <h3 className="text-lg font-semibold text-green-900 mb-4 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Live Notes
              </h3>
              
              <div className="mb-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a note at current timestamp..."
                    className="flex-1 px-4 py-2 border border-green-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    onKeyPress={(e) => e.key === 'Enter' && newNote.trim() && addNote(newNote)}
                  />
                  <button
                    onClick={() => newNote.trim() && addNote(newNote)}
                    disabled={!newNote.trim()}
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add
                  </button>
                </div>
              </div>

              <div className="space-y-2 max-h-40 overflow-y-auto">
                {notes.map((note) => (
                  <div
                    key={note.id}
                    className={`p-3 rounded-lg flex items-start justify-between ${
                      note.type === 'important' 
                        ? 'bg-amber-100 border-l-4 border-amber-500'
                        : note.type === 'auto'
                        ? 'bg-blue-100 border-l-4 border-blue-500'
                        : 'bg-white border-l-4 border-green-500'
                    }`}
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-medium text-gray-500">
                          {formatDuration(note.timestamp)}
                        </span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          note.type === 'important' 
                            ? 'bg-amber-200 text-amber-800'
                            : note.type === 'auto'
                            ? 'bg-blue-200 text-blue-800'
                            : 'bg-green-200 text-green-800'
                        }`}>
                          {note.type}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700">{note.text}</p>
                    </div>
                    <button
                      onClick={() => removeNote(note.id)}
                      className="text-gray-400 hover:text-red-500 ml-2"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Live Transcription */}
          {isRecording && liveTranscription.length > 0 && (
            <div className="mb-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 shadow-md">
              <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                <Headphones className="w-5 h-5" />
                Live Transcription
              </h3>
              <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 max-h-60 overflow-y-auto">
                {liveTranscription.map((segment, index) => (
                  <div key={index} className="mb-2 pb-2 border-b border-gray-100 last:border-b-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs text-gray-500">{formatDuration(segment.timestamp)}</span>
                      {segment.confidence && (
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          segment.confidence > 0.8 
                            ? 'bg-green-100 text-green-800'
                            : segment.confidence > 0.6
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {Math.round(segment.confidence * 100)}%
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-700">{segment.text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <div className="mb-8 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {audioBlob && !loading && (
            <div className="mb-8 bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-6 shadow-md">
              <h3 className="text-lg font-semibold text-purple-900 mb-4 flex items-center gap-2">
                <Volume2 className="w-5 h-5" />
                Recording Complete
              </h3>
              <div className="flex items-center justify-between mb-4">
                <div className="text-sm text-gray-600">
                  Duration: {formatDuration(duration)} | Notes: {notes.length}
                </div>
                <button
                  onClick={handleAnalyze}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center gap-2"
                >
                  <Brain className="w-5 h-5" />
                  Analyze Recording
                </button>
              </div>
              <audio controls className="w-full">
                <source src={URL.createObjectURL(audioBlob)} type="audio/webm" />
                Your browser does not support the audio element.
              </audio>
            </div>
          )}

          {loading && (
            <div className="mb-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-8 text-center shadow-md">
              <Loader className="w-8 h-8 animate-spin text-indigo-600 mx-auto mb-4" />
              <p className="text-indigo-600 font-medium">Analyzing your recording...</p>
              <p className="text-sm text-gray-600 mt-2">This may take a few minutes</p>
            </div>
          )}

          {analysis && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-6 shadow-md">
                <h2 className="text-xl font-semibold text-green-900 mb-4 flex items-center gap-2">
                  <CheckCircle className="w-6 h-6" />
                  Analysis Complete
                </h2>
                
                {transcription && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Full Transcription</h3>
                    <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4 max-h-60 overflow-y-auto">
                      <p className="text-gray-700 whitespace-pre-wrap">{transcription}</p>
                    </div>
                  </div>
                )}

                <div className="grid gap-6">
                  <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Target className="w-5 h-5 text-blue-600" />
                      Key Topics
                    </h4>
                    <div className="space-y-2">
                      {analysis.mainTopics?.map((topic: any, index: number) => (
                        <div key={index} className="flex items-center justify-between bg-blue-50 p-3 rounded-lg">
                          <span className="font-medium text-blue-900">{topic.topic}</span>
                          <span className="text-sm text-blue-600">
                            Confidence: {Math.round(topic.confidence * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-green-600" />
                      Key Terms
                    </h4>
                    <div className="grid gap-3">
                      {analysis.keyTerms?.map((term: any, index: number) => (
                        <div key={index} className="bg-green-50 p-3 rounded-lg">
                          <h5 className="font-medium text-green-900">{term.term}</h5>
                          <p className="text-sm text-gray-700 mt-1">{term.definition}</p>
                          <p className="text-xs text-gray-600 mt-2">{term.context}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                    <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      <Target className="w-5 h-5 text-purple-600" />
                      Study Questions
                    </h4>
                    <div className="space-y-3">
                      {analysis.studyQuestions?.map((q: any, index: number) => (
                        <div key={index} className="bg-purple-50 p-3 rounded-lg">
                          <p className="font-medium text-purple-900">{q.question}</p>
                          <div className="mt-2 space-y-1">
                            {q.answerHints?.map((hint: string, hintIndex: number) => (
                              <p key={hintIndex} className="text-sm text-gray-600">• {hint}</p>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Session Notes */}
                  {notes.length > 0 && (
                    <div className="bg-white/80 backdrop-blur-sm rounded-lg p-4">
                      <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-indigo-600" />
                        Session Notes ({notes.length})
                      </h4>
                      <div className="space-y-2">
                        {notes.map((note) => (
                          <div
                            key={note.id}
                            className={`p-3 rounded-lg ${
                              note.type === 'important' 
                                ? 'bg-amber-50 border-l-4 border-amber-500'
                                : note.type === 'auto'
                                ? 'bg-blue-50 border-l-4 border-blue-500'
                                : 'bg-gray-50 border-l-4 border-gray-500'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-medium text-gray-500">
                                {formatDuration(note.timestamp)}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                note.type === 'important' 
                                  ? 'bg-amber-200 text-amber-800'
                                  : note.type === 'auto'
                                  ? 'bg-blue-200 text-blue-800'
                                  : 'bg-gray-200 text-gray-800'
                              }`}>
                                {note.type}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700">{note.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Pro Recording Tips */}
          <div className="mt-12 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-6 shadow-md">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Lightbulb className="w-5 h-5 text-indigo-600" />
              Pro Recording Tips
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
              <div className="space-y-2">
                <p>• Position microphone 6-8 inches from your mouth</p>
                <p>• Record in a quiet environment with minimal echo</p>
                <p>• Use the "Mark Important" button for key concepts</p>
                <p>• Take live notes during the recording</p>
              </div>
              <div className="space-y-2">
                <p>• Ensure stable internet connection for best results</p>
                <p>• Keep device charged (recording stops at low battery)</p>
                <p>• Speak clearly and at a moderate pace</p>
                <p>• Review auto-generated notes and add context</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
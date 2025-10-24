import React, { useState, useEffect } from 'react';
import { generateFlashcards } from '../lib/openai';
import { ArrowLeft, Undo2, Plus, X, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { saveToHistory } from '../lib/history';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import UsageStatus from '../components/UsageStatus';

interface Flashcard {
  question: string;
  answer: string;
  lastReviewed?: string;
  timesReviewed?: number;
  correctRate?: number;
}

interface FlashcardState {
  cards: Flashcard[];
  currentIndex: number;
  flipped: boolean;
}

export default function MakeFlashcards() {
  const { user, checkPlanFeature, checkFeatureAccess, trackProgress } = useAuth();
  const [topic, setTopic] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customCards, setCustomCards] = useState<Flashcard[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [flashcardState, setFlashcardState] = useState<FlashcardState | null>(null);
  const [previousSets, setPreviousSets] = useState<any[]>([]);

  // Check for retry data on component mount
  useEffect(() => {
    const retryData = sessionStorage.getItem('retryActivity');
    if (retryData) {
      const { content, topic: savedTopic } = JSON.parse(retryData);
      if (content.cards) {
        setTopic(savedTopic);
        setFlashcardState({
          cards: content.cards,
          currentIndex: 0,
          flipped: false
        });
      }
      sessionStorage.removeItem('retryActivity');
    }
  }, []);

  useEffect(() => {
    loadPreviousSets();
  }, []);

  const loadPreviousSets = async () => {
    try {
      const historyData = localStorage.getItem('study_history');
      if (historyData) {
        const history = JSON.parse(historyData);
        const flashcardSets = history
          .filter((item: any) => item.activity === 'make-flashcards')
          .sort((a: any, b: any) => (b.timestamp || 0) - (a.timestamp || 0));
        setPreviousSets(flashcardSets);
      } else {
        setPreviousSets([]);
      }
    } catch (error) {
      console.error('Error loading flashcard history:', error);
      setPreviousSets([]);
    }
  };

  const loadPreviousSet = (set: any) => {
    setFlashcardState({
      cards: set.content.cards,
      currentIndex: 0,
      flipped: false
    });
  };

  const handleAddCustomCard = () => {
    if (newQuestion.trim() && newAnswer.trim()) {
      setCustomCards(prev => [...prev, {
        question: newQuestion.trim(),
        answer: newAnswer.trim()
      }]);
      setNewQuestion('');
      setNewAnswer('');
    }
  };

  const handleRemoveCard = (index: number) => {
    setCustomCards(prev => prev.filter((_, i) => i !== index));
  };

  const handleStartCustomSet = () => {
    if (customCards.length > 0) {
      // Save to history
      trackProgress('make-flashcards', null, {
        topic: 'Custom Flashcards',
        cards: customCards,
        startTime: Date.now()
      });

      setFlashcardState({
        cards: customCards,
        currentIndex: 0,
        flipped: false
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Check if user has access to this feature
    const access = await checkFeatureAccess('make-flashcards');
    if (!access.allowed) {
      setError('You have reached the limit for free flashcard sets. Upgrade to Pro for unlimited access!');
      setLoading(false);
      return;
    }

    try {
      const result = await generateFlashcards(topic);
      
      // Save to history
      await trackProgress('make-flashcards', null, {
        topic,
        cards: result.flashcards,
        startTime: Date.now()
      });

      setFlashcardState({
        cards: result.flashcards,
        currentIndex: 0,
        flipped: false
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to generate flashcards');
    }
    setLoading(false);
  };

  const handleFlip = () => {
    if (flashcardState) {
      setFlashcardState({
        ...flashcardState,
        flipped: !flashcardState.flipped
      });
    }
  };

  const handleNext = () => {
    if (flashcardState) {
      setFlashcardState({
        ...flashcardState,
        currentIndex: (flashcardState.currentIndex + 1) % flashcardState.cards.length,
        flipped: false
      });
    }
  };

  const handlePrevious = () => {
    if (flashcardState) {
      setFlashcardState({
        ...flashcardState,
        currentIndex: (flashcardState.currentIndex - 1 + flashcardState.cards.length) % flashcardState.cards.length,
        flipped: false
      });
    }
  };

  const handleReset = () => {
    if (flashcardState) {
      setFlashcardState({
        ...flashcardState,
        currentIndex: 0,
        flipped: false
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {previousSets.length > 0 && !flashcardState && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Previous Flashcard Sets</h2>
            <div className="grid gap-4">
              {previousSets.map((set, index) => (
                <div key={index} className="bg-white rounded-lg p-4 shadow-sm hover:shadow-md transition-all">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-medium text-gray-900">{set.topic || 'Untitled Set'}</h3>
                      <p className="text-sm text-gray-500">
                        {new Date(set.timestamp || Date.now()).toLocaleDateString()} • 
                        {set.content.cards?.length || 0} cards
                      </p>
                    </div>
                    <button
                      onClick={() => loadPreviousSet(set)}
                      className="text-indigo-600 hover:text-indigo-500 font-medium"
                    >
                      Review Again
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-8">
            Create Flashcards
          </h1>

          <UsageStatus feature="make-flashcards" />
          
          {!flashcardState && !isCustomMode && (
            <div className="space-y-6">
              <div className="flex gap-4">
                <button
                  onClick={() => setIsCustomMode(false)}
                  className="flex-1 py-3 px-6 rounded-lg font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                >
                  AI Generated
                </button>
                <button
                  onClick={() => setIsCustomMode(true)}
                  className="flex-1 py-3 px-6 rounded-lg font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  Create Custom
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="topic" className="block text-sm font-medium text-gray-900 mb-2">
                    Enter your topic
                  </label>
                  <input
                    type="text"
                    id="topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white/80 backdrop-blur-sm shadow-sm"
                    placeholder="e.g., Biology terms, Historical events, Mathematical concepts"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 transition-all duration-300 disabled:opacity-50 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  {loading ? 'Generating Flashcards...' : 'Generate Flashcards'}
                </button>
              </form>
            </div>
          )}
          
          {!flashcardState && isCustomMode && (
            <div className="space-y-6">
              <div className="flex gap-4">
                <button
                  onClick={() => setIsCustomMode(false)}
                  className="flex-1 py-3 px-6 rounded-lg font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  AI Generated
                </button>
                <button
                  onClick={() => setIsCustomMode(true)}
                  className="flex-1 py-3 px-6 rounded-lg font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                >
                  Create Custom
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="question" className="block text-sm font-medium text-gray-700 mb-2">
                    Question/Front Side
                  </label>
                  <input
                    type="text"
                    id="question"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter the question or front side text"
                  />
                </div>
                <div>
                  <label htmlFor="answer" className="block text-sm font-medium text-gray-700 mb-2">
                    Answer/Back Side
                  </label>
                  <input
                    type="text"
                    id="answer"
                    value={newAnswer}
                    onChange={(e) => setNewAnswer(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter the answer or back side text"
                  />
                </div>
                <button
                  onClick={handleAddCustomCard}
                  disabled={!newQuestion.trim() || !newAnswer.trim()}
                  className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add Card
                </button>
              </div>

              {customCards.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Your Cards</h3>
                  <div className="grid gap-4">
                    {customCards.map((card, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg flex justify-between items-start">
                        <div>
                          <p className="font-medium text-gray-900">{card.question}</p>
                          <p className="text-gray-600 mt-1">{card.answer}</p>
                        </div>
                        <button
                          onClick={() => handleRemoveCard(index)}
                          className="text-gray-400 hover:text-red-500"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleStartCustomSet}
                    className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors duration-150 flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    Start Practicing
                  </button>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {flashcardState && (
            <div className="space-y-8">
              <div 
                onClick={handleFlip}
                className="relative w-full min-h-[300px] cursor-pointer"
                style={{
                  perspective: '1000px'
                }}
              >
                <div 
                  className={`absolute inset-0 w-full h-full transition-transform duration-500 ${
                    flashcardState.flipped ? 'rotate-y-180 pointer-events-none' : 'rotate-y-0'
                  }`}
                  style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                >
                  <div className="absolute inset-0 flex items-center justify-center p-8 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl shadow-lg">
                    <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-sm w-full">
                      <h3 className="text-xl font-medium text-gray-900 text-center">
                        {flashcardState.cards[flashcardState.currentIndex].question}
                      </h3>
                    </div>
                  </div>
                </div>
                <div 
                  className={`absolute inset-0 w-full h-full transition-transform duration-500 ${
                    flashcardState.flipped ? 'rotate-y-0' : 'rotate-y-180 pointer-events-none'
                  }`}
                  style={{ transformStyle: 'preserve-3d', backfaceVisibility: 'hidden' }}
                >
                  <div className="absolute inset-0 flex items-center justify-center p-8 bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl shadow-lg">
                    <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-sm w-full">
                      <p className="text-xl text-gray-900 text-center">
                        {flashcardState.cards[flashcardState.currentIndex].answer}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <button
                  onClick={handlePrevious}
                  className="px-4 py-2 text-indigo-600 hover:text-indigo-500 transition-colors"
                >
                  ← Previous
                </button>
                <div className="text-gray-600">
                  Card {flashcardState.currentIndex + 1} of {flashcardState.cards.length}
                </div>
                <button
                  onClick={handleNext}
                  className="px-4 py-2 text-indigo-600 hover:text-indigo-500 transition-colors"
                >
                  Next →
                </button>
              </div>

              <div className="flex justify-center space-x-4">
                <button
                  onClick={handleReset}
                  className="inline-flex items-center px-4 py-2 text-indigo-600 hover:text-indigo-500 transition-colors"
                >
                  <Undo2 className="w-4 h-4 mr-2" />
                  Reset
                </button>
                <button
                  onClick={() => setFlashcardState(null)}
                  className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Create New Set
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
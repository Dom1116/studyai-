import React, { useState, useEffect } from 'react';
import { generateQuiz } from '../lib/openai';
import { ArrowLeft, CheckCircle2, XCircle, Plus, X, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { saveToHistory } from '../lib/history';
import UsageStatus from '../components/UsageStatus';

interface Question {
  question: string;
  options: string[];
  correctAnswer: number;
}

interface QuizState {
  questions: Question[];
  currentAnswers: number[];
  submitted: boolean;
}

export default function MakeQuiz() {
  const [topic, setTopic] = useState('');
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customQuestions, setCustomQuestions] = useState<Question[]>([]);
  const [newQuestion, setNewQuestion] = useState('');
  const [newOptions, setNewOptions] = useState(['', '', '', '']);
  const [newCorrectAnswer, setNewCorrectAnswer] = useState<number>(-1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<QuizState | null>(null);

  // Check for retry data on component mount
  useEffect(() => {
    const retryData = sessionStorage.getItem('retryActivity');
    if (retryData) {
      const { content, topic: savedTopic } = JSON.parse(retryData);
      if (content.questions) {
        setTopic(savedTopic);
        setQuizState({
          questions: content.questions,
          currentAnswers: new Array(content.questions.length).fill(-1),
          submitted: false
        });
      }
      sessionStorage.removeItem('retryActivity');
    }
  }, []);

  const handleAddCustomQuestion = () => {
    if (newQuestion.trim() && newOptions.every(opt => opt.trim()) && newCorrectAnswer >= 0) {
      setCustomQuestions(prev => [...prev, {
        question: newQuestion.trim(),
        options: newOptions.map(opt => opt.trim()),
        correctAnswer: newCorrectAnswer
      }]);
      setNewQuestion('');
      setNewOptions(['', '', '', '']);
      setNewCorrectAnswer(-1);
    }
  };

  const handleRemoveQuestion = (index: number) => {
    setCustomQuestions(prev => prev.filter((_, i) => i !== index));
  };

  const handleStartCustomQuiz = () => {
    if (customQuestions.length > 0) {
      setQuizState({
        questions: customQuestions,
        currentAnswers: new Array(customQuestions.length).fill(-1),
        submitted: false
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await generateQuiz(topic);
      setQuizState({
        questions: result.questions,
        currentAnswers: new Array(result.questions.length).fill(-1),
        submitted: false
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to generate quiz');
    }
    setLoading(false);
  };

  const handleAnswerSelect = (questionIndex: number, answerIndex: number) => {
    if (quizState && !quizState.submitted) {
      setQuizState({
        ...quizState,
        currentAnswers: quizState.currentAnswers.map((current, i) => 
          i === questionIndex ? answerIndex : current
        )
      });
    }
  };

  const handleQuizSubmit = () => {
    if (quizState) {
      const score = calculateScore();
      const percentage = Math.round((score / quizState.questions.length) * 100);
      
      // Save to history
      saveToHistory('quiz', topic || 'Custom Quiz', percentage, {
        questions: quizState.questions,
        answers: quizState.currentAnswers,
        startTime: Date.now() - 300000 // Approximate 5 minutes for quiz
      });

      setQuizState({
        ...quizState,
        submitted: true
      });
    }
  };

  const calculateScore = () => {
    if (!quizState) return 0;
    return quizState.questions.reduce((score, question, index) => 
      question.correctAnswer === quizState.currentAnswers[index] ? score + 1 : score
    , 0);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-gradient-to-br from-indigo-50 via-white to-purple-50 rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-8">
            Create a Quiz
          </h1>
          
          <UsageStatus feature="make-quiz" />
          
          {!quizState && !isCustomMode && (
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
                    placeholder="e.g., World War II, Photosynthesis, Shakespeare"
                    required
                  />
                </div>
                
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 transition-all duration-300 disabled:opacity-50 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  {loading ? 'Generating Quiz...' : 'Generate Quiz'}
                </button>
              </form>
            </div>
          )}
          
          {!quizState && isCustomMode && (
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
                    Question
                  </label>
                  <input
                    type="text"
                    id="question"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="Enter your question"
                  />
                </div>
                
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-gray-700">Answer Options</label>
                  {newOptions.map((option, index) => (
                    <div key={index} className="flex gap-2 items-center">
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => {
                          const newOpts = [...newOptions];
                          newOpts[index] = e.target.value;
                          setNewOptions(newOpts);
                        }}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder={`Option ${index + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() => setNewCorrectAnswer(index)}
                        className={`px-3 py-2 rounded-lg ${
                          newCorrectAnswer === index
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                      >
                        Correct
                      </button>
                    </div>
                  ))}
                </div>

                <button
                  onClick={handleAddCustomQuestion}
                  disabled={!newQuestion.trim() || !newOptions.every(opt => opt.trim()) || newCorrectAnswer < 0}
                  className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-150 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add Question
                </button>
              </div>

              {customQuestions.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Your Questions</h3>
                  <div className="grid gap-4">
                    {customQuestions.map((q, index) => (
                      <div key={index} className="bg-gray-50 p-4 rounded-lg">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-medium text-gray-900">{q.question}</p>
                            <div className="mt-2 space-y-1">
                              {q.options.map((opt, optIndex) => (
                                <p
                                  key={optIndex}
                                  className={`text-sm ${
                                    optIndex === q.correctAnswer
                                      ? 'text-green-600 font-medium'
                                      : 'text-gray-600'
                                  }`}
                                >
                                  {optIndex === q.correctAnswer && '✓ '}
                                  {opt}
                                </p>
                              ))}
                            </div>
                          </div>
                          <button
                            onClick={() => handleRemoveQuestion(index)}
                            className="text-gray-400 hover:text-red-500"
                          >
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    onClick={handleStartCustomQuiz}
                    className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-green-700 transition-colors duration-150 flex items-center justify-center gap-2"
                  >
                    <Save className="w-5 h-5" />
                    Start Quiz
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

          {quizState && (
            <div className="space-y-8">
              {quizState.questions.map((question, questionIndex) => (
                <div key={questionIndex} className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-6 shadow-md">
                  <h3 className="text-lg font-medium bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">
                    {questionIndex + 1}. {question.question}
                  </h3>
                  <div className="space-y-3">
                    {question.options.map((option, optionIndex) => (
                      <button
                        key={optionIndex}
                        onClick={() => handleAnswerSelect(questionIndex, optionIndex)}
                        disabled={quizState.submitted}
                        className={`w-full text-left p-4 rounded-lg transition-all duration-300 ${
                          quizState.currentAnswers[questionIndex] === optionIndex
                            ? 'bg-white/90 border-2 border-indigo-500 shadow-md transform scale-[1.02]'
                            : 'bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-indigo-500 hover:shadow-md hover:scale-[1.02]'
                        } ${
                          quizState.submitted
                            ? optionIndex === question.correctAnswer
                              ? 'bg-green-50 border-green-500 shadow-md'
                              : quizState.currentAnswers[questionIndex] === optionIndex
                                ? 'bg-red-50 border-red-500 shadow-md'
                                : ''
                            : ''
                        }`}
                      >
                        <div className="flex items-center">
                          <span className="flex-1">{option}</span>
                          {quizState.submitted && (
                            optionIndex === question.correctAnswer ? (
                              <CheckCircle2 className="w-5 h-5 text-green-500" />
                            ) : quizState.currentAnswers[questionIndex] === optionIndex ? (
                              <XCircle className="w-5 h-5 text-red-500" />
                            ) : null
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}

              {!quizState.submitted ? (
                <button
                  onClick={handleQuizSubmit}
                  disabled={quizState.currentAnswers.includes(-1)}
                  className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-6 rounded-lg font-medium hover:opacity-90 transition-all duration-300 disabled:opacity-50 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Submit Quiz
                </button>
              ) : (
                <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-6 text-center shadow-lg">
                  <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-2">
                    Your Score: {calculateScore()} / {quizState.questions.length}
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {calculateScore() === quizState.questions.length
                      ? 'Perfect score! Excellent work! 🎉'
                      : calculateScore() >= quizState.questions.length / 2
                      ? 'Good job! Keep practicing to improve! 👍'
                      : 'Keep studying and try again! 💪'}
                  </p>
                  <button
                    onClick={() => setQuizState(null)}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg font-medium hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                  >
                    Create New Quiz
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
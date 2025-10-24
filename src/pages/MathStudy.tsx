import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { generateMathProblems } from '../lib/openai';
import UsageStatus from '../components/UsageStatus';
import { useAuth } from '../contexts/AuthContext';

interface Problem {
  question: string;
  solution: string[];
  answer: string;
}

export default function MathStudy() {
  const [topic, setTopic] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [problems, setProblems] = useState<Problem[]>([]);
  const [expandedSolutions, setExpandedSolutions] = useState<Set<number>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [userAnswers, setUserAnswers] = useState<string[]>([]);
  const [checkedAnswers, setCheckedAnswers] = useState<boolean[]>([]);

  // Check for retry data on component mount
  useEffect(() => {
    const retryData = sessionStorage.getItem('retryActivity');
    if (retryData) {
      const { content, topic: savedTopic } = JSON.parse(retryData);
      if (content.problems) {
        setTopic(savedTopic);
        setProblems(content.problems);
        setUserAnswers(new Array(content.problems.length).fill(''));
        setCheckedAnswers(new Array(content.problems.length).fill(false));
      }
      sessionStorage.removeItem('retryActivity');
    }
  }, []);

  // Check if user has pro access
  const hasPro = user?.user_metadata?.plan === 'pro' || user?.user_metadata?.plan === 'premium';
  const maxProblems = hasPro ? 5 : 2; // Limit free users to 2 problems
  const showSteps = hasPro; // Only show step-by-step solutions for pro users

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setUserAnswers([]);
    setCheckedAnswers([]);
    try {
      const result = await generateMathProblems(topic, difficulty);
      setProblems(result.problems.slice(0, maxProblems));
      setUserAnswers(new Array(result.problems.length).fill(''));
      setCheckedAnswers(new Array(result.problems.length).fill(false));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to generate problems');
    }
    setLoading(false);
  };

  const handleUpgradeClick = () => {
    const upgradeUrl = "https://buy.stripe.com/3cIeVc6au252eow4SIc3m0a";
    window.open(upgradeUrl, '_blank');
  };

  // Show upgrade message for non-pro users
  const showUpgradeMessage = !hasPro;

  const handleAnswerSubmit = (index: number) => {
    const userAnswer = userAnswers[index].trim();
    const correctAnswer = problems[index].answer.trim();
    
    setCheckedAnswers(prev => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
    
    if (userAnswer.toLowerCase() === correctAnswer.toLowerCase()) {
      toggleSolution(index);
    }
  };

  const toggleSolution = (index: number) => {
    setExpandedSolutions(prev => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Math Study</h1>
          
          <UsageStatus feature="math-study" />
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="topic" className="block text-sm font-medium text-gray-700 mb-2">
                Math Topic
              </label>
              {showUpgradeMessage && (
                <div className="mb-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-amber-800">
                    <strong>Free Plan Limitations:</strong>
                    <ul className="list-disc list-inside mt-2">
                      <li>Limited to 2 problems per session</li>
                      <li>Step-by-step solutions not available</li>
                    </ul>
                    <button onClick={handleUpgradeClick} className="mt-2 text-indigo-600 hover:text-indigo-500 font-medium">Upgrade to Pro →</button>
                  </p>
                </div>
              )}
              <select
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                required
              >
                <option value="">Select a topic</option>
                <option value="algebra">Algebra</option>
                <option value="geometry">Geometry</option>
                <option value="calculus">Calculus</option>
                <option value="statistics">Statistics</option>
                <option value="trigonometry">Trigonometry</option>
              </select>
            </div>

            <div>
              <label htmlFor="difficulty" className="block text-sm font-medium text-gray-700 mb-2">
                Difficulty Level
              </label>
              <div className="grid grid-cols-3 gap-4">
                {['easy', 'medium', 'hard'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`py-2 px-4 rounded-lg font-medium capitalize ${
                      difficulty === level
                        ? 'bg-indigo-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading || !topic}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-150 disabled:opacity-50"
            >
              {loading ? 'Generating Problems...' : 'Generate Math Problems'}
            </button>
          </form>
          
          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {problems.length > 0 && (
            <div className="mt-8 space-y-6">
              <h2 className="text-xl font-semibold text-gray-900">Practice Problems</h2>
              {problems.map((problem, index) => (
                <div key={index} className="bg-white border border-gray-200 rounded-lg p-6">
                  <div className="flex justify-between items-start">
                    <h3 className="text-lg font-medium text-gray-900">Problem {index + 1}</h3>
                    <span className="text-sm text-gray-500">{difficulty} difficulty</span>
                  </div>
                  <p className="mt-4 text-gray-700 whitespace-pre-wrap">{problem.question}</p>
                  
                  <div className="mt-4 flex gap-4">
                    <input
                      type="text"
                      value={userAnswers[index] || ''}
                      onChange={(e) => {
                        const next = [...userAnswers];
                        next[index] = e.target.value;
                        setUserAnswers(next);
                      }}
                      placeholder="Enter your answer..."
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                      disabled={checkedAnswers[index]}
                    />
                    <button
                      onClick={() => handleAnswerSubmit(index)}
                      disabled={checkedAnswers[index]}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                    >
                      Check Answer
                    </button>
                  </div>
                  
                  {checkedAnswers[index] && (
                    <div className={`mt-4 p-4 rounded-lg ${
                      userAnswers[index].trim().toLowerCase() === problem.answer.trim().toLowerCase()
                        ? 'bg-green-50 text-green-800'
                        : 'bg-red-50 text-red-800'
                    }`}>
                      {userAnswers[index].trim().toLowerCase() === problem.answer.trim().toLowerCase()
                        ? 'Correct! Well done! 🎉'
                        : `Incorrect. Let's see how to solve this.`}
                    </div>
                  )}
                  
                  {showSteps && <div className="mt-4">
                    <button
                      onClick={() => toggleSolution(index)}
                      className="flex items-center text-indigo-600 hover:text-indigo-500"
                    >
                      {expandedSolutions.has(index) ? (
                        <>
                          <ChevronUp className="w-5 h-5 mr-1" />
                          Hide Solution
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-5 h-5 mr-1" />
                          Show Solution
                        </>
                      )}
                    </button>
                    {expandedSolutions.has(index) && (
                      <div className="mt-4 pl-4 border-l-4 border-indigo-200">
                        <div className="space-y-4">
                          {problem.solution.map((step, stepIndex) => (
                            <p key={stepIndex} className="text-gray-600">
                              Step {stepIndex + 1}: {step}
                            </p>
                          ))}
                          <p className="font-medium text-gray-900 mt-4">
                            Final Answer: {problem.answer}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>}
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 bg-gray-50 p-6 rounded-lg">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Study Tips</h3>
            <ul className="list-disc list-inside text-gray-600 space-y-2">
              <li>Start with easier problems and gradually increase difficulty</li>
              <li>Practice solving similar problems multiple times</li>
              <li>Write down each step of your solution</li>
              <li>Review your mistakes to understand where you went wrong</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
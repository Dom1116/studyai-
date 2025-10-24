import React, { useState, useRef, useEffect } from 'react';
import { ArrowLeft, Send, BookOpen, Loader, Lightbulb, Calculator, ListChecks, ChevronDown, ChevronUp, Camera, X, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { openai } from '../lib/openai';
import UsageStatus from '../components/UsageStatus';

interface Message {
  role: 'assistant' | 'user';
  content: string;
  steps?: Step[];
  images?: string[];
}

interface Step {
  stepNumber: number;
  explanation: string;
  work: string;
  result: string;
}

export default function HomeworkHelper() {
  const [messages, setMessages] = useState<Message[]>([{
    role: 'assistant',
    content: 'Hi! I\'m your Homework Helper. I can help you work through any problem step-by-step or provide complete solutions. What do you need help with?'
  }]);
  const [input, setInput] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState<'stepByStep' | 'fullSolution'>('stepByStep');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { trackProgress } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newImages = [...images, ...files].slice(0, 3);
    setImages(newImages);

    const newPreviews: string[] = [];
    newImages.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        newPreviews.push(reader.result as string);
        if (newPreviews.length === newImages.length) {
          setImagePreviews(newPreviews);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() && images.length === 0) return;

    const userMessage = input.trim();
    const userImages = [...imagePreviews];

    setInput('');
    setImages([]);
    setImagePreviews([]);

    setMessages(prev => [...prev, {
      role: 'user',
      content: userMessage || 'Please help me with this problem',
      images: userImages
    }]);

    setLoading(true);

    try {
      let response: Message;

      if (mode === 'stepByStep') {
        response = await getStepByStepHelp(userMessage, images);
      } else {
        response = await getFullSolution(userMessage, images);
      }

      setMessages(prev => [...prev, response]);

      // Track usage
      await trackProgress('homework-helper', null, {
        question: userMessage,
        mode,
        hasImages: images.length > 0,
        startTime: Date.now()
      });
    } catch (error) {
      console.error('Error getting AI response:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again.'
      }]);
    }

    setLoading(false);
  };

  const getStepByStepHelp = async (question: string, images: File[]): Promise<Message> => {
    const prompt = `You are a patient homework tutor. Help the student solve this problem step-by-step.

For each step, provide:
1. Clear explanation of what we're doing and why
2. The actual work/calculation
3. The result of that step

Format your response as JSON:
{
  "introduction": "Brief overview of the problem and approach",
  "steps": [
    {
      "stepNumber": 1,
      "explanation": "Why we're doing this step",
      "work": "The actual calculation or reasoning",
      "result": "What we get from this step"
    }
  ],
  "conclusion": "Summary and final answer with encouragement"
}

${question ? `Problem: ${question}` : 'Please analyze the image(s) and help solve the problem shown.'}`;

    const messages: any[] = [];

    if (images.length > 0) {
      const imageContents = await Promise.all(
        images.map(async (image) => {
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(image);
          });
        })
      );

      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          ...imageContents.map(url => ({
            type: 'image_url',
            image_url: { url }
          }))
        ]
      });
    } else {
      messages.push({
        role: 'user',
        content: prompt
      });
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 2000,
      temperature: 0.5
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from AI');
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        role: 'assistant',
        content: content
      };
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return {
      role: 'assistant',
      content: `${parsed.introduction}\n\n${parsed.conclusion}`,
      steps: parsed.steps
    };
  };

  const getFullSolution = async (question: string, images: File[]): Promise<Message> => {
    const prompt = `Provide a complete solution to this problem. Include:
1. The final answer clearly stated
2. All work shown
3. Brief explanation of the approach

${question ? `Problem: ${question}` : 'Please analyze the image(s) and provide the complete solution.'}`;

    const messages: any[] = [];

    if (images.length > 0) {
      const imageContents = await Promise.all(
        images.map(async (image) => {
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result as string);
            reader.onerror = reject;
            reader.readAsDataURL(image);
          });
        })
      );

      messages.push({
        role: 'user',
        content: [
          { type: 'text', text: prompt },
          ...imageContents.map(url => ({
            type: 'image_url',
            image_url: { url }
          }))
        ]
      });
    } else {
      messages.push({
        role: 'user',
        content: prompt
      });
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages,
      max_tokens: 1500,
      temperature: 0.3
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from AI');
    }

    return {
      role: 'assistant',
      content: content
    };
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-indigo-600 to-purple-600">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-8 h-8" />
                  Homework Helper
                </h1>
                <p className="text-indigo-100 mt-2">
                  Get step-by-step guidance or complete solutions for any problem
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gray-50 border-b">
            <UsageStatus feature="homework-helper" />
          </div>

          {/* Mode Toggle */}
          <div className="p-4 bg-gray-50 border-b">
            <div className="flex items-center justify-center gap-4">
              <span className="text-sm text-gray-600 font-medium">Help Mode:</span>
              <div className="flex bg-white rounded-lg p-1 shadow-sm">
                <button
                  onClick={() => setMode('stepByStep')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                    mode === 'stepByStep'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <ListChecks className="w-4 h-4" />
                  Step-by-Step
                </button>
                <button
                  onClick={() => setMode('fullSolution')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                    mode === 'fullSolution'
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  <Calculator className="w-4 h-4" />
                  Full Solution
                </button>
              </div>
            </div>
            <p className="text-xs text-gray-500 text-center mt-2">
              {mode === 'stepByStep'
                ? 'Get guided help with detailed explanations for each step'
                : 'Get the complete solution with all work shown'}
            </p>
          </div>

          <div className="h-[600px] flex flex-col">
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((message, index) => (
                <MessageBubble key={index} message={message} />
              ))}
              {loading && (
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl px-4 py-3 shadow-sm">
                    <Loader className="w-5 h-5 animate-spin text-indigo-600" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="p-4 border-t bg-gray-50">
              {/* Image Upload Section */}
              {imagePreviews.length > 0 && (
                <div className="mb-3 flex gap-2">
                  {imagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <img
                        src={preview}
                        alt={`Upload ${index + 1}`}
                        className="w-20 h-20 object-cover rounded-lg border-2 border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <form onSubmit={handleSubmit} className="flex gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-gray-200 text-gray-700 p-3 rounded-lg hover:bg-gray-300 transition-colors"
                  title="Upload image"
                >
                  <Camera className="w-5 h-5" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  className="hidden"
                  capture="environment"
                />
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your question or upload an image..."
                  className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                />
                <button
                  type="submit"
                  disabled={loading || (!input.trim() && images.length === 0)}
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:opacity-90 transition-all duration-300 disabled:opacity-50 flex items-center gap-2 shadow-md hover:shadow-lg"
                >
                  <Send className="w-5 h-5" />
                  Send
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-indigo-600" />
            Tips for Best Results
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div className="space-y-2">
              <p>• Be specific about what you need help with</p>
              <p>• Upload clear photos of your homework problems</p>
              <p>• Use step-by-step mode to learn the process</p>
            </div>
            <div className="space-y-2">
              <p>• You can upload up to 3 images per question</p>
              <p>• Combine text and images for best results</p>
              <p>• Ask follow-up questions if anything is unclear</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const [expandedSteps, setExpandedSteps] = useState<Set<number>>(new Set());

  const toggleStep = (stepNum: number) => {
    setExpandedSteps(prev => {
      const newSet = new Set(prev);
      if (newSet.has(stepNum)) {
        newSet.delete(stepNum);
      } else {
        newSet.add(stepNum);
      }
      return newSet;
    });
  };

  if (message.role === 'user') {
    return (
      <div className="flex items-start gap-3 flex-row-reverse">
        <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold">
          U
        </div>
        <div className="flex-1">
          {message.images && message.images.length > 0 && (
            <div className="flex gap-2 mb-2 justify-end">
              {message.images.map((img, idx) => (
                <img key={idx} src={img} alt={`User upload ${idx + 1}`} className="w-24 h-24 object-cover rounded-lg border-2 border-purple-200" />
              ))}
            </div>
          )}
          <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl px-4 py-3 shadow-md">
            <p className="whitespace-pre-wrap">{message.content}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
        <BookOpen className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1">
        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl px-4 py-3 shadow-sm">
          <p className="text-gray-900 whitespace-pre-wrap">{message.content}</p>
        </div>

        {message.steps && message.steps.length > 0 && (
          <div className="mt-3 space-y-2">
            {message.steps.map((step) => (
              <div key={step.stepNumber} className="bg-white rounded-xl shadow-md overflow-hidden border border-indigo-100">
                <button
                  onClick={() => toggleStep(step.stepNumber)}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 text-white flex items-center justify-center font-bold text-sm">
                      {step.stepNumber}
                    </div>
                    <span className="font-semibold text-gray-900">Step {step.stepNumber}</span>
                  </div>
                  {expandedSteps.has(step.stepNumber) ? (
                    <ChevronUp className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  )}
                </button>

                {expandedSteps.has(step.stepNumber) && (
                  <div className="p-4 pt-0 space-y-3">
                    <div className="bg-blue-50 rounded-lg p-3">
                      <h4 className="text-sm font-semibold text-blue-900 mb-1">Why this step:</h4>
                      <p className="text-sm text-gray-700">{step.explanation}</p>
                    </div>
                    <div className="bg-green-50 rounded-lg p-3">
                      <h4 className="text-sm font-semibold text-green-900 mb-1">Work:</h4>
                      <p className="text-sm text-gray-700 font-mono">{step.work}</p>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3">
                      <h4 className="text-sm font-semibold text-purple-900 mb-1">Result:</h4>
                      <p className="text-sm text-gray-700 font-semibold">{step.result}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { assistWithEssay } from '../lib/openai';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import UsageStatus from '../components/UsageStatus';

interface Source {
  author: string;
  title: string;
  publication: string;
  year: number;
  url?: string;
}

export default function MakeEssay() {
  const [prompt, setPrompt] = useState('');
  const [essay, setEssay] = useState('');
  const [wordCount, setWordCount] = useState<number>(0);
  const [sources, setSources] = useState<Source[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await assistWithEssay(prompt);
      setEssay(result.essay);
      setWordCount(result.wordCount);
      setSources(result.sources);
    } catch (error) {
      console.error('Error generating essay outline:', error);
      setError(error instanceof Error ? error.message : 'Failed to generate essay');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>
        
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Essay Assistant</h1>
          
          <UsageStatus feature="make-essay" />
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 mb-2">
                Enter Essay Topic or Writing Prompt
              </label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-32"
                placeholder="e.g., 'The impact of social media on modern society' or 'Analyze the themes in Shakespeare's Macbeth'"
                required
              />
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 px-6 rounded-lg font-medium hover:bg-indigo-700 transition-colors duration-150 disabled:opacity-50"
            >
              {loading ? 'Writing Essay...' : 'Generate Essay'}
            </button>
          </form>

          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-600">{error}</p>
            </div>
          )}

          {essay && (
            <div className="mt-8">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-900">Generated Essay</h2>
                <div className="text-sm text-gray-600">
                  Word Count: {wordCount}
                </div>
                <button
                  onClick={() => {
                    const fullText = `${essay}\n\nSources:\n${sources.map(s => 
                      `${s.author}. (${s.year}). ${s.title}. ${s.publication}${s.url ? `. ${s.url}` : ''}`
                    ).join('\n')}`;
                    navigator.clipboard.writeText(fullText);
                  }}
                  className="text-indigo-600 hover:text-indigo-500 text-sm font-medium"
                >
                  Copy to Clipboard
                </button>
              </div>
              <div className="bg-gray-50 p-6 rounded-lg prose prose-indigo max-w-none mb-6">
                {essay.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="mb-4 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </div>
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Sources</h3>
                <div className="space-y-4">
                  {sources.map((source, index) => (
                    <div key={index} className="text-sm text-gray-600">
                      {source.author}. ({source.year}). {source.title}. <em>{source.publication}</em>.
                      {source.url && (
                        <a 
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 text-indigo-600 hover:text-indigo-500"
                        >
                          View Source
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
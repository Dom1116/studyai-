import React, { useState, useEffect, useRef } from 'react';
import { gradeAssignment } from '../lib/openai';
import { ArrowLeft, Upload, Camera, X, FileText, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { saveToHistory } from '../lib/history';
import UsageStatus from '../components/UsageStatus';

export default function AIGrader() {
  const [text, setText] = useState('');
  const [assignmentType, setAssignmentType] = useState<'essay' | 'homework' | 'math' | 'other'>('essay');
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [feedback, setFeedback] = useState('');
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check for retry data on component mount
  useEffect(() => {
    const retryData = sessionStorage.getItem('retryActivity');
    if (retryData) {
      const { content } = JSON.parse(retryData);
      if (content.essay) {
        setText(content.essay);
      }
      sessionStorage.removeItem('retryActivity');
    }
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Limit to 5 images
    const newImages = [...images, ...files].slice(0, 5);
    setImages(newImages);

    // Create previews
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

    if (!text.trim() && images.length === 0) {
      alert('Please provide either text or upload images of your work.');
      return;
    }

    setLoading(true);
    setFeedback('');

    try {
      const result = await gradeAssignment(text, images, assignmentType);

      // Save to history
      await saveToHistory('ai-grader', `${assignmentType.charAt(0).toUpperCase() + assignmentType.slice(1)} Grading`, null, {
        text,
        assignmentType,
        imageCount: images.length,
        feedback: result,
        startTime: Date.now()
      });

      setFeedback(result || '');
    } catch (error) {
      console.error('Error grading assignment:', error);
      alert('Failed to grade assignment. Please try again.');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/" className="inline-flex items-center text-indigo-600 hover:text-indigo-500 mb-8 transition-colors">
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Home
        </Link>

        <div className="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-2">
              AI Assignment Grader
            </h1>
            <p className="text-gray-600">
              Upload images or paste text of your work for instant AI-powered feedback
            </p>
          </div>

          <UsageStatus feature="ai-grader" />

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Assignment Type Selector */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-3">
                Assignment Type
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { value: 'essay', label: 'Essay', icon: FileText },
                  { value: 'homework', label: 'Homework', icon: FileText },
                  { value: 'math', label: 'Math', icon: FileText },
                  { value: 'other', label: 'Other', icon: FileText }
                ].map(({ value, label, icon: Icon }) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setAssignmentType(value as any)}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-all duration-200 ${
                      assignmentType === value
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700 font-medium'
                        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Image Upload Section */}
            <div>
              <label className="block text-sm font-medium text-gray-900 mb-3">
                Upload Images (Optional - Max 5)
              </label>

              <div className="space-y-4">
                {/* Upload Button */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg"
                  >
                    <Camera className="w-5 h-5" />
                    Take/Upload Photo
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
                  {images.length > 0 && (
                    <span className="flex items-center text-sm text-gray-600 px-4 py-3 bg-gray-100 rounded-lg">
                      <ImageIcon className="w-4 h-4 mr-2" />
                      {images.length} image{images.length !== 1 ? 's' : ''} selected
                    </span>
                  )}
                </div>

                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-40 object-cover rounded-lg border-2 border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Text Input Section */}
            <div>
              <label htmlFor="text" className="block text-sm font-medium text-gray-900 mb-2">
                Or Paste Your Work Here
              </label>
              <textarea
                id="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-64 bg-white shadow-sm"
                placeholder="Paste your essay, homework, or any assignment here for AI evaluation..."
              />
            </div>

            <button
              type="submit"
              disabled={loading || (!text.trim() && images.length === 0)}
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 px-6 rounded-lg font-medium hover:opacity-90 transition-all duration-300 disabled:opacity-50 shadow-md hover:shadow-lg transform hover:-translate-y-0.5 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                  Grading Your Work...
                </>
              ) : (
                <>
                  <Upload className="w-5 h-5" />
                  Grade My Work
                </>
              )}
            </button>
          </form>

          {feedback && (
            <div className="mt-8">
              <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-purple-600 mb-4">
                Grading Feedback
              </h2>
              <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-xl shadow-md">
                <div className="bg-white/80 backdrop-blur-sm rounded-lg p-6 prose prose-indigo max-w-none">
                  <div className="whitespace-pre-wrap text-gray-800">
                    {feedback}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tips Section */}
        <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 shadow-md">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Tips for Best Results</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-700">
            <div className="space-y-2">
              <p>• Take clear, well-lit photos of your work</p>
              <p>• Make sure text is readable and not blurry</p>
              <p>• Include all pages of multi-page assignments</p>
            </div>
            <div className="space-y-2">
              <p>• Select the correct assignment type for better feedback</p>
              <p>• You can combine text and images</p>
              <p>• Wait for complete analysis before submitting again</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

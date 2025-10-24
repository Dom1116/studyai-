import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  color?: 'indigo' | 'purple' | 'blue' | 'green';
  text?: string;
}

export default function LoadingSpinner({ 
  size = 'md', 
  color = 'indigo', 
  text 
}: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };

  const colorClasses = {
    indigo: 'border-indigo-600',
    purple: 'border-purple-600',
    blue: 'border-blue-600',
    green: 'border-green-600'
  };

  return (
    <div className="flex flex-col items-center justify-center">
      <div 
        className={`${sizeClasses[size]} ${colorClasses[color]} border-4 border-t-transparent rounded-full animate-spin`}
      />
      {text && (
        <p className={`mt-3 text-${color}-600 font-medium`}>
          {text}
        </p>
      )}
    </div>
  );
}
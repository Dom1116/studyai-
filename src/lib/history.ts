// Mock history service - no database needed
export const saveToHistory = async (
  activityType: string,
  topic: string,
  score: number | null,
  content: any = {},
) => {
  // Mock implementation - just log to console
  console.log('History saved:', {
    activityType,
    topic,
    score,
    content,
    timestamp: new Date().toISOString()
  });
  
  // Store in localStorage for basic persistence
  try {
    const history = JSON.parse(localStorage.getItem('study_history') || '[]');
    history.unshift({
      id: Date.now().toString(),
      activityType,
      topic,
      score,
      content,
      timestamp: new Date().toISOString()
    });
    
    // Keep only last 50 entries
    if (history.length > 50) {
      history.splice(50);
    }
    
    localStorage.setItem('study_history', JSON.stringify(history));
  } catch (error) {
    console.warn('Failed to save to localStorage:', error);
  }
};
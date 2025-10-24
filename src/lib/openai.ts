import OpenAI from 'openai';

export const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true
});

// Cost tracking and limits
const DAILY_COST_LIMIT = 10.00; // $10 per day limit

const getCostTracker = () => {
  const today = new Date().toDateString();
  const stored = localStorage.getItem('ai_cost_tracker');
  const tracker = stored ? JSON.parse(stored) : { date: today, cost: 0 };
  
  if (tracker.date !== today) {
    tracker.date = today;
    tracker.cost = 0;
  }
  
  return tracker;
};

function getYouTubeVideoId(url: string) {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const match = url.match(regex);
  return match?.[1];
}

async function getYouTubeTranscript(videoId: string) {
  try {
    const apiKey = import.meta.env.VITE_YOUTUBE_API_KEY;
    const videoUrl = `https://www.googleapis.com/youtube/v3/videos?part=snippet&id=${videoId}&key=${apiKey}`;
    const captionsUrl = `https://www.googleapis.com/youtube/v3/captions?part=snippet&videoId=${videoId}&key=${apiKey}`;

    const [videoResponse, captionsResponse] = await Promise.all([
      fetch(videoUrl),
      fetch(captionsUrl)
    ]);

    const [videoData, captionsData] = await Promise.all([
      videoResponse.json(),
      captionsResponse.json()
    ]);

    if (!videoData?.items?.length) {
      throw new Error('Video not found or is not accessible');
    }

    const description = videoData.items[0].snippet.description;
    if (!description) {
      throw new Error('No content available for this video');
    }

    return description;
  } catch (error) {
    console.error('Error fetching YouTube transcript:', error);
    throw error instanceof Error ? error : new Error('Failed to fetch video transcript');
  }
}

export async function fetchAndSummarizeUrl(url: string) {
  try {
    const tracker = getCostTracker();
    const estimatedCost = 0.03; // Estimated cost for URL summarization
    
    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    let content = '';
    
    // Check if it's a YouTube URL
    const videoId = getYouTubeVideoId(url);
    if (videoId) {
      content = await getYouTubeTranscript(videoId);
    } else {
      // For other URLs, we'd need a web scraping service
      // For now, throw an error for non-YouTube URLs
      throw new Error('Only YouTube URLs are currently supported');
    }

    const prompt = `Please provide a comprehensive summary of the following content. Include:
    1. Main topics and key points
    2. Important concepts or definitions
    3. Any actionable insights or conclusions
    
    Content: ${content}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1500,
      temperature: 0.3
    });

    const summary = response.choices[0]?.message?.content;
    if (!summary) {
      throw new Error('No response from OpenAI');
    }

    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return {
      summary,
      originalUrl: url,
      wordCount: summary.split(' ').length,
      sourceType: videoId ? 'youtube' : 'web'
    };
  } catch (error) {
    console.error('Error fetching and summarizing URL:', error);
    throw error instanceof Error ? error : new Error('Failed to fetch and summarize URL');
  }
}

export async function summarizeText(text: string) {
  try {
    const tracker = getCostTracker();
    const estimatedCost = 0.02; // Estimated cost for text summarization
    
    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    const prompt = `Please provide a comprehensive summary of the following text. Include:
    1. Main topics and key points
    2. Important concepts or definitions
    3. Any actionable insights or conclusions
    
    Text: ${text}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 1500,
      temperature: 0.3
    });

    const summary = response.choices[0]?.message?.content;
    if (!summary) {
      throw new Error('No response from OpenAI');
    }

    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return {
      summary,
      wordCount: summary.split(' ').length,
      originalLength: text.split(' ').length
    };
  } catch (error) {
    console.error('Error summarizing text:', error);
    throw error instanceof Error ? error : new Error('Failed to summarize text');
  }
}

export async function generateQuiz(topic: string, difficulty: string = 'medium', questionCount: number = 5) {
  try {
    const tracker = getCostTracker();
    const estimatedCost = 0.01; // Estimated cost for quiz generation
    
    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    const prompt = `Create a ${difficulty} level quiz about ${topic} with ${questionCount} multiple choice questions. 
    Format the response as a JSON object with a "questions" array. Each question should have:
    - question: the question text
    - options: array of 4 answer choices
    - correctAnswer: the index (0-3) of the correct answer
    - explanation: brief explanation of why the answer is correct`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
      temperature: 0.7
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Clean the response to extract valid JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Error generating quiz:', error);
    if (error instanceof SyntaxError) {
      throw new Error('Failed to parse quiz data. Please try again.');
    }
    throw error instanceof Error ? error : new Error('Failed to generate quiz');
  }
}

export async function generateFlashcards(topic: string, count: number = 10) {
  try {
    const tracker = getCostTracker();
    const estimatedCost = 0.02; // Estimated cost for flashcard generation
    
    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    const prompt = `Create ${count} flashcards about ${topic}. 
    Format the response as a JSON object with a "flashcards" array. Each flashcard should have:
    - question: the question or term on the front of the card
    - answer: the answer or definition on the back of the card
    
    Make the flashcards educational and cover key concepts about ${topic}.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
      temperature: 0.7
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Clean the response to extract valid JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Error generating flashcards:', error);
    if (error instanceof SyntaxError) {
      throw new Error('Failed to parse flashcard data. Please try again.');
    }
    throw error instanceof Error ? error : new Error('Failed to generate flashcards');
  }
}

export async function assistWithEssay(prompt: string) {
  try {
    const tracker = getCostTracker();
    const estimatedCost = 0.05; // Estimated cost for essay assistance
    
    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    const systemPrompt = `You are an expert essay writing assistant. Help create a well-structured essay based on the given prompt. 
    Provide a complete essay with:
    - Clear introduction with thesis statement
    - Well-developed body paragraphs with supporting evidence
    - Strong conclusion
    - Proper academic tone and structure`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: prompt }
      ],
      max_tokens: 2500,
      temperature: 0.7
    });

    const essay = response.choices[0]?.message?.content;
    if (!essay) {
      throw new Error('No response from OpenAI');
    }

    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return {
      essay,
      wordCount: essay.split(' ').length,
      sources: [
        {
          author: 'AI Assistant',
          title: 'Generated Essay Content',
          publication: 'StudyAISmart.com',
          year: new Date().getFullYear()
        }
      ]
    };
  } catch (error) {
    console.error('Error assisting with essay:', error);
    throw error instanceof Error ? error : new Error('Failed to assist with essay');
  }
}

export async function gradeAssignment(text: string, images: File[] = [], assignmentType: string = 'essay') {
  try {
    const tracker = getCostTracker();
    const estimatedCost = images.length > 0 ? 0.05 : 0.03;

    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    let prompt = '';

    // Build prompt based on assignment type
    switch (assignmentType) {
      case 'essay':
        prompt = `You are an expert essay grader. Grade this essay comprehensively and provide detailed feedback.

Include:
1. Overall grade (A-F) and numeric score (0-100)
2. Strengths of the essay
3. Areas for improvement
4. Specific suggestions for enhancement
5. Comments on thesis, organization, evidence, analysis, grammar, and style
6. Any grammar or spelling errors found
7. Suggestions for better word choices
8. Overall comments and next steps

`;
        break;
      case 'homework':
        prompt = `You are an expert homework grader. Grade this homework assignment comprehensively.

Include:
1. Overall grade and score (0-100)
2. Correctness of answers
3. Quality of work shown
4. Areas needing improvement
5. Specific corrections needed
6. Suggestions for better understanding

`;
        break;
      case 'math':
        prompt = `You are an expert math teacher. Grade this math assignment comprehensively.

Include:
1. Overall grade and score (0-100)
2. Which problems are correct/incorrect
3. Step-by-step explanations for incorrect answers
4. Common mistakes identified
5. Suggestions for improvement
6. Concepts that need more practice

`;
        break;
      default:
        prompt = `You are an expert grader. Grade this assignment comprehensively.

Include:
1. Overall grade and score (0-100)
2. Strengths
3. Areas for improvement
4. Specific feedback
5. Suggestions for enhancement

`;
    }

    const messages: any[] = [];

    // Add images if provided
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
          {
            type: 'text',
            text: prompt + (text ? `\n\nAdditional Text:\n${text}` : '')
          },
          ...imageContents.map(url => ({
            type: 'image_url',
            image_url: { url }
          }))
        ]
      });
    } else {
      messages.push({
        role: 'user',
        content: prompt + text
      });
    }

    const response = await openai.chat.completions.create({
      model: images.length > 0 ? 'gpt-4o' : 'gpt-4o-mini',
      messages,
      max_tokens: 2000,
      temperature: 0.3
    });

    const feedback = response.choices[0]?.message?.content;
    if (!feedback) {
      throw new Error('No response from OpenAI');
    }

    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return feedback;
  } catch (error) {
    console.error('Error grading assignment:', error);
    throw error instanceof Error ? error : new Error('Failed to grade assignment');
  }
}

export async function gradeEssay(essay: string) {
  return gradeAssignment(essay, [], 'essay');
}

export async function generateMathProblems(topic: string, difficulty: string = 'medium') {
  try {
    const tracker = getCostTracker();
    const estimatedCost = 0.01; // Estimated cost for math problem generation
    
    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    const prompt = `Create 5 ${difficulty} level ${topic} problems. 
    Format the response as a JSON object with a "problems" array. Each problem should have:
    - question: the problem statement
    - solution: array of step-by-step solution steps
    - answer: the final answer
    
    Make the problems educational and appropriate for the ${difficulty} difficulty level.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2000,
      temperature: 0.7
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Clean the response to extract valid JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Error generating math problems:', error);
    if (error instanceof SyntaxError) {
      throw new Error('Failed to parse math problems. Please try again.');
    }
    throw error instanceof Error ? error : new Error('Failed to generate math problems');
  }
}

export async function getTopicInformation(topic: string) {
  try {
    const tracker = getCostTracker();
    const estimatedCost = 0.015; // Estimated cost for topic information
    
    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    const prompt = `Provide comprehensive information about "${topic}". Format the response as a JSON object with:
    - overview: A clear, engaging overview of the topic
    - keyPoints: Array of 5-7 key points about the topic
    - details: Object with subtopics as keys and detailed explanations as values
    - examples: Array of 3-5 real-world examples
    - relatedTopics: Array of 5-8 related topics to explore
    - resources: Array of educational resources (each with title and description)
    
    Make it educational and comprehensive for learning purposes.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 2500,
      temperature: 0.7
    });

    const content = response.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from OpenAI');
    }

    // Clean the response to extract valid JSON
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in response');
    }
    
    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error('Error getting topic information:', error);
    if (error instanceof SyntaxError) {
      throw new Error('Failed to parse topic information. Please try again.');
    }
    throw error instanceof Error ? error : new Error('Failed to get topic information');
  }
}

export async function transcribeAndAnalyzeAudio(audioBlob: Blob) {
  try {
    const tracker = getCostTracker();
    const estimatedCost = 0.40; // Estimated cost for audio transcription and analysis
    
    if (tracker.cost + estimatedCost > DAILY_COST_LIMIT) {
      throw new Error(`Daily cost limit of $${DAILY_COST_LIMIT} would be exceeded`);
    }

    // Convert blob to file for OpenAI API
    const audioFile = new File([audioBlob], 'recording.webm', { type: 'audio/webm' });

    // Transcribe audio
    const transcriptionResponse = await openai.audio.transcriptions.create({
      file: audioFile,
      model: 'whisper-1',
    });

    const transcription = transcriptionResponse.text;

    // Analyze transcription
    const analysisPrompt = `Analyze the following lecture transcription and provide:
    1. Main topics covered (with confidence scores)
    2. Key terms and their definitions
    3. Study questions based on the content
    4. Summary of key concepts
    
    Format as JSON with mainTopics, keyTerms, studyQuestions, and summary fields.
    
    Transcription: ${transcription}`;

    const analysisResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: analysisPrompt }],
      max_tokens: 2000,
      temperature: 0.3
    });

    const analysisContent = analysisResponse.choices[0]?.message?.content;
    if (!analysisContent) {
      throw new Error('No analysis response from OpenAI');
    }

    // Clean the response to extract valid JSON
    const jsonMatch = analysisContent.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No valid JSON found in analysis response');
    }
    
    // Update cost tracker
    tracker.cost += estimatedCost;
    localStorage.setItem('ai_cost_tracker', JSON.stringify(tracker));

    return {
      transcription,
      analysis: JSON.parse(jsonMatch[0])
    };
  } catch (error) {
    console.error('Error transcribing and analyzing audio:', error);
    if (error instanceof SyntaxError) {
      throw new Error('Failed to parse audio analysis. Please try again.');
    }
    throw error instanceof Error ? error : new Error('Failed to transcribe and analyze audio');
  }
}
const API_BASE_URL = "https://api.automatehub.dev";

// Helper to extract video ID from YouTube URL or return as-is if already an ID
export function extractVideoId(input: string): string {
  // If it's already a video ID (11 characters, alphanumeric), return it
  if (/^[a-zA-Z0-9_-]{11}$/.test(input)) {
    return input;
  }

  // Try to extract from various YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /^([a-zA-Z0-9_-]{11})$/,
  ];

  for (const pattern of patterns) {
    const match = input.match(pattern);
    if (match) {
      return match[1];
    }
  }

  throw new Error("Invalid YouTube URL or video ID");
}

interface TranscriptItem {
  text: string;
  start: number;
  duration: number;
}

interface SummaryResponse {
  summary: string;
  video_id: string;
  model: string;
}

interface WisdomResponse {
  wisdom: string;
  video_id: string;
  model: string;
}

interface ChatMessage {
  role: string;
  content: string;
}

interface ChatRequest {
  message: string;
  conversation_history?: ChatMessage[];
}

interface ChatResponse {
  response: string;
  video_id: string;
  model: string;
}

interface SearchResult {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
  publishedAt: string;
  description: string;
}

// Get transcript for a video
export async function getTranscript(
  videoId: string,
  languages = "en",
  format: "json" | "text" | "srt" | "vtt" = "json"
): Promise<TranscriptItem[] | string> {
  const id = extractVideoId(videoId);
  const params = new URLSearchParams({ languages, format });
  const response = await fetch(
    `${API_BASE_URL}/transcript/${id}?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Failed to fetch transcript: ${response.statusText}`);
  }

  return response.json();
}

interface TranscriptList {
  language: string;
  isGenerated: boolean;
  isTranslatable: boolean;
}

// List available transcripts for a video
export async function listTranscripts(videoId: string): Promise<TranscriptList[]> {
  const id = extractVideoId(videoId);
  const response = await fetch(`${API_BASE_URL}/transcript/${id}/list`);

  if (!response.ok) {
    throw new Error(
      `Failed to list transcripts: ${response.statusText}`
    );
  }

  return response.json();
}

// Summarize a video transcript
export async function summarizeTranscript(
  videoId: string,
  languages = "en",
  model = "meta-llama/llama-3.3-70b-instruct:free"
): Promise<SummaryResponse> {
  const id = extractVideoId(videoId);
  const params = new URLSearchParams({ languages, model });
  const response = await fetch(
    `${API_BASE_URL}/transcript/${id}/summarize?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Failed to summarize: ${response.statusText}`);
  }

  return response.json();
}

// Extract wisdom from a video
export async function extractWisdom(
  videoId: string,
  languages = "en",
  model = "meta-llama/llama-3.3-70b-instruct:free"
): Promise<WisdomResponse> {
  const id = extractVideoId(videoId);
  const params = new URLSearchParams({ languages, model });
  const response = await fetch(
    `${API_BASE_URL}/transcript/${id}/extract-wisdom?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Failed to extract wisdom: ${response.statusText}`);
  }

  return response.json();
}

// List available Fabric AI patterns
export async function listPatterns(): Promise<string[]> {
  const response = await fetch(`${API_BASE_URL}/patterns`);

  if (!response.ok) {
    throw new Error(`Failed to list patterns: ${response.statusText}`);
  }

  return response.json();
}

interface PatternResponse {
  result: string;
  video_id: string;
  pattern: string;
  model: string;
}

// Apply a Fabric AI pattern to a video transcript
export async function applyPattern(
  videoId: string,
  patternName: string,
  languages = "en",
  model = "meta-llama/llama-3.3-70b-instruct:free"
): Promise<PatternResponse> {
  const id = extractVideoId(videoId);
  const params = new URLSearchParams({ languages, model });
  const response = await fetch(
    `${API_BASE_URL}/transcript/${id}/pattern/${patternName}?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error(`Failed to apply pattern: ${response.statusText}`);
  }

  return response.json();
}

// Chat about a video
export async function chatAboutVideo(
  videoId: string,
  chatRequest: ChatRequest,
  languages = "en",
  model = "meta-llama/llama-3.3-70b-instruct:free"
): Promise<ChatResponse> {
  const id = extractVideoId(videoId);
  const params = new URLSearchParams({ languages, model });
  const response = await fetch(
    `${API_BASE_URL}/transcript/${id}/chat?${params.toString()}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(chatRequest),
    }
  );

  if (!response.ok) {
    throw new Error(`Failed to chat: ${response.statusText}`);
  }

  return response.json();
}

// Search YouTube videos
export async function searchYouTube(
  query: string,
  maxResults = 10
): Promise<SearchResult[]> {
  const params = new URLSearchParams({
    q: query,
    max_results: maxResults.toString(),
  });
  const response = await fetch(`${API_BASE_URL}/search?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`Failed to search: ${response.statusText}`);
  }

  return response.json();
}

export type Platform = 'General' | 'Midjourney' | 'Stable Diffusion' | 'Runway' | 'Pika' | 'Sora' | 'Kling' | 'YouTube Shorts' | 'FLUX' | 'Veo';

export interface AnalysisResult {
  description: string;
  duration: string;

  // UI Helpers (not part of AI JSON response usually, but injected)
  title?: string;
  sourceType?: 'file' | 'youtube' | 'url';
  sourceUrl?: string;

  technical: {
    aspectRatio: string;
    cameraMoves: string;
    cameraTexture: string;
    fps: string;
    framing: string;
    lens: string;
    resolution: string;
    videoType: string;
    // Additional technical fields
    stabilization?: string;
    depthOfField?: string;
    focusMode?: string;
    shutterSpeed?: string;
  };

  style: {
    aesthetic: string;
    cameraAngle: string;
    colorGrade: string;
    lighting: string;
    mood: string;
    palette: string;
    roomStyle: string;
    visualStyle: string;
    // Additional style fields
    tone?: string;
    contrast?: string;
    saturation?: string;
    texture?: string;
    era?: string;
    genre?: string;
  };

  content: {
    actions: string | { primary_action?: string; motion_direction?: string;[key: string]: any };
    characters: string | any[];
    emotions: string;
    particles: string;
    physics: string;
    textDetected: string;
    // Additional content fields
    objects?: any;
    environment_details?: any;
    textures?: string;
    light_interaction?: string;
    spatial_composition?: string;
  };

  audio: {
    dialogue: string;
    musicMood: string;
    sfx: string;
    speaker: string;
    volume: string;
    // Additional audio fields
    musicGenre?: string;
    tempo?: string;
    voiceType?: string;
    emotionalTone?: string;
    ambience?: string;
    quality?: string;
  };

  generation: {
    avoid: string;
    globalConstraints: string;
    negativePrompts: string;
    prompt: string;
    seed: string;
    transitions: string;
    platform?: Platform;
    // Additional generation fields
    styleKeywords?: string;
  };

  scenes: {
    id: number;
    start: string;
    end: string;
    action: string;
    camera: string;
    description: string;
    lighting: string;
    transition: string;
    vfx: string;
    // Standalone prompt for this scene
    prompt: string;
    // Dynamic context fields
    detectedElements: string[];
    sceneContext: string;
    dominantColors: string;
    textContent: string;
    audioContext: string;
    motionIntensity: 'static' | 'slow' | 'moderate' | 'fast' | 'intense' | string;
    uniqueAttributes: string[];
    // Per-scene technical specs
    technical: {
      cameraMoves: string;
      cameraTexture: string;
      framing: string;
      lens: string;
      aspectRatio?: string;
      fps?: string;
    };
    // Per-scene style
    style: {
      colorGrade: string;
      lighting: string;
      mood: string;
      aesthetic?: string;
      visualStyle?: string;
    };
    // Per-scene content
    content?: {
      characters: string;
      actions: string;
      emotions: string;
      objects: string;
    };
    // Allow additional dynamic properties
    [key: string]: any;
  }[];
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  result: AnalysisResult;
  favorite?: boolean;
  tags?: string[];
}

export enum AppView {
  LANDING = 'LANDING',
  HISTORY = 'HISTORY',
  PRIVACY = 'PRIVACY',
  TERMS = 'TERMS',
  IMAGE_GENERATOR = 'IMAGE_GENERATOR',
}

// Prompt Variations - 3 different styles for the same analysis
export interface PromptVariation {
  style: 'cinematic' | 'technical' | 'creative';
  name: string;
  prompt: string;
  description: string;
}

// Custom Prompt Templates - user-saved formats
export interface PromptTemplate {
  id: string;
  name: string;
  template: string; // e.g., "{{description}}, {{style.mood}}, ..."
  platform: Platform;
  createdAt: number;
}

// Audio-specific analysis
export interface AudioAnalysis {
  musicGenre: string;
  musicMood: string;
  tempo: string;
  instruments: string[];
  sfxList: string[];
  voiceCharacteristics: string;
  dialogue: string;
  ambientSounds: string;
  audioPrompt: string; // For Suno/Udio recreation
}
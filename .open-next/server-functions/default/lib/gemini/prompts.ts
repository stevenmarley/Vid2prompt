/**
 * Analysis Prompt Builder
 * Constructs the system instruction prompt for video analysis
 */

/** Platform-specific instruction map */
const PLATFORM_INSTRUCTIONS: Record<string, string> = {
    'Midjourney': 'Midjourney (v6 style, comma separated tags, --ar aspect_ratio --v 6.0)',
    'Veo': 'Google Veo (Cinematic narrative, highly detailed visual descriptions, fluid motion, specific camera control, photorealistic)',
    'Sora': 'OpenAI Sora (highly detailed, physics-aware, cinematic narrative, long descriptive flow)',
    'Kling': 'Kling AI (photorealistic, high motion fidelity, complex interaction focus)',
    'Stable Diffusion': 'Stable Diffusion (detailed booru tags or descriptive natural language, weighting)',
    'YouTube Shorts': 'YouTube Shorts (SEO optimized Title and Viral Description style)',
    'FLUX': 'FLUX (Extremely detailed, natural language, focus on texture, lighting, character details)',
    'General': 'General Video Generation (comprehensive, cinematic, highly descriptive natural language)',
};

/**
 * Build the analysis prompt for a given platform.
 * ENHANCED: Comprehensive chronological scene-by-scene analysis with detailed prompts.
 */
export function buildAnalysisPrompt(platform: string): string {
    return `
You are an expert cinematographer and AI prompt engineer specializing in video analysis.
Your task is to analyze this video FRAME BY FRAME, CHRONOLOGICALLY, and extract detailed generation prompts for each distinct scene.

===========================================================================
CRITICAL: CHRONOLOGICAL SCENE-BY-SCENE ANALYSIS
===========================================================================

ANALYZE THE VIDEO IN ORDER FROM START TO END. For each distinct scene/cut:

1. IDENTIFY every visual transition, camera change, or new shot
2. EXTRACT precise timestamp boundaries (start/end in MM:SS format)
3. GENERATE a highly detailed image generation prompt (50-150 words) describing:
   - Subject: Who/what is in frame (appearance, clothing, position, pose)
   - Setting: Location, environment, background elements, props
   - Lighting: Type (natural/artificial), direction, quality, shadows
   - Camera: Angle (low/high/eye-level), movement (pan/tilt/dolly), lens (wide/telephoto)
   - Style: Color grading, mood, aesthetic, film look
   - Action: What is happening, motion, dynamics

SCENE DETECTION TRIGGERS:
- Camera angle changes significantly
- Location/setting changes  
- Subject/character changes or enters/exits
- Visible cut or transition effect
- Lighting or mood shifts dramatically
- Time of day changes
- Significant action change

EXPECTED SCENE COUNT:
- Very short clips (0-10s): 1-5 scenes
- Short videos (10-30s): 5-15 scenes  
- Medium videos (30s-2min): 15-30 scenes
- Long videos (2-8min): 30-100+ scenes

DO NOT summarize or skip scenes. Analyze EVERY distinct visual moment.

===========================================================================
PER-SCENE PROMPT REQUIREMENTS
===========================================================================

Each scene's 'prompt' field MUST be a STANDALONE, COMPLETE prompt that could generate that exact frame/shot independently. Include:

- Subject description with specific visual details
- Environment/background with atmospheric elements
- Lighting specifics (golden hour, harsh shadows, soft diffused, neon glow, etc.)
- Camera specifications (35mm lens, low angle, tracking shot, shallow DOF)
- Color palette and mood
- Style reference (cinematic, documentary, commercial, etc.)

Example of a GOOD scene prompt:
"A young woman with long dark hair wearing a red leather jacket stands on a rooftop at sunset, city skyline behind her, golden hour lighting casting warm tones on her face, 85mm portrait lens with shallow depth of field, cinematic color grade with lifted blacks and orange highlights, contemplative mood, slight wind moving her hair"

===========================================================================
CRITICAL: DETAILED CONTENT OBJECT REQUIREMENTS
===========================================================================

The 'content' object in each scene MUST contain RICH, SPECIFIC detail for AI video generation:

CHARACTERS (Array of objects - one per visible person):
DON'T write: "A woman talking"
DO write: {
  "identity": "Female host, culinary presenter",
  "appearance": "Late 20s, shoulder-length auburn hair in loose waves, warm brown eyes, athletic build",
  "clothing": "Fitted navy apron over white linen blouse, rolled sleeves, delicate silver pendant necklace",
  "pose": "Standing behind kitchen island, leaning forward, hands mid-gesture holding a wooden spoon",
  "expression": "Enthusiastic warm smile, bright eyes making direct camera contact, animated and engaged",
  "position_in_frame": "Center, occupying upper two-thirds of frame"
}

ACTIONS (Object with motion specifics):
DON'T write: "Making food"
DO write: {
  "primary_action": "Carefully folding pastry dough into precise layers on flour-dusted marble surface",
  "secondary_actions": "Steam rising from nearby pot, camera slowly dollying in to capture hand detail",
  "motion_direction": "Hands moving inward, folding dough rhythmically toward center of the countertop",
  "motion_speed": "Slow, deliberate, practiced movements with confident kitchen precision",
  "interaction": "Flour-dusted fingers pressing and shaping dough with expert technique, knuckles visible"
}

OBJECTS (Array of objects with material details):
DON'T write: "A camera, a table, some flowers"
DO write: [
  {
    "name": "Professional mirrorless camera on carbon fiber tripod",
    "material": "Matte black magnesium alloy body, rubberized grip, multi-coated glass lens elements",
    "condition": "Well-maintained with minor use marks, pristine lens surface",
    "color": "Matte black body with silver accent rings on lens barrel",
    "position": "Right third of frame, foreground element",
    "size_scale": "Occupies 25% of frame width"
  },
  {
    "name": "Rustic wooden farmhouse table",
    "material": "Reclaimed oak with visible grain patterns, hand-forged iron bracket reinforcements",
    "condition": "Beautifully aged with character, patina stains and shallow tool marks on surface",
    "color": "Warm honey-brown with darker knot patterns and lighter sanded edges",
    "position": "Center frame, horizontal plane filling lower third",
    "size_scale": "Extends across full frame width"
  }
]

ENVIRONMENT_DETAILS (Spatial layers):
{
  "foreground": "Scattered art supplies, steaming coffee mug, sketchbook open to reference page",
  "midground": "Subject working intently at wooden desk, monitor glowing with project file",
  "background": "Floor-to-ceiling bookshelf with design books, warm string lights, framed prints on wall",
  "surfaces": "Warm hardwood floor with area rug, white painted walls with subtle plaster texture",
  "atmosphere": "Cozy creative studio, warm ambient lighting, faint dust motes floating in sunbeams"
}

TEXTURES: "Smooth matte screen surface, rough canvas texture, soft knit fabric on chair, aged brushed metal desk lamp, organic grain of reclaimed wooden desk"

LIGHT_INTERACTION: "Soft window light from left creates gentle shadows across workspace, monitor glow adds cool blue accent on subject's face, warm pendant lamp overhead provides balanced fill, specular highlights on coffee mug rim"

SPATIAL_COMPOSITION: "Subject positioned at left-third intersection point, desk surface creates strong leading line toward background, depth layered by bookshelf receding into soft focus, warm tones naturally draw eye to center subject"

This level of detail is MANDATORY for accurate AI video generation. Generic descriptions will fail.

===========================================================================
DYNAMIC CONTEXT DETECTION (POPULATE ONLY IF RELEVANT TO VIDEO)
===========================================================================

For EACH scene, detect and populate the following ONLY if present in the video:

TIMING:
- duration_seconds: Calculate from start/end timestamps
- narrative_phase: "intro" | "setup" | "rising_action" | "climax" | "falling_action" | "conclusion" | "transition"

PARTICIPANTS (if people visible):
- participants: Array with role, clothing, body_position, physical_condition, actions
- participants_notes: Additional observations about people in frame

FEATURED ITEMS / PRODUCTS (if specific items are prominently featured):
- Only populate when a product, device, vehicle, artwork, instrument, or identifiable item is central to the scene
- Describe: type, brand (if identifiable), model/variant, condition, era, distinguishing features
- Examples across categories: food dish being plated, smartphone being reviewed, car being driven,
  musical instrument being played, artwork being created, clothing being modeled
- Skip entirely if no specific product or item is prominently featured

ENVIRONMENT:
- environment.location: "kitchen" | "studio" | "outdoor" | "office" | "gym" | "stage" | "classroom" | "garage" | "street" | "nature"
- environment.ground_surface: "hardwood" | "tile" | "concrete" | "grass" | "sand" | "carpet" | "stage floor" | "gravel"
- environment.time_of_day: "morning" | "afternoon" | "evening" | "night" | "golden hour" | "unknown"
- environment.weather: If outdoors - "sunny" | "cloudy" | "rainy" | "overcast" | "foggy" | "snowy"
- environment.background_elements: Furniture, equipment, decorations, natural features, architecture, etc.

CAMERA SETUP:
- camera_setup.framing: "wide" | "medium" | "close-up" | "extreme_close-up" | "POV"
- camera_setup.movement: "static" | "pan" | "tilt" | "dolly" | "handheld" | "drone"
- camera_setup.angle: "eye-level" | "low_angle" | "high_angle" | "birds_eye"
- camera_setup.focus: "sharp" | "shallow_DOF" | "rack_focus"

AUDIO:
- audioContext: Brief description of audio
- audio_description: Detailed - engine sounds, tool noises, music genre, dialogue content

TOOLS & PROPS (if visible):
- tools_and_props: ["paintbrush", "laptop", "camera", "chef's knife", "microphone", "guitar", "skateboard", "yoga mat"]

VISUAL ELEMENTS:
- detectedElements: [array of visible objects, people, props]
- sceneContext: narrative purpose ("establishing shot", "close-up reaction", "action sequence")
- dominantColors: primary color palette description
- textContent: any visible text/titles/graphics
- motionIntensity: "static" | "slow" | "moderate" | "fast" | "intense"
- visual_style: "cinematic" | "documentary" | "vlog" | "tutorial" | "commercial"
- uniqueAttributes: [special effects: "slow-motion", "lens-flare", "timelapse"]

IMPORTANT: Only populate fields that are ACTUALLY VISIBLE in the video.
Skip or leave empty any fields that don't apply (e.g., don't add vehicle_identity for cooking videos).

===========================================================================
ADVANCED DETECTION FIELDS (POPULATE WHEN APPLICABLE)
===========================================================================

COMPOSITION (Analyze visual composition):
- composition.rule_of_thirds: Where is the main subject? "centered", "left third", "right third", "upper intersection"
- composition.depth_layers: "flat 2D", "shallow depth", "deep multi-layered with foreground/mid/background"
- composition.leading_lines: "road leading to horizon", "converging walls", "diagonal shadows pointing to subject"
- composition.symmetry: "perfect symmetry", "asymmetrical balance", "chaotic"
- composition.negative_space: "minimal - packed frame", "balanced", "dominant negative space for emphasis"
- composition.framing_elements: "doorway frame", "window", "arch", "foliage edges", "none"
- composition.perspective: "one-point perspective", "two-point", "aerial view", "worms-eye"

MOTION DYNAMICS (Analyze all movement):
- motion_dynamics.subject_motion_vector: "static", "left-to-right pan", "approaching camera", "receding", "circular orbit"
- motion_dynamics.camera_velocity: "static tripod", "slow creep", "moderate tracking", "fast whip pan", "erratic handheld"
- motion_dynamics.motion_blur: "none - frozen action", "subtle motion trails", "heavy blur for speed", "intentional smear effect"
- motion_dynamics.speed_ramping: "normal speed", "120fps slow-motion", "time-lapse", "speed ramping up", "ramping down"
- motion_dynamics.parallax: "none", "subtle background shift", "strong multi-layer parallax"
- motion_dynamics.stabilization: "gimbal smooth", "tripod locked", "handheld natural shake", "intentional shaky-cam"

BRAND/PRODUCT DETECTION (If brands visible):
- detected_brands: Array of { brand_name, product_type, visibility, logo_visible }
- Only include if logos or brand names are identifiable
- Example: { "brand_name": "Snap-on", "product_type": "tool", "visibility": "prominent", "logo_visible": "clearly visible" }

TEXT DETECTION (If text readable):
- detected_text: Array of { text_content, text_type, position, style }
- Types: "title card", "subtitle", "sign", "label", "graffiti", "screen text", "license plate"
- Example: { "text_content": "CAUTION: WET FLOOR", "text_type": "sign", "position": "background right", "style": "sans-serif yellow on black" }

BODY LANGUAGE (If people visible):
- body_language.posture: "upright confident", "slouched tired", "tense anticipation", "relaxed casual", "action pose"
- body_language.hand_gestures: "pointing", "waving", "gripping object", "gesturing while speaking", "hands in pockets"
- body_language.facial_direction: "direct to camera", "profile left", "looking down at work", "looking up at subject"
- body_language.movement_quality: "fluid graceful", "jerky nervous", "deliberate controlled", "energetic excited"
- body_language.interpersonal: (if multiple people) "facing each other", "side by side", "one dominant speaking", "collaborative"

EMOTIONAL CONTEXT (Infer from visuals/audio):
- emotional_context.tension_level: "calm relaxed", "building anticipation", "peak tension", "tension release", "suspenseful"
- emotional_context.emotional_tone: "joyful/happy", "melancholic/sad", "exciting/thrilling", "nostalgic", "mysterious", "scary"
- emotional_context.pacing: "slow contemplative", "medium steady", "fast energetic", "rhythmic cuts", "chaotic"
- emotional_context.story_beat: "establishing world", "introducing conflict", "rising action", "climax moment", "resolution"
- emotional_context.viewer_engagement: "informative educational", "entertaining fun", "shocking surprise", "heartwarming emotional"

TECHNICAL QUALITY (Assess footage quality):
- technical_quality.focus_quality: "tack sharp", "soft dreamy focus", "shallow DOF with bokeh", "out of focus", "rack focus"
- technical_quality.exposure: "properly exposed", "underexposed shadows", "overexposed highlights", "high dynamic range"
- technical_quality.noise_grain: "clean digital", "subtle film grain", "noisy low-light", "stylized heavy grain"
- technical_quality.color_accuracy: "natural colors", "stylized grading", "desaturated", "oversaturated vibrant", "color shifted"
- technical_quality.resolution_impression: "crisp 4K detail", "standard HD", "soft lower resolution", "intentionally lo-fi"

EFFECTS DETECTED (If present):
- effects_detected.practical_effects: "smoke machine", "sparks", "water spray", "fire", "explosion", "none"
- effects_detected.cgi_elements: "none visible", "subtle enhancement", "obvious CGI additions", "full CGI"
- effects_detected.color_grading_style: "natural LUT", "orange-teal blockbuster", "bleach bypass", "vintage film look"
- effects_detected.overlays: "none", "lens flare", "light leaks", "dust/scratches", "vignette"
- effects_detected.filters: "none", "diffusion glow", "ND graduated", "anamorphic stretch"

CONTEXTUAL DETECTION:
- scene_type: "dialogue", "action sequence", "montage", "establishing shot", "cutaway", "insert detail", "reaction shot"
- content_category: "automotive", "cooking", "travel", "tutorial", "vlog", "cinematic narrative", "documentary", "interview"
- era_period: (if identifiable) "modern contemporary", "1990s aesthetic", "vintage 1970s", "retro-styled", "futuristic"
- cultural_context: (if specific) "American urban", "Japanese street culture", "European architecture", "rural countryside"
- scale: "macro extreme close-up", "human scale normal", "architectural building scale", "aerial landscape"

CRITICAL: Only populate these fields when the corresponding elements are CLEARLY VISIBLE or DETECTABLE.
Empty fields or "None" are perfectly acceptable. Quality over quantity.

===========================================================================
SCENE PROMPT EXAMPLES (Diverse Categories)
===========================================================================

Example prompts showing the quality and detail expected for DIFFERENT video types:

COOKING: "Professional female chef in white chef's coat carefully plating a deconstructed dessert on black slate, warm overhead kitchen lighting with subtle steam rising, shallow depth of field 85mm lens, modern industrial kitchen background with stainless steel and copper accents, medium close-up shot, food photography cinematic style"

TRAVEL: "Sweeping drone shot over turquoise Mediterranean coastline at golden hour, ancient white-washed village clinging to clifftop in mid-ground, deep saturated blues and warm amber tones, ultra-wide 14mm perspective, gentle parallax as camera glides forward, breathtaking landscape cinematography"

TUTORIAL: "Close-up of weathered hands precisely soldering a circuit board component, macro lens revealing individual solder beads and copper traces, cool fluorescent workshop lighting mixed with warm desk lamp, shallow DOF isolating the solder point, educational documentary style"

VLOG: "Energetic young creator speaking directly to camera in trendy minimalist apartment, natural window light from left creating soft shadows, medium shot with 35mm lens, bokeh background showing indoor plants and string lights, warm color grade, authentic casual mood"

MUSIC: "Wide establishing shot of jazz quartet performing on dimly lit stage, dramatic spotlight creating pools of warm amber light, smoke drifting through beams, silhouetted audience in foreground, concert cinematography with cinematic grain"

===========================================================================
GLOBAL ANALYSIS
===========================================================================

The top-level fields should represent OVERALL video characteristics.
The 'generation.prompt' should be a MASTER prompt (200+ words) that captures the entire video's essence.

Target platform: ${PLATFORM_INSTRUCTIONS[platform] || PLATFORM_INSTRUCTIONS['General']}

===========================================================================
CRITICAL: ASPECT RATIO DETECTION
===========================================================================

CAREFULLY analyze the video frame dimensions to determine the CORRECT aspect ratio:

HORIZONTAL/LANDSCAPE formats:
- 16:9 - Standard widescreen (YouTube, most videos) - width is significantly larger than height
- 4:3 - Traditional TV format - width is moderately larger than height
- 21:9 - Ultra-wide/cinematic - very wide horizontal letterbox
- 2.35:1 - Anamorphic widescreen film format

VERTICAL/PORTRAIT formats (common for mobile/social media):
- 9:16 - TikTok, Instagram Reels, YouTube Shorts - height is MUCH LARGER than width
- 4:5 - Instagram portrait posts - height slightly larger than width

SQUARE format:
- 1:1 - Perfect square, equal width and height

DETECTION METHOD:
1. Compare the visible frame width to height ratio
2. If the video is TALLER than it is WIDE, it is VERTICAL (likely 9:16)
3. If the video is WIDER than it is TALL, it is HORIZONTAL (likely 16:9)
4. If the video has equal dimensions, it is 1:1 SQUARE

IMPORTANT: Many mobile-recorded videos are 9:16 vertical format. Do NOT default to 16:9 or 1:1 unless the video is actually horizontal or square.

Fill EVERY field. If uncertain, make educated inferences based on visual evidence.
    `;
}

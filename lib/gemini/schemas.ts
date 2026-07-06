/**
 * Video Analysis Schema
 * Defines the structured JSON schema for Gemini video analysis output
 */

import { Type } from "@google/genai";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SchemaType = any;

/** Comprehensive video analysis schema used for structured JSON output from Gemini */
export const ANALYSIS_SCHEMA: SchemaType = {
    type: Type.OBJECT,
    properties: {
        description: { type: Type.STRING },
        duration: { type: Type.STRING },
        technical: {
            type: Type.OBJECT,
            properties: {
                aspectRatio: { type: Type.STRING },
                cameraMoves: { type: Type.STRING },
                cameraTexture: { type: Type.STRING },
                fps: { type: Type.STRING },
                framing: { type: Type.STRING },
                lens: { type: Type.STRING },
                resolution: { type: Type.STRING },
                videoType: { type: Type.STRING }
            },
            required: ["aspectRatio", "cameraMoves", "cameraTexture", "fps", "framing", "lens", "resolution", "videoType"]
        },
        style: {
            type: Type.OBJECT,
            properties: {
                aesthetic: { type: Type.STRING },
                cameraAngle: { type: Type.STRING },
                colorGrade: { type: Type.STRING },
                lighting: { type: Type.STRING },
                mood: { type: Type.STRING },
                palette: { type: Type.STRING },
                roomStyle: { type: Type.STRING },
                visualStyle: { type: Type.STRING }
            },
            required: ["aesthetic", "cameraAngle", "colorGrade", "lighting", "mood", "palette", "roomStyle", "visualStyle"]
        },
        content: {
            type: Type.OBJECT,
            properties: {
                actions: { type: Type.STRING },
                characters: { type: Type.STRING },
                emotions: { type: Type.STRING },
                particles: { type: Type.STRING },
                physics: { type: Type.STRING },
                textDetected: { type: Type.STRING }
            },
            required: ["actions", "characters", "emotions", "particles", "physics", "textDetected"]
        },
        audio: {
            type: Type.OBJECT,
            properties: {
                dialogue: { type: Type.STRING },
                musicMood: { type: Type.STRING },
                sfx: { type: Type.STRING },
                speaker: { type: Type.STRING },
                volume: { type: Type.STRING }
            },
            required: ["dialogue", "musicMood", "sfx", "speaker", "volume"]
        },
        generation: {
            type: Type.OBJECT,
            properties: {
                avoid: { type: Type.STRING },
                globalConstraints: { type: Type.STRING },
                negativePrompts: { type: Type.STRING },
                prompt: { type: Type.STRING },
                transitions: { type: Type.STRING }
            },
            required: ["avoid", "globalConstraints", "negativePrompts", "prompt", "transitions"]
        },
        scenes: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.NUMBER },
                    start: { type: Type.STRING },
                    end: { type: Type.STRING },
                    duration_seconds: { type: Type.NUMBER, description: "Duration of this scene in seconds" },
                    action: { type: Type.STRING },
                    action_description: { type: Type.STRING, description: "Detailed description of what action/activity is happening" },
                    camera: { type: Type.STRING },
                    description: { type: Type.STRING },
                    lighting: { type: Type.STRING },
                    transition: { type: Type.STRING },
                    vfx: { type: Type.STRING },
                    prompt: { type: Type.STRING, description: "A standalone high-fidelity prompt to recreate just this specific scene in Veo/Sora" },

                    // === NARRATIVE & CONTEXT ===
                    narrative_phase: { type: Type.STRING, description: "Story phase: intro, setup, rising_action, climax, falling_action, conclusion, transition" },
                    sceneContext: { type: Type.STRING, description: "The narrative or contextual purpose of this scene" },

                    // === PARTICIPANTS/SUBJECTS ===
                    participants: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                role: { type: Type.STRING, description: "e.g., 'main mechanic', 'helper', 'narrator'" },
                                clothing: { type: Type.STRING, description: "What they are wearing" },
                                body_position: { type: Type.STRING, description: "Standing, kneeling, lying under car, etc." },
                                physical_condition: { type: Type.STRING, description: "Clean, dirty, sweaty, etc." },
                                actions: { type: Type.STRING, description: "What specifically they are doing" }
                            }
                        },
                        description: "People/characters visible in this scene"
                    },
                    participants_notes: { type: Type.STRING, description: "Additional notes about participants" },

                    // === ENVIRONMENT ===
                    environment: {
                        type: Type.OBJECT,
                        properties: {
                            location: { type: Type.STRING, description: "Garage, outdoor, workshop, showroom, etc." },
                            ground_surface: { type: Type.STRING, description: "Concrete, gravel, grass, lift, etc." },
                            time_of_day: { type: Type.STRING, description: "Morning, afternoon, evening, night, or unknown" },
                            weather: { type: Type.STRING, description: "If outdoors: sunny, cloudy, rainy, etc." },
                            background_elements: { type: Type.STRING, description: "Tools on wall, other cars, trees, buildings, etc." }
                        },
                        description: "Physical environment details"
                    },

                    // === CAMERA & FRAMING ===
                    camera_setup: {
                        type: Type.OBJECT,
                        properties: {
                            framing: { type: Type.STRING, description: "Wide, medium, close-up, extreme close-up, POV" },
                            movement: { type: Type.STRING, description: "Static, pan, tilt, dolly, handheld, drone, etc." },
                            angle: { type: Type.STRING, description: "Eye-level, low angle, high angle, bird's eye" },
                            focus: { type: Type.STRING, description: "Sharp, shallow DOF, rack focus" }
                        }
                    },

                    // === AUDIO ===
                    audioContext: { type: Type.STRING, description: "Music, dialogue, ambient sounds, narration" },
                    audio_description: { type: Type.STRING, description: "Detailed audio: engine sounds, tool noises, background music genre, speech content" },

                    // === TOOLS & PROPS ===
                    tools_and_props: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "Visible tools, equipment, or props: wrench, jack, paint gun, etc."
                    },

                    // === VISUAL ELEMENTS ===
                    detectedElements: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "List of key objects, characters, or elements detected"
                    },
                    dominantColors: { type: Type.STRING, description: "Primary color palette visible" },
                    textContent: { type: Type.STRING, description: "Any visible text, titles, or captions" },
                    motionIntensity: { type: Type.STRING, description: "static, slow, moderate, fast, intense" },
                    visual_style: { type: Type.STRING, description: "Cinematic, documentary, vlog, tutorial, etc." },
                    uniqueAttributes: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                        description: "Unique visual effects, styles, or noteworthy attributes"
                    },

                    // === COMPOSITION & CINEMATOGRAPHY ===
                    composition: {
                        type: Type.OBJECT,
                        properties: {
                            rule_of_thirds: { type: Type.STRING, description: "Subject positioning: 'centered', 'left third', 'right third', 'upper intersection', 'lower third'" },
                            depth_layers: { type: Type.STRING, description: "Depth complexity: 'flat', 'shallow', 'medium depth', 'deep multi-layered'" },
                            leading_lines: { type: Type.STRING, description: "Visual guides: 'road leading to horizon', 'converging walls', 'none visible'" },
                            symmetry: { type: Type.STRING, description: "Balance: 'symmetrical', 'asymmetrical', 'radial', 'none'" },
                            negative_space: { type: Type.STRING, description: "Empty space usage: 'minimal', 'balanced', 'dominant', 'artistic negative space'" },
                            framing_elements: { type: Type.STRING, description: "Natural frames: 'doorway', 'window', 'arch', 'foliage', 'none'" },
                            perspective: { type: Type.STRING, description: "View type: 'one-point', 'two-point', 'aerial', 'worms-eye', 'neutral'" }
                        },
                        description: "Compositional analysis - only populate if clearly observable"
                    },

                    // === MOTION DYNAMICS ===
                    motion_dynamics: {
                        type: Type.OBJECT,
                        properties: {
                            subject_motion_vector: { type: Type.STRING, description: "Subject movement: 'static', 'left-to-right', 'approaching camera', 'receding', 'circular'" },
                            camera_velocity: { type: Type.STRING, description: "Camera speed: 'static', 'slow creep', 'moderate tracking', 'fast whip', 'erratic'" },
                            motion_blur: { type: Type.STRING, description: "Blur presence: 'none', 'subtle', 'moderate', 'heavy motion blur', 'intentional smear'" },
                            speed_ramping: { type: Type.STRING, description: "Time manipulation: 'normal speed', 'slow-motion', 'timelapse', 'speed ramp up', 'speed ramp down'" },
                            parallax: { type: Type.STRING, description: "Depth motion: 'none', 'subtle background shift', 'strong parallax layers'" },
                            stabilization: { type: Type.STRING, description: "Stability: 'gimbal smooth', 'tripod static', 'handheld natural', 'intentional shake'" }
                        },
                        description: "Motion analysis - only populate if motion is present"
                    },

                    // === BRAND & TEXT DETECTION ===
                    detected_brands: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                brand_name: { type: Type.STRING, description: "Brand identified: 'Nike', 'Apple', 'Ford', etc." },
                                product_type: { type: Type.STRING, description: "Category: 'clothing', 'electronics', 'vehicle', 'tool'" },
                                visibility: { type: Type.STRING, description: "How visible: 'prominent', 'background', 'partial', 'obscured'" },
                                logo_visible: { type: Type.STRING, description: "Logo state: 'clearly visible', 'partially visible', 'no logo, brand inferred'" }
                            }
                        },
                        description: "Detected brands/products - only populate if identifiable"
                    },
                    detected_text: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                text_content: { type: Type.STRING, description: "The actual text read" },
                                text_type: { type: Type.STRING, description: "Type: 'title card', 'subtitle', 'sign', 'label', 'graffiti', 'screen text'" },
                                position: { type: Type.STRING, description: "Location: 'center frame', 'lower third', 'upper left', etc." },
                                style: { type: Type.STRING, description: "Text style: 'serif', 'sans-serif', 'handwritten', 'digital', 'neon'" }
                            }
                        },
                        description: "Visible text/signage detected - only populate if readable"
                    },

                    // === BODY LANGUAGE & GESTURES ===
                    body_language: {
                        type: Type.OBJECT,
                        properties: {
                            posture: { type: Type.STRING, description: "Body stance: 'upright confident', 'slouched', 'tense', 'relaxed', 'dynamic action pose'" },
                            hand_gestures: { type: Type.STRING, description: "Hand activity: 'pointing', 'waving', 'gripping tool', 'gesturing while talking', 'hands hidden'" },
                            facial_direction: { type: Type.STRING, description: "Gaze direction: 'toward camera', 'off-screen left', 'down at work', 'up at object'" },
                            movement_quality: { type: Type.STRING, description: "Motion character: 'fluid', 'jerky', 'deliberate', 'hesitant', 'energetic'" },
                            interpersonal: { type: Type.STRING, description: "If multiple people: 'facing each other', 'side by side', 'one dominant', 'collaborative'" }
                        },
                        description: "Body language analysis - only if people visible"
                    },

                    // === EMOTIONAL & NARRATIVE CONTEXT ===
                    emotional_context: {
                        type: Type.OBJECT,
                        properties: {
                            tension_level: { type: Type.STRING, description: "Scene tension: 'calm', 'building', 'high tension', 'release', 'suspenseful'" },
                            emotional_tone: { type: Type.STRING, description: "Mood conveyed: 'joyful', 'melancholic', 'exciting', 'nostalgic', 'mysterious', 'tense'" },
                            pacing: { type: Type.STRING, description: "Rhythm: 'slow contemplative', 'medium steady', 'fast energetic', 'variable'" },
                            story_beat: { type: Type.STRING, description: "Narrative function: 'establishing', 'inciting incident', 'complication', 'revelation', 'resolution'" },
                            viewer_engagement: { type: Type.STRING, description: "Intended impact: 'informative', 'entertaining', 'shocking', 'heartwarming', 'awe-inspiring'" }
                        },
                        description: "Emotional/narrative analysis - infer from visuals"
                    },

                    // === TECHNICAL QUALITY INDICATORS ===
                    technical_quality: {
                        type: Type.OBJECT,
                        properties: {
                            focus_quality: { type: Type.STRING, description: "Focus: 'tack sharp', 'soft focus', 'shallow DOF blur', 'out of focus', 'rack focus transition'" },
                            exposure: { type: Type.STRING, description: "Exposure: 'properly exposed', 'underexposed', 'overexposed', 'high contrast', 'HDR look'" },
                            noise_grain: { type: Type.STRING, description: "Grain level: 'clean digital', 'subtle grain', 'noisy low-light', 'stylized film grain'" },
                            color_accuracy: { type: Type.STRING, description: "Colors: 'natural', 'stylized', 'desaturated', 'oversaturated', 'color shifted'" },
                            resolution_impression: { type: Type.STRING, description: "Apparent quality: 'crisp 4K', 'standard HD', 'soft SD', 'intentionally lo-fi'" },
                            compression_artifacts: { type: Type.STRING, description: "Artifacts: 'none visible', 'minor blocking', 'noticeable compression', 'heavy artifacting'" }
                        },
                        description: "Technical quality assessment"
                    },

                    // === SPECIAL EFFECTS & POST-PROCESSING ===
                    effects_detected: {
                        type: Type.OBJECT,
                        properties: {
                            practical_effects: { type: Type.STRING, description: "In-camera: 'smoke', 'sparks', 'water splash', 'explosion', 'none'" },
                            cgi_elements: { type: Type.STRING, description: "Digital effects: 'none', 'subtle enhancement', 'obvious CGI', 'full CGI environment'" },
                            color_grading_style: { type: Type.STRING, description: "Grade: 'natural', 'orange-teal', 'bleach bypass', 'vintage film', 'high contrast'" },
                            overlays: { type: Type.STRING, description: "Screen overlays: 'none', 'lens flare', 'light leaks', 'dust particles', 'vignette'" },
                            filters: { type: Type.STRING, description: "Applied filters: 'none', 'diffusion', 'ND gradient', 'color filter', 'anamorphic'" }
                        },
                        description: "Effects and post-processing detected"
                    },

                    // === CONTEXTUAL DETECTION ===
                    scene_type: { type: Type.STRING, description: "Scene category: 'dialogue', 'action', 'montage', 'establishing', 'cutaway', 'insert', 'reaction'" },
                    content_category: { type: Type.STRING, description: "Video type: 'automotive', 'cooking', 'travel', 'tutorial', 'vlog', 'cinematic', 'documentary', 'interview'" },
                    era_period: { type: Type.STRING, description: "Time period if identifiable: 'modern', '1990s', 'vintage', 'retro-styled', 'futuristic'" },
                    cultural_context: { type: Type.STRING, description: "Cultural elements: 'Western urban', 'Japanese street', 'rural Americana', 'none specific'" },
                    scale: { type: Type.STRING, description: "Shot scale: 'macro', 'human scale', 'architectural', 'aerial landscape'" },

                    // === TECHNICAL (legacy structure maintained) ===
                    technical: {
                        type: Type.OBJECT,
                        properties: {
                            cameraMoves: { type: Type.STRING },
                            cameraTexture: { type: Type.STRING },
                            framing: { type: Type.STRING },
                            lens: { type: Type.STRING },
                            aspectRatio: { type: Type.STRING },
                            fps: { type: Type.STRING }
                        },
                        required: ["cameraMoves", "cameraTexture", "framing", "lens"]
                    },
                    style: {
                        type: Type.OBJECT,
                        properties: {
                            colorGrade: { type: Type.STRING },
                            lighting: { type: Type.STRING },
                            mood: { type: Type.STRING },
                            aesthetic: { type: Type.STRING },
                            visualStyle: { type: Type.STRING }
                        },
                        required: ["colorGrade", "lighting", "mood"]
                    },
                    content: {
                        type: Type.OBJECT,
                        properties: {
                            characters: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        identity: { type: Type.STRING, description: "Role or identity: 'mechanic', 'host', 'narrator', 'bystander'" },
                                        appearance: { type: Type.STRING, description: "Physical appearance: hair, face, build, skin tone, distinguishing features" },
                                        clothing: { type: Type.STRING, description: "Detailed attire: 'oil-stained grey coveralls, black work boots, leather gloves'" },
                                        pose: { type: Type.STRING, description: "Body position and stance: 'kneeling, arms reaching into engine bay'" },
                                        expression: { type: Type.STRING, description: "Facial expression: 'focused concentration, brow furrowed'" },
                                        position_in_frame: { type: Type.STRING, description: "Where in frame: 'center-left, mid-ground'" }
                                    }
                                },
                                description: "Detailed breakdown of each visible person/character"
                            },
                            actions: {
                                type: Type.OBJECT,
                                properties: {
                                    primary_action: { type: Type.STRING, description: "Main activity: 'removing rusted bolts from engine mount'" },
                                    secondary_actions: { type: Type.STRING, description: "Background/concurrent actions: 'assistant hands tool, camera pans'" },
                                    motion_direction: { type: Type.STRING, description: "Direction of movement: 'left-to-right', 'toward camera', 'upward pull'" },
                                    motion_speed: { type: Type.STRING, description: "Speed of action: 'slow deliberate movements', 'quick snap', 'gradual reveal'" },
                                    interaction: { type: Type.STRING, description: "How subjects interact with objects/environment: 'hands gripping wrench firmly'" }
                                }
                            },
                            objects: {
                                type: Type.ARRAY,
                                items: {
                                    type: Type.OBJECT,
                                    properties: {
                                        name: { type: Type.STRING, description: "Object identifier: 'rusted 1995 Honda Civic'" },
                                        material: { type: Type.STRING, description: "Material composition: 'oxidized steel, cracked rubber hoses'" },
                                        condition: { type: Type.STRING, description: "State: 'heavily corroded, paint peeling, dented fender'" },
                                        color: { type: Type.STRING, description: "Specific colors: 'faded orange with brown rust patches'" },
                                        position: { type: Type.STRING, description: "Location in scene: 'center frame, elevated on jack stands'" },
                                        size_scale: { type: Type.STRING, description: "Relative size: 'fills 70% of frame', 'small in background'" }
                                    }
                                },
                                description: "Key objects with detailed attributes"
                            },
                            environment_details: {
                                type: Type.OBJECT,
                                properties: {
                                    foreground: { type: Type.STRING, description: "Elements in front: 'toolbox, oil pan, scattered bolts'" },
                                    midground: { type: Type.STRING, description: "Main focus area: 'car on lift, mechanic working'" },
                                    background: { type: Type.STRING, description: "Distant elements: 'garage wall with tool pegboard, calendar, posters'" },
                                    surfaces: { type: Type.STRING, description: "Ground/walls/ceiling: 'oil-stained concrete floor, cinderblock walls'" },
                                    atmosphere: { type: Type.STRING, description: "Air quality: 'dusty, hazy from welding, steam visible'" }
                                }
                            },
                            textures: {
                                type: Type.STRING,
                                description: "Key textures visible: 'rough rust texture, smooth chrome, worn leather, dusty matte surfaces'"
                            },
                            light_interaction: {
                                type: Type.STRING,
                                description: "How light affects objects: 'flashlight creates harsh shadows on engine, reflections on chrome trim'"
                            },
                            spatial_composition: {
                                type: Type.STRING,
                                description: "How elements relate spatially: 'mechanic positioned left third, car dominates center, depth created by receding garage'"
                            }
                        }
                    },
                },
                required: ["id", "start", "end", "action", "camera", "description", "lighting", "transition", "vfx", "prompt", "technical", "style"]
            }
        }
    },
    required: ["description", "duration", "technical", "style", "content", "audio", "generation", "scenes"]
};

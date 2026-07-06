'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { VideoToPrompt } from '@/components/VideoToPrompt';
import { AnalysisResult as AnalysisResultType } from '@/types';

interface LandingPageProps {
  onSaveToHistory?: (result: AnalysisResultType) => void;
}

// FAQ Data
const faqData = [
  {
    question: "What video formats are supported?",
    answer: "We support all major video formats including MP4, MPEG/MPG, MOV, AVI, FLV, WEBM, WMV, and 3GPP. Files can be uploaded from smartphones, professional cameras, or downloaded from any source."
  },
  {
    question: "What is the maximum file size?",
    answer: "You can upload videos up to 1024 MB (1 GB). For optimal performance, we recommend videos under 100 MB. Larger files may take longer to process but will still work correctly."
  },
  {
    question: "How accurate is the AI analysis?",
    answer: "Our analysis is powered by Google Gemini, one of the most advanced AI models available. It extracts detailed information about visual style, camera movements, lighting, audio, and more with high accuracy."
  },
  {
    question: "Can I use the prompts with any AI tool?",
    answer: "Yes! The generated prompts work with Midjourney, Stable Diffusion, FLUX, OpenAI Sora, Google Veo, Runway, Pika Labs, Kling AI, and more. Select a specific platform to get optimized output."
  },
  {
    question: "Is my video data secure?",
    answer: "Absolutely. Videos are processed securely and are not stored permanently. All processing happens through encrypted connections, and we do not share your content with third parties."
  }
];

// Feature Card Component - Professional Design
const FeatureCard: React.FC<{ icon: React.ReactNode; title: string; description: string }> = ({ icon, title, description }) => (
  <article className="group relative bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 hover:border-blue-500/30 dark:hover:border-indigo-500/40 transition-all duration-300 hover:shadow-lg dark:hover:shadow-indigo-500/5">
    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/0 to-indigo-500/0 group-hover:from-blue-500/5 group-hover:to-indigo-500/5 dark:group-hover:from-indigo-500/5 dark:group-hover:to-purple-500/5 transition-all duration-300 pointer-events-none" aria-hidden="true" />
    <div className="relative z-10">
      <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-slate-800 flex items-center justify-center text-blue-600 dark:text-indigo-400 mb-4 group-hover:scale-110 transition-transform duration-300">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{title}</h3>
      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{description}</p>
    </div>
  </article>
);

// FAQ Item Component
const FAQItem: React.FC<{ question: string; answer: string; isOpen: boolean; onToggle: () => void }> = ({ question, answer, isOpen, onToggle }) => (
  <div className="border-b border-slate-200 dark:border-slate-800 last:border-b-0">
    <button
      onClick={onToggle}
      className="w-full py-5 flex items-center justify-between text-left group"
      aria-expanded={isOpen}
      aria-label={`Toggle answer for: ${question}`}
    >
      <span className="text-base font-medium text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-indigo-400 transition-colors pr-4">{question}</span>
      <span className={`flex-shrink-0 w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
        <svg className="w-4 h-4 text-slate-500 dark:text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </span>
    </button>
    <div
      className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-96 opacity-100 pb-5' : 'max-h-0 opacity-0'}`}
      aria-hidden={!isOpen}
    >
      <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed pr-12">{answer}</p>
    </div>
  </div>
);

// Platform logos data
const platforms = [
  { name: 'Midjourney', color: 'from-blue-500 to-indigo-600' },
  { name: 'Stable Diffusion', color: 'from-purple-500 to-pink-500' },
  { name: 'FLUX', color: 'from-orange-500 to-red-500' },
  { name: 'OpenAI Sora', color: 'from-emerald-500 to-teal-500' },
  { name: 'Google Veo', color: 'from-blue-500 to-cyan-500' },
  { name: 'Runway', color: 'from-pink-500 to-rose-500' },
  { name: 'Pika Labs', color: 'from-amber-500 to-orange-500' },
  { name: 'Kling AI', color: 'from-violet-500 to-purple-600' }
];

export const LandingPage: React.FC<LandingPageProps> = ({ onSaveToHistory }) => {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);
  const currentYear = new Date().getFullYear();

  return (
    <main role="main" aria-label="Video To Prompt - AI Video Analysis Tool">
      {/* Hero Section - Clean Minimalist */}
      <section aria-labelledby="hero-heading" className="relative overflow-hidden">
        {/* Subtle Background Gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 via-slate-50 to-white dark:from-indigo-950/20 dark:via-slate-950 dark:to-slate-950 pointer-events-none" aria-hidden="true" />

        {/* Floating Orbs - Subtle in light, vibrant in dark */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-200/30 dark:bg-indigo-500/10 rounded-full blur-3xl animate-float pointer-events-none hidden lg:block" aria-hidden="true" />
        <div className="absolute bottom-40 right-10 w-56 h-56 bg-purple-200/20 dark:bg-purple-500/10 rounded-full blur-3xl animate-float pointer-events-none hidden lg:block" style={{ animationDelay: '3s' }} aria-hidden="true" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 lg:pt-28 pb-16 sm:pb-20 lg:pb-24 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-50 dark:bg-indigo-500/10 border border-blue-200/50 dark:border-indigo-500/20 rounded-full px-4 py-1.5 mb-8 backdrop-blur-sm">
              <span className="flex h-2 w-2 rounded-full bg-blue-500 dark:bg-indigo-400 animate-pulse" aria-hidden="true"></span>
              <span className="text-sm font-medium text-blue-700 dark:text-indigo-300">AI-Powered Video Analysis</span>
            </div>

            {/* Main Heading - H1 */}
            <h1 id="hero-heading" className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 leading-[1.1]">
              <span className="text-slate-900 dark:text-white">
                Transform Any Video Into
              </span>
              <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 dark:from-indigo-400 dark:via-purple-400 dark:to-pink-400">
                Perfect AI Prompts
              </span>
            </h1>

            {/* Subtitle - Relaxed line height */}
            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Upload your video and instantly get detailed, structured prompts optimized for Midjourney, Stable Diffusion, Sora, FLUX, and more.
            </p>

            {/* Trust Badges - Subtle & Professional */}
            <div className="flex flex-wrap justify-center items-center gap-6 sm:gap-8 mb-12 text-sm text-slate-500 dark:text-slate-400">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <span>Secure Processing</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-blue-500 dark:text-indigo-400" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path fillRule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clipRule="evenodd" />
                </svg>
                <span>Instant Analysis</span>
              </div>
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-violet-500" fill="currentColor" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
                <span>Powered by Gemini</span>
              </div>
            </div>
          </div>

          {/* Video Analysis Tool - Main Feature */}
          <div className="w-full max-w-5xl mx-auto">
            <VideoToPrompt onSaveToHistory={onSaveToHistory} />
          </div>
        </div>
      </section>

      {/* Features Section - Generous Spacing */}
      <section aria-labelledby="features-heading" className="py-20 sm:py-24 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 id="features-heading" className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Powerful Video Analysis Features
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Extract every visual detail from your videos with our comprehensive AI-powered analysis engine.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <FeatureCard
              icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>}
              title="Universal Format Support"
              description="Upload MP4, MOV, AVI, WEBM, WMV, MPEG and more. Works with any video source from phones to professional cameras."
            />
            <FeatureCard
              icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>}
              title="Deep Visual Analysis"
              description="Extract visual style, color palettes, lighting conditions, camera movements, and artistic composition details."
            />
            <FeatureCard
              icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>}
              title="Technical Metadata"
              description="Get resolution, FPS, aspect ratio, duration, and frame-level technical specifications for precise reproduction."
            />
            <FeatureCard
              icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" /></svg>}
              title="Audio & Mood Detection"
              description="Analyze music mood, sound effects, dialogue, and emotional tone to capture the complete atmosphere."
            />
            <FeatureCard
              icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" /></svg>}
              title="Scene Segmentation"
              description="Automatic scene detection with timestamps, character identification, and action descriptions for each segment."
            />
            <FeatureCard
              icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>}
              title="Large File Support"
              description="Process videos up to 1GB with our secure cloud processing. Fast, reliable, and optimized for any file size."
            />
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section aria-labelledby="how-it-works-heading" className="py-20 sm:py-24 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 id="how-it-works-heading" className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              How It Works
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Get from video to prompt in three simple steps. No technical knowledge required.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-16">
            {/* Step 1 */}
            <div className="relative text-center group">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-700 dark:from-indigo-500 dark:to-indigo-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-blue-500/20 dark:shadow-indigo-500/25 group-hover:scale-110 transition-transform duration-300">
                1
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">Upload Your Video</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Drag & drop or paste a YouTube URL. We support all major formats up to 1GB.
              </p>
              {/* Connector line */}
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px bg-gradient-to-r from-blue-300/50 to-purple-300/50 dark:from-indigo-500/30 dark:to-purple-500/30" aria-hidden="true" />
            </div>

            {/* Step 2 */}
            <div className="relative text-center group">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-purple-600 to-purple-700 dark:from-purple-500 dark:to-purple-600 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-purple-500/20 dark:shadow-purple-500/25 group-hover:scale-110 transition-transform duration-300">
                2
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">AI Analyzes Content</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Our Gemini-powered AI extracts visual styles, camera work, lighting, audio, and more.
              </p>
              {/* Connector line */}
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] h-px bg-gradient-to-r from-purple-300/50 to-pink-300/50 dark:from-purple-500/30 dark:to-pink-500/30" aria-hidden="true" />
            </div>

            {/* Step 3 */}
            <div className="relative text-center group">
              <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-pink-600 to-rose-600 dark:from-pink-500 dark:to-rose-500 flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-pink-500/20 dark:shadow-pink-500/25 group-hover:scale-110 transition-transform duration-300">
                3
              </div>
              <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">Get Your Prompt</h3>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Copy your optimized prompt and use it with any AI image or video generation tool.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Supported Platforms Section */}
      <section aria-labelledby="platforms-heading" className="py-20 sm:py-24 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="platforms-heading" className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Works With Your Favorite AI Tools
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Generate prompts optimized for all major AI image and video generation platforms.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 lg:gap-6 max-w-4xl mx-auto">
            {platforms.map((platform) => (
              <div
                key={platform.name}
                className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 text-center hover:border-blue-500/30 dark:hover:border-indigo-500/40 transition-all duration-300 hover:shadow-lg"
              >
                <div className={`w-12 h-12 mx-auto mb-3 rounded-xl bg-gradient-to-br ${platform.color} flex items-center justify-center text-white font-bold text-xl group-hover:scale-110 transition-transform duration-300 shadow-md`}>
                  {platform.name.charAt(0)}
                </div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{platform.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Output Specifications Section */}
      <section aria-labelledby="output-heading" className="py-20 sm:py-24 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="output-heading" className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Comprehensive Analysis Output
            </h2>
            <p className="text-slate-600 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
              Every analysis includes detailed structured data across multiple categories.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { title: 'Technical & Camera', items: 'Resolution, FPS, Aspect Ratio, Duration, Camera Moves, Lens, Framing' },
              { title: 'Visual & Artistic', items: 'Visual Style, Color Palette, Lighting, Color Grade, Texture, Mood' },
              { title: 'Audio & Dynamics', items: 'Music Mood, SFX, Dialogue, Volume, Physics, Particles, VFX' },
              { title: 'Content Analysis', items: 'Scenes, Characters, Actions, Text Detection, Timestamps' },
              { title: 'Prompt Engineering', items: 'Master Prompt, Negative Prompts, Seed, Global Constraints' },
              { title: 'Format Support', items: 'MP4, MPEG, MOV, AVI, FLV, WEBM, WMV, 3GPP (Up to 1GB)', highlight: true }
            ].map((item, index) => (
              <div
                key={index}
                className={`p-6 rounded-xl border transition-all duration-300 hover:shadow-lg ${item.highlight
                  ? 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-indigo-900/20 dark:to-purple-900/20 border-blue-200/50 dark:border-indigo-800/30'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/30 dark:hover:border-indigo-500/40'
                  }`}
              >
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2">{item.title}</h3>
                <p className={`text-sm leading-relaxed ${item.highlight ? 'text-blue-600 dark:text-indigo-400 font-medium' : 'text-slate-600 dark:text-slate-400'}`}>
                  {item.items}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section aria-labelledby="faq-heading" className="py-20 sm:py-24 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="faq-heading" className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              Everything you need to know about Video To Prompt.
            </p>
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
            {faqData.map((faq, index) => (
              <FAQItem
                key={index}
                question={faq.question}
                answer={faq.answer}
                isOpen={openFAQ === index}
                onToggle={() => setOpenFAQ(openFAQ === index ? null : index)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section aria-labelledby="cta-heading" className="py-20 sm:py-24 bg-white dark:bg-slate-950">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 id="cta-heading" className="text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white mb-4">
            Ready to Transform Your Videos?
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Start generating AI-ready prompts from your videos in seconds. No sign-up required.
          </p>
          <a
            href="#hero-heading"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-indigo-500 dark:to-purple-600 hover:from-blue-500 hover:to-indigo-500 dark:hover:from-indigo-400 dark:hover:to-purple-500 text-white px-8 py-4 rounded-xl font-semibold shadow-lg shadow-blue-500/20 dark:shadow-indigo-500/25 hover:shadow-blue-500/30 dark:hover:shadow-indigo-500/40 transition-all duration-300 hover:scale-105"
            aria-label="Scroll to top to try Video To Prompt"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
            Try It Now — It's Free
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Main Footer Content */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            {/* Brand Section */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 dark:from-indigo-500 dark:to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20 dark:shadow-indigo-500/20">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-xl font-bold text-slate-900 dark:text-white">
                  Video<span className="text-blue-600 dark:text-indigo-400">2Prompt</span>
                </span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed mb-4">
                Transform your videos into AI-ready prompts. Powered by Google Gemini for accurate, detailed analysis optimized for Midjourney, Stable Diffusion, Sora, FLUX, and more.
              </p>
              <div className="flex items-center gap-4">
                {/* Facebook */}
                <a
                  href="https://facebook.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  aria-label="Facebook"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                </a>
                {/* Telegram */}
                <a
                  href="https://t.me"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-sky-500 dark:hover:text-sky-400 transition-colors"
                  aria-label="Telegram"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
                  </svg>
                </a>
                {/* YouTube */}
                <a
                  href="https://youtube.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-slate-400 hover:text-red-600 dark:hover:text-red-500 transition-colors"
                  aria-label="YouTube"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                </a>
              </div>
            </div>

            {/* Features */}
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-white mb-4 text-sm uppercase tracking-wider">Features</h4>
              <ul className="space-y-2">
                <li><span className="text-sm text-slate-600 dark:text-slate-400">Video Analysis</span></li>
                <li><span className="text-sm text-slate-600 dark:text-slate-400">Prompt Variations</span></li>
                <li><span className="text-sm text-slate-600 dark:text-slate-400">Custom Templates</span></li>
                <li><span className="text-sm text-slate-600 dark:text-slate-400">Audio Analysis</span></li>
                <li><span className="text-sm text-slate-600 dark:text-slate-400">Scene Breakdown</span></li>
              </ul>
            </div>

            {/* Supported Platforms */}
            <div>
              <h4 className="font-semibold text-slate-900 dark:text-white mb-4 text-sm uppercase tracking-wider">Supported</h4>
              <ul className="space-y-2">
                <li><span className="text-sm text-slate-600 dark:text-slate-400">Midjourney</span></li>
                <li><span className="text-sm text-slate-600 dark:text-slate-400">Stable Diffusion</span></li>
                <li><span className="text-sm text-slate-600 dark:text-slate-400">OpenAI Sora</span></li>
                <li><span className="text-sm text-slate-600 dark:text-slate-400">Google Veo</span></li>
                <li><span className="text-sm text-slate-600 dark:text-slate-400">FLUX & Runway</span></li>
              </ul>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-8 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              © {currentYear} Video2Prompt. Powered by <span className="text-blue-600 dark:text-indigo-400 font-medium">Google Gemini AI</span>
            </p>
            <div className="flex items-center gap-6 text-sm">
              <Link
                href="/privacy"
                className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-indigo-400 transition-colors"
              >
                Privacy
              </Link>
              <Link
                href="/terms"
                className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-indigo-400 transition-colors"
              >
                Terms
              </Link>
              <a
                href="mailto:contact@video2prompt.ai"
                className="text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-indigo-400 transition-colors"
              >
                Contact
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
};
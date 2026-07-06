'use client';

import React from 'react';
import Link from 'next/link';

export const PrivacyPage: React.FC = () => {
    return (
        <main className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Link
                href="/"
                className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-blue-600 dark:hover:text-indigo-400 mb-8 transition-colors"
            >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
                Back to Home
            </Link>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-lg">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">Privacy Policy</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">Last updated: January 2026</p>

                <div className="prose dark:prose-invert max-w-none space-y-6 text-slate-700 dark:text-slate-300">
                    <section>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">1. Information We Collect</h2>
                        <p className="leading-relaxed">
                            Video2Prompt processes your videos solely for the purpose of generating AI prompts. We collect:
                        </p>
                        <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                            <li>Video files you upload (temporarily processed, not stored permanently)</li>
                            <li>YouTube URLs you submit for analysis</li>
                            <li>Usage analytics to improve our service</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">2. How We Use Your Data</h2>
                        <p className="leading-relaxed">
                            Your uploaded videos are processed through Google Gemini AI to extract visual, audio, and technical information. We use this data exclusively to:
                        </p>
                        <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                            <li>Generate detailed AI prompts for video/image generation tools</li>
                            <li>Provide scene-by-scene analysis</li>
                            <li>Create prompt variations and templates</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">3. Data Storage &amp; Security</h2>
                        <p className="leading-relaxed">
                            <strong>Temporary Processing:</strong> Videos are processed in memory and deleted immediately after analysis. We do not store your video files on our servers.
                        </p>
                        <p className="leading-relaxed mt-2">
                            <strong>Local Storage:</strong> Your prompt history and custom templates are stored locally in your browser using localStorage. This data never leaves your device.
                        </p>
                        <p className="leading-relaxed mt-2">
                            <strong>Encryption:</strong> All data transmission is encrypted using HTTPS/TLS protocols.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">4. Third-Party Services</h2>
                        <p className="leading-relaxed">
                            We use the following third-party services:
                        </p>
                        <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                            <li><strong>Google Gemini AI:</strong> For video analysis and prompt generation</li>
                            <li><strong>YouTube API:</strong> For processing YouTube video URLs</li>
                        </ul>
                        <p className="leading-relaxed mt-2">
                            These services have their own privacy policies. By using Video2Prompt, you agree to their terms as well.
                        </p>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">5. Your Rights</h2>
                        <p className="leading-relaxed">
                            You have the right to:
                        </p>
                        <ul className="list-disc list-inside mt-2 space-y-1 ml-4">
                            <li>Clear your local prompt history at any time</li>
                            <li>Delete custom templates you&apos;ve created</li>
                            <li>Request information about data processing</li>
                        </ul>
                    </section>

                    <section>
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-3">6. Contact Us</h2>
                        <p className="leading-relaxed">
                            If you have any questions about this Privacy Policy, please contact us through our social media channels or support email.
                        </p>
                    </section>
                </div>
            </div>
        </main>
    );
};

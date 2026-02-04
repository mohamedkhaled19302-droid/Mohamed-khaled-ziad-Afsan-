
import React, { useState, useEffect } from 'react';
import { Surah, Reciter, GenerationConfig, PexelsVideo, Ayah } from './types';
import { fetchSurahs, fetchAyahs } from './services/quranService';
import { fetchNatureVideos } from './services/pexelsService';
import { RECITERS } from './constants';
import GeneratorForm from './components/GeneratorForm';
import VideoPreview from './components/VideoPreview';

const App: React.FC = () => {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [videos, setVideos] = useState<PexelsVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [config, setConfig] = useState<GenerationConfig>({
    surah: null,
    startAyah: 1,
    endAyah: 1,
    reciter: RECITERS[0],
    backgroundVideo: null,
  });
  const [generatedAyahs, setGeneratedAyahs] = useState<Ayah[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const [surahData, videoData] = await Promise.all([
          fetchSurahs(),
          fetchNatureVideos()
        ]);
        setSurahs(surahData);
        setVideos(videoData);
        if (surahData.length > 0) {
           setConfig(prev => ({ ...prev, surah: surahData[0] }));
        }
        if (videoData.length > 0) {
           setConfig(prev => ({ ...prev, backgroundVideo: videoData[0].video_files.find(f => f.quality === 'hd' || f.quality === 'sd')?.link || videoData[0].video_files[0].link }));
        }
      } catch (err) {
        console.error("Initialization error:", err);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handleGenerate = async () => {
    if (!config.surah || !config.reciter) return;
    
    setIsGenerating(true);
    setPreviewMode(false);

    try {
      const ayahs = await fetchAyahs(config.surah.number, config.startAyah, config.endAyah);
      setGeneratedAyahs(ayahs);
      
      // Simulate backend processing delay (FFmpeg/ImageMagick simulation)
      setTimeout(() => {
        setIsGenerating(false);
        setPreviewMode(true);
      }, 2000);
    } catch (err) {
      console.error("Generation error:", err);
      setIsGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-emerald-400 font-medium animate-pulse">Loading Quranic Data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 pb-20">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center shadow-lg shadow-emerald-900/20">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">Quran Reels</h1>
              <p className="text-xs text-slate-400 uppercase tracking-widest font-semibold">Vision AI Studio</p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-6">
            <span className="text-sm text-slate-400 hover:text-white cursor-pointer transition-colors">Documentation</span>
            <span className="text-sm text-slate-400 hover:text-white cursor-pointer transition-colors">Pricing</span>
            <button className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-full text-sm font-semibold transition-all transform hover:scale-105">
              Login
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Controls Side */}
          <div className="space-y-8">
            <section>
              <h2 className="text-3xl font-bold text-white mb-2">Create Spiritual Reels</h2>
              <p className="text-slate-400">Generate high-quality short videos for social media with automated Quran text synchronization and natural backdrops.</p>
            </section>

            <GeneratorForm 
              surahs={surahs} 
              reciters={RECITERS} 
              videos={videos} 
              config={config} 
              setConfig={setConfig} 
              onGenerate={handleGenerate}
              isGenerating={isGenerating}
            />
          </div>

          {/* Preview Side */}
          <div className="flex flex-col items-center">
            {isGenerating ? (
              <div className="w-full max-w-sm reel-aspect bg-slate-900 rounded-3xl border border-slate-800 flex flex-col items-center justify-center p-8 text-center shadow-2xl">
                <div className="relative mb-6">
                  <div className="w-20 h-20 border-4 border-emerald-500/20 rounded-full animate-ping absolute"></div>
                  <div className="w-20 h-20 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin relative flex items-center justify-center">
                     <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                     </svg>
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Processing Video</h3>
                <p className="text-slate-400 text-sm mb-4">Synchronizing audio with EveryAyah and applying ImageMagick text overlays...</p>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full animate-progress" style={{ width: '60%' }}></div>
                </div>
              </div>
            ) : previewMode ? (
              <VideoPreview ayahs={generatedAyahs} config={config} />
            ) : (
              <div className="w-full max-w-sm reel-aspect bg-slate-900 rounded-3xl border border-dashed border-slate-700 flex flex-col items-center justify-center p-8 text-center opacity-60">
                <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-slate-400 font-medium">Configure your settings and click Generate to see the preview</p>
              </div>
            )}
            
            <div className="mt-8 grid grid-cols-3 gap-4 w-full max-w-sm">
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                    <span className="block text-emerald-500 font-bold text-lg">1080p</span>
                    <span className="text-[10px] text-slate-500 uppercase tracking-tighter">Resolution</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                    <span className="block text-emerald-500 font-bold text-lg">9:16</span>
                    <span className="text-[10px] text-slate-500 uppercase tracking-tighter">Aspect Ratio</span>
                </div>
                <div className="bg-slate-900 p-3 rounded-xl border border-slate-800 text-center">
                    <span className="block text-emerald-500 font-bold text-lg">FFmpeg</span>
                    <span className="text-[10px] text-slate-500 uppercase tracking-tighter">Engine</span>
                </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Branding */}
      <footer className="mt-20 border-t border-slate-900 pt-10 text-center">
         <p className="text-slate-600 text-sm">Powered by EveryAyah, AlQuran Cloud & Pexels APIs</p>
         <div className="flex justify-center gap-6 mt-4">
            <div className="text-xs text-slate-700 font-bold uppercase">© 2024 Vision Studio</div>
         </div>
      </footer>
    </div>
  );
};

export default App;

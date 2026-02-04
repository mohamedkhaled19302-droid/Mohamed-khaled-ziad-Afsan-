
import React, { useState, useEffect, useRef } from 'react';
import { Ayah, GenerationConfig } from '../types';
import { getAudioUrl } from '../services/quranService';

interface Props {
  ayahs: Ayah[];
  config: GenerationConfig;
}

const VideoPreview: React.FC<Props> = ({ ayahs, config }) => {
  const [currentAyahIndex, setCurrentAyahIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied'>('idle');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const currentAyah = ayahs[currentAyahIndex];
  
  const surahNameEn = config.surah?.englishName || 'Quran';
  const surahNameAr = config.surah?.name || 'القرآن';
  const range = `${config.startAyah}-${config.endAyah}`;
  
  const videoTitle = `${surahNameEn} | Verse ${range} - Beautiful Recitation`;
  const videoTitleAr = `سورة ${surahNameAr} | الآيات ${range} - تلاوة خاشعة`;
  const trendingTags = `#quran #qurankareem #islam #islamic #allah #muslim #peace #spiritual #reels #quranquotes #mishary #foryou #explore #قرآن #قرآن_كريم`;

  // Handle Playback State changes
  useEffect(() => {
    const playMedia = async () => {
      if (isPlaying) {
        try {
          // Video must be muted for many mobile browsers to allow playback
          if (videoRef.current) {
            videoRef.current.muted = true;
            await videoRef.current.play();
          }
          if (audioRef.current) {
            // Only attempt play if a source exists and is not already playing
            await audioRef.current.play();
          }
        } catch (e) {
          console.warn("Playback prevented or not supported yet:", e);
          // If playback is blocked by browser policy, reset playing state
          if (e instanceof Error && e.name === 'NotAllowedError') {
            setIsPlaying(false);
          }
        }
      } else {
        audioRef.current?.pause();
        videoRef.current?.pause();
      }
    };

    playMedia();
  }, [isPlaying, currentAyahIndex]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      videoRef.current?.pause();
    };
  }, []);

  const handleAudioEnded = () => {
    if (currentAyahIndex < ayahs.length - 1) {
      setCurrentAyahIndex(prev => prev + 1);
    } else {
      setIsPlaying(false);
      setCurrentAyahIndex(0);
    }
  };

  const togglePlayback = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying(!isPlaying);
  };

  const handleDownload = async () => {
    if (!config.backgroundVideo) return;
    
    try {
      const response = await fetch(config.backgroundVideo);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `QuranReel_${surahNameEn}_${range}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed, opening in new tab:", error);
      window.open(config.backgroundVideo, '_blank');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopyStatus('copied');
    setTimeout(() => setCopyStatus('idle'), 2000);
  };

  return (
    <div className="w-full max-w-sm flex flex-col items-center">
      <div 
        className="reel-aspect w-full bg-black rounded-[32px] overflow-hidden relative shadow-2xl border-4 border-slate-900 group cursor-pointer"
        onClick={togglePlayback}
      >
        {config.backgroundVideo && (
          <video
            ref={videoRef}
            src={config.backgroundVideo}
            className="w-full h-full object-cover"
            loop
            muted
            playsInline
            webkit-playsinline="true"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60"></div>

        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center pointer-events-none">
          <div className="space-y-6 transform transition-all duration-700">
             <div className="text-emerald-400 font-bold tracking-widest text-xs uppercase opacity-80 mb-2">
                Surah {config.surah?.name} • {currentAyah?.numberInSurah}
             </div>
             
             <h2 className="arabic-text text-3xl md:text-4xl text-white leading-relaxed font-bold drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] px-4">
               {currentAyah?.text}
             </h2>

             <div className="h-1 w-20 bg-emerald-500 mx-auto rounded-full shadow-[0_0_15px_rgba(16,185,129,0.5)]"></div>
          </div>
        </div>

        {currentAyah && config.reciter && (
          <audio
            ref={audioRef}
            key={`audio-${currentAyah.numberInSurah}`}
            src={getAudioUrl(config.reciter.path, config.surah!.number, currentAyah.numberInSurah)}
            onEnded={handleAudioEnded}
            preload="auto"
          />
        )}

        <div className="absolute bottom-6 left-0 right-0 px-6 flex items-center justify-between pointer-events-none">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                     {isPlaying ? (
                        <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zM7 8a1 1 0 012 0v4a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v4a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                     ) : (
                        <svg className="w-4 h-4 text-white ml-0.5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                     )}
                </div>
                <span className="text-[10px] font-bold text-white/80 tracking-widest uppercase">Live Preview</span>
            </div>

            <div className="text-white/40 text-[10px] font-mono">
               {currentAyahIndex + 1} / {ayahs.length}
            </div>
        </div>

        {!isPlaying && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                <div className="w-20 h-20 rounded-full bg-emerald-500/80 flex items-center justify-center shadow-2xl backdrop-blur-sm transform transition-transform hover:scale-110">
                    <svg className="w-10 h-10 text-white ml-2" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
                </div>
            </div>
        )}
      </div>

      <div className="w-full mt-6 space-y-4">
        <button
          onClick={handleDownload}
          className="w-full flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl font-bold transition-all shadow-xl active:scale-95"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          Download Reel
        </button>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-inner">
           <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Social Media Kit</h4>
              <button 
                onClick={() => copyToClipboard(`${videoTitleAr}\n\n${videoTitle}\n\n${trendingTags}`)}
                className="text-[10px] bg-slate-800 hover:bg-slate-700 text-emerald-400 px-3 py-1 rounded-full border border-slate-700 transition-colors"
              >
                {copyStatus === 'copied' ? 'Copied!' : 'Copy All'}
              </button>
           </div>
           
           <div className="space-y-3">
              <div>
                <span className="text-[10px] text-slate-600 font-bold uppercase block mb-1">Suggested Titles</span>
                <p className="text-sm text-white font-medium arabic-text leading-tight mb-1">{videoTitleAr}</p>
                <p className="text-xs text-slate-400 leading-tight">{videoTitle}</p>
              </div>
              
              <div>
                <span className="text-[10px] text-slate-600 font-bold uppercase block mb-1">Trending Hashtags</span>
                <p className="text-xs text-emerald-500/80 font-mono leading-relaxed break-words italic">
                  {trendingTags}
                </p>
              </div>
           </div>
        </div>
      </div>
      
      <p className="mt-4 text-[10px] text-slate-600 max-w-xs text-center uppercase tracking-tight">
        Video asset optimized for Instagram Reels, TikTok, and YouTube Shorts
      </p>
    </div>
  );
};

export default VideoPreview;


import React from 'react';
import { Surah, Reciter, PexelsVideo, GenerationConfig } from '../types';

interface Props {
  surahs: Surah[];
  reciters: Reciter[];
  videos: PexelsVideo[];
  config: GenerationConfig;
  setConfig: React.Dispatch<React.SetStateAction<GenerationConfig>>;
  onGenerate: () => void;
  isGenerating: boolean;
}

const GeneratorForm: React.FC<Props> = ({ surahs, reciters, videos, config, setConfig, onGenerate, isGenerating }) => {
  const handleSurahChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const s = surahs.find(su => su.number === parseInt(e.target.value)) || null;
    setConfig(prev => ({ ...prev, surah: s, startAyah: 1, endAyah: 1 }));
  };

  const handleReciterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const r = reciters.find(rec => rec.id === e.target.value) || reciters[0];
    setConfig(prev => ({ ...prev, reciter: r }));
  };

  const handleVideoSelect = (video: PexelsVideo) => {
    const link = video.video_files.find(f => f.quality === 'hd' || f.quality === 'sd')?.link || video.video_files[0].link;
    setConfig(prev => ({ ...prev, backgroundVideo: link }));
  };

  return (
    <div className="bg-slate-900/50 rounded-2xl p-6 border border-slate-800 space-y-6">
      {/* Surah Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-400 block">Select Surah</label>
          <select 
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            value={config.surah?.number || ''}
            onChange={handleSurahChange}
          >
            {surahs.map(s => (
              <option key={s.number} value={s.number}>
                {s.number}. {s.name} ({s.englishName})
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-400 block">Select Reciter</label>
          <select 
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
            value={config.reciter?.id || ''}
            onChange={handleReciterChange}
          >
            {reciters.map(r => (
              <option key={r.id} value={r.id}>{r.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Range Selection */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-400 block">Start Ayah</label>
          <input 
            type="number"
            min="1"
            max={config.surah?.numberOfAyahs || 1}
            value={config.startAyah}
            onChange={(e) => setConfig(prev => ({ ...prev, startAyah: parseInt(e.target.value) }))}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-400 block">End Ayah</label>
          <input 
            type="number"
            min={config.startAyah}
            max={config.surah?.numberOfAyahs || 1}
            value={config.endAyah}
            onChange={(e) => setConfig(prev => ({ ...prev, endAyah: parseInt(e.target.value) }))}
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all"
          />
        </div>
      </div>

      {/* Video Grid */}
      <div className="space-y-2">
        <label className="text-sm font-semibold text-slate-400 block">Background Video (Nature)</label>
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3 max-h-48 overflow-y-auto p-1 scrollbar-hide">
          {videos.map(v => (
            <button
              key={v.id}
              onClick={() => handleVideoSelect(v)}
              className={`relative aspect-[9/16] rounded-lg overflow-hidden border-2 transition-all ${
                config.backgroundVideo === (v.video_files.find(f => f.quality === 'hd')?.link || v.video_files[0].link)
                ? 'border-emerald-500 scale-95' 
                : 'border-transparent opacity-60 hover:opacity-100'
              }`}
            >
              <img src={v.image} alt="Pexels nature" className="w-full h-full object-cover" />
              {config.backgroundVideo === (v.video_files.find(f => f.quality === 'hd')?.link || v.video_files[0].link) && (
                <div className="absolute inset-0 bg-emerald-500/20 flex items-center justify-center">
                   <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                   </svg>
                </div>
              )}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={isGenerating || !config.surah || !config.backgroundVideo}
        className={`w-full py-4 rounded-xl font-bold text-lg transition-all shadow-xl flex items-center justify-center gap-3 ${
          isGenerating 
          ? 'bg-slate-800 text-slate-500 cursor-not-allowed' 
          : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white transform hover:-translate-y-1'
        }`}
      >
        {isGenerating ? (
          <>
            <div className="w-5 h-5 border-2 border-slate-500 border-t-transparent rounded-full animate-spin"></div>
            Processing...
          </>
        ) : (
          <>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Generate Reel
          </>
        )}
      </button>
    </div>
  );
};

export default GeneratorForm;

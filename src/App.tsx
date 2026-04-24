import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SnakeGame } from './components/SnakeGame';
import { MusicPlayer } from './components/MusicPlayer';
import { TRACKS } from './constants';
import { Track } from './types';

export default function App() {
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = TRACKS[currentTrackIndex];

  const handleTrackSelect = (index: number) => {
    setCurrentTrackIndex(index);
    setIsPlaying(true);
  };

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.src = currentTrack.url;
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
      }
    }
  }, [currentTrackIndex]);

  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(e => console.error("Playback failed:", e));
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  return (
    <div className="w-full h-screen bg-[#020617] text-slate-100 font-sans p-8 flex flex-col relative overflow-hidden selection:bg-cyan-500/30">
      {/* Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-fuchsia-600/10 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-cyan-600/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Header Section */}
      <header className="flex justify-between items-end mb-8 z-10">
        <div className="flex flex-col">
          <h1 className="text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500 uppercase italic leading-none">
            Neon-Sync
          </h1>
          <p className="text-[10px] text-slate-400 font-mono tracking-widest mt-1 uppercase">v2.0 // Neural Interface</p>
        </div>
        
        <div className="flex items-center gap-8">
          <div className="text-right">
            <span className="block text-[10px] text-cyan-400 uppercase tracking-widest font-bold">Current Score</span>
            <span className="text-3xl font-mono text-white leading-none">{score.toString().padStart(5, '0')}</span>
          </div>
          <div className="h-10 w-[1px] bg-slate-800"></div>
          <div className="text-right">
            <span className="block text-[10px] text-fuchsia-400 uppercase tracking-widest font-bold">High Record</span>
            <span className="text-3xl font-mono text-white leading-none">{highScore.toString().padStart(5, '0')}</span>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex flex-1 gap-8 z-10 overflow-hidden">
        
        {/* Music Sidebar (Left) */}
        <aside className="w-72 flex flex-col gap-4">
          <div className="p-4 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md flex-1 overflow-hidden flex flex-col">
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">Playlist</h2>
            <div className="space-y-3 overflow-y-auto pr-2 custom-scrollbar">
              {TRACKS.map((track, index) => (
                <button
                  key={track.id}
                  onClick={() => handleTrackSelect(index)}
                  className={`w-full flex items-center gap-3 p-2 rounded-lg transition-all border text-left group ${
                    currentTrackIndex === index 
                      ? 'bg-cyan-500/10 border-cyan-500/20 shadow-[0_0_15px_rgba(6,182,212,0.1)]' 
                      : 'hover:bg-white/5 border-transparent'
                  }`}
                >
                  <div className={`w-8 h-8 rounded flex items-center justify-center transition-colors ${
                    currentTrackIndex === index ? 'bg-cyan-500/20' : 'bg-white/5 group-hover:bg-white/10'
                  }`}>
                    <span className={`text-xs italic font-mono ${
                      currentTrackIndex === index ? 'text-cyan-400' : 'text-slate-500'
                    }`}>
                      {(index + 1).toString().padStart(2, '0')}
                    </span>
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className={`text-sm font-semibold truncate ${
                      currentTrackIndex === index ? 'text-cyan-400' : 'text-slate-300'
                    }`}>{track.title}</p>
                    <p className={`text-[10px] ${
                      currentTrackIndex === index ? 'text-cyan-400/60' : 'text-slate-500'
                    }`}>{track.artist}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-fuchsia-600/20 to-purple-600/10 border border-fuchsia-500/30">
            <p className="text-[10px] text-fuchsia-400 uppercase font-bold tracking-widest mb-1">Pro Tip</p>
            <p className="text-xs text-slate-300 leading-relaxed">
              Snake reacts to the beat. Stay rhythmic to dominate the grid.
            </p>
          </div>
        </aside>

        {/* Snake Game Window (Center) */}
        <main className="flex-1 relative rounded-3xl border-4 border-slate-900 bg-black shadow-[0_0_60px_-15px_rgba(0,0,0,0.8)] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1e293b 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
          
          <SnakeGame 
            onScoreChange={setScore} 
            onHighScoreChange={(hs) => setHighScore(prev => Math.max(prev, hs))}
            isMusicPlaying={isPlaying}
          />

          {/* Game UI Overlay */}
          <div className="absolute top-6 left-6 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500 animate-pulse"></div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-cyan-400">System Active</span>
          </div>
        </main>
      </div>

      {/* Player Controls (Bottom) */}
      <footer className="mt-8 h-24 flex items-center gap-12 z-10">
        <MusicPlayer 
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          setIsPlaying={setIsPlaying}
          audioRef={audioRef}
          onNext={() => setCurrentTrackIndex(prev => (prev + 1) % TRACKS.length)}
          onPrev={() => setCurrentTrackIndex(prev => (prev - 1 + TRACKS.length) % TRACKS.length)}
        />
      </footer>

      <audio 
        ref={audioRef}
        onEnded={() => setCurrentTrackIndex(prev => (prev + 1) % TRACKS.length)}
      />
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(255,255,255,0.2); }
      `}</style>
    </div>
  );
}

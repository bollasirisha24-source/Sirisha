import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Pause, SkipForward, SkipBack, Music } from 'lucide-react';
import { Track } from '../types';

interface MusicPlayerProps {
  currentTrack: Track;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
  audioRef: React.RefObject<HTMLAudioElement | null>;
  onNext: () => void;
  onPrev: () => void;
}

export const MusicPlayer: React.FC<MusicPlayerProps> = ({
  currentTrack,
  isPlaying,
  setIsPlaying,
  audioRef,
  onNext,
  onPrev,
}) => {
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration);

    audio.addEventListener('timeupdate', updateTime);
    audio.addEventListener('loadedmetadata', updateDuration);

    return () => {
      audio.removeEventListener('timeupdate', updateTime);
      audio.removeEventListener('loadedmetadata', updateDuration);
    };
  }, [audioRef]);

  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progress = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="w-full flex items-center gap-12 h-full">
      {/* Now Playing Small Info */}
      <div className="flex items-center gap-4 min-w-[240px]">
        <div className="w-14 h-14 rounded-lg bg-gradient-to-tr from-cyan-600 to-fuchsia-600 flex items-center justify-center shadow-lg relative overflow-hidden group">
          <img 
            src={currentTrack.cover} 
            alt={currentTrack.title} 
            className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity"
            referrerPolicy="no-referrer"
          />
          {isPlaying && (
            <div className="relative flex items-end gap-0.5 h-6">
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  className="w-1 bg-white rounded-full"
                  animate={{ height: [8, 20, 12][i] }}
                  transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.2 }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="flex-1 overflow-hidden">
          <p className="text-sm font-bold text-white leading-tight truncate">{currentTrack.title}</p>
          <p className="text-[11px] text-slate-400 font-mono tracking-tighter">
            {formatTime(currentTime)} / {formatTime(duration || 0)}
          </p>
        </div>
      </div>

      {/* Playback Controls & Progress */}
      <div className="flex-1 flex flex-col gap-2 max-w-2xl">
        <div className="flex items-center justify-center gap-8">
          <button 
            onClick={onPrev}
            className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full"
          >
            <SkipBack className="w-5 h-5 fill-current" />
          </button>
          <button 
            onClick={() => setIsPlaying(!isPlaying)}
            className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:scale-105 active:scale-95 transition-all"
          >
            {isPlaying ? <Pause className="w-6 h-6 fill-black" /> : <Play className="w-6 h-6 fill-black ml-1" />}
          </button>
          <button 
            onClick={onNext}
            className="text-slate-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-full"
          >
            <SkipForward className="w-5 h-5 fill-current" />
          </button>
        </div>
        {/* Progress Bar Container */}
        <div className="relative w-full group">
          <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden relative cursor-pointer">
            <motion.div 
              className="absolute left-0 top-0 h-full bg-gradient-to-r from-cyan-400 to-fuchsia-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div 
            className="absolute -inset-2 z-10 cursor-pointer" 
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = e.clientX - rect.left;
              const pct = x / rect.width;
              if (audioRef.current) audioRef.current.currentTime = pct * (duration || 0);
            }}
          />
        </div>
      </div>

      {/* Extra Info */}
      <div className="min-w-[200px] flex items-center justify-end gap-4">
        <div className="flex items-center gap-2 text-slate-500 font-mono text-[10px] uppercase tracking-widest border border-slate-800 px-3 py-1 rounded-full">
          <Music className="w-3 h-3 text-fuchsia-400" />
          Beat Sync Active
        </div>
      </div>
    </div>
  );
};

'use client';

import { Play, Pause, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

interface AudioPlayerProps {
  src: string;
  className?: string;
  autoPlay?: boolean;
}

export function AudioPlayer({ src, className, autoPlay = false }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  // Effect to handle time updates and metadata
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => {
        setDuration(audio.duration);
        if (autoPlay) {
            audio.play().catch(error => {
                if ((error as DOMException).name !== 'AbortError') {
                    console.error('Auto-play failed:', error);
                }
            });
        }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
    };
  }, [src, autoPlay]);

  const togglePlayPause = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
    } else {
      audio.play().catch(error => {
        if ((error as DOMException).name !== 'AbortError') {
          console.error('Audio play failed:', error);
        }
      });
    }
  };

  const restart = () => {
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
      audio.play().catch(error => {
        if ((error as DOMException).name !== 'AbortError') {
          console.error('Audio restart-play failed:', error);
        }
      });
    }
  };

  const formatTime = (time: number) => {
    if (!Number.isFinite(time)) {
        return '0:00';
    }
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const progress = duration > 0 && Number.isFinite(duration) ? (currentTime / duration) * 100 : 0;

  if (!src) return null;

  return (
    <div className={cn("flex w-full items-center gap-3 rounded-lg border bg-card p-3", className)}>
      <audio 
        ref={audioRef} 
        src={src} 
        preload="metadata"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
       />
      <Button onClick={togglePlayPause} size="icon" variant="ghost">
        {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
        <span className="sr-only">{isPlaying ? 'Pause' : 'Play'}</span>
      </Button>
      <div className="flex-1">
        <div className="relative h-1.5 w-full rounded-full bg-muted">
          <div
            className="absolute h-1.5 rounded-full bg-primary"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
      <div className="text-xs font-mono text-muted-foreground">
        {formatTime(currentTime)} / {formatTime(duration)}
      </div>
      <Button onClick={restart} size="icon" variant="ghost">
        <RotateCcw className="h-5 w-5" />
        <span className="sr-only">Restart</span>
      </Button>
    </div>
  );
}

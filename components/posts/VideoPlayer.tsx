import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize } from 'lucide-react';

interface VideoPlayerProps {
  src: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ src }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true); // Muted by default
  const [volume, setVolume] = useState(0); // Start at 0 since it's muted
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Set initial muted state from component state
    video.muted = isMuted;

    const handleTimeUpdate = () => setProgress(video.currentTime);
    const handleDurationChange = () => setDuration(video.duration);
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    
    // This single listener updates all volume-related state based on the video element's properties
    const handleVolumeStateChange = () => {
      setIsMuted(video.muted || video.volume === 0);
      setVolume(video.volume);
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('volumechange', handleVolumeStateChange);

    // Manually call once to sync initial state
    handleVolumeStateChange();

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('volumechange', handleVolumeStateChange);
    };
  }, []);

  const togglePlay = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (videoRef.current) {
      isPlaying ? videoRef.current.pause() : videoRef.current.play();
    }
  };

  const toggleMute = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    const video = videoRef.current;
    if (video) {
      if (video.muted || video.volume === 0) {
        // If muted or volume is zero, unmute and set volume to full if it was 0.
        video.muted = false;
        video.volume = video.volume === 0 ? 1 : video.volume;
      } else {
        // Otherwise, just mute it.
        video.muted = true;
      }
    }
  };

  const handleVolumeSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation(); // prevent player from toggling play/pause
    const video = videoRef.current;
    if (video) {
      const newVolume = parseFloat(e.target.value);
      video.volume = newVolume;
      video.muted = newVolume === 0;
    }
  };
  
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (videoRef.current) {
        videoRef.current.currentTime = parseFloat(e.target.value);
    }
  };

  const formatTime = (time: number) => {
    if (isNaN(time) || time === 0) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div 
        className="relative group w-full h-full bg-black"
        onMouseEnter={() => setShowControls(true)}
        onMouseLeave={() => setShowControls(false)}
        onClick={togglePlay}
    >
      <video ref={videoRef} src={src} loop playsInline className="w-full h-full object-cover" />

      {!isPlaying && (
         <div className="absolute inset-0 flex items-center justify-center cursor-pointer pointer-events-none">
            <div className="bg-black/50 backdrop-blur-sm rounded-full p-4 hover:bg-black/70 transition-all duration-200 transform hover:scale-110">
                <Play className="w-8 h-8 text-white ml-1" />
            </div>
        </div>
      )}

      <div className={`absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 ${showControls || !isPlaying ? 'opacity-100' : 'opacity-0'}`}>
        {/* Progress Bar */}
        <div className="mb-2">
             <input 
                type="range" 
                min="0" 
                max={duration}
                value={progress}
                onChange={handleSeek}
                onClick={(e) => e.stopPropagation()}
                className="w-full h-1 bg-white/30 rounded-full appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
                style={{
                    background: `linear-gradient(to right, white ${ (progress / duration) * 100 }%, rgba(255, 255, 255, 0.3) ${ (progress / duration) * 100 }%)`
                }}
             />
        </div>
        {/* Controls */}
        <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
                <button className="p-2 hover:bg-white/20 rounded-full transition-colors duration-200" onClick={togglePlay}>
                    {isPlaying ? <Pause className="w-6 h-6 text-white" /> : <Play className="w-6 h-6 text-white ml-0.5" />}
                </button>
                 <div className="flex items-center group/volume">
                    <button className="p-2 hover:bg-white/20 rounded-full transition-colors duration-200" onClick={toggleMute}>
                        {isMuted ? <VolumeX className="w-6 h-6 text-white" /> : <Volume2 className="w-6 h-6 text-white" />}
                    </button>
                    <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={isMuted ? 0 : volume}
                        onChange={handleVolumeSliderChange}
                        onClick={(e) => e.stopPropagation()}
                        className="w-0 h-1 bg-white/30 rounded-full appearance-none cursor-pointer transition-all duration-300 group-hover/volume:w-20 ml-2 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:bg-white [&::-webkit-slider-thumb]:rounded-full"
                        style={{
                            background: `linear-gradient(to right, white ${ (isMuted ? 0 : volume) * 100 }%, rgba(255, 255, 255, 0.3) ${ (isMuted ? 0 : volume) * 100 }%)`
                        }}
                    />
                </div>
                <span className="text-white text-sm font-mono">{formatTime(progress)} / {formatTime(duration)}</span>
            </div>
            <div className="flex items-center space-x-2">
                 <button className="p-2 hover:bg-white/20 rounded-full transition-colors duration-200" onClick={(e) => { e.stopPropagation(); videoRef.current?.requestFullscreen(); }}>
                    <Maximize className="w-6 h-6 text-white" />
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;

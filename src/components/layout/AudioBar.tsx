import React, { useState } from 'react';
import { Volume2, VolumeX, Square, Sliders, Music } from 'lucide-react';
import { useAudioStore, AVAILABLE_AMBIENT_SOUNDS } from '../../stores/useAudioStore';

interface AudioBarProps {
  onOpenSoundscape?: () => void;
}

export const AudioBar: React.FC<AudioBarProps> = ({ onOpenSoundscape }) => {
  const {
    activeSounds,
    isMuted,
    masterVolume,
    setMasterVolume,
    toggleMute,
    stopAllSounds,
    currentTrack,
    isTrackPlaying,
    toggleTrackPlayback,
  } = useAudioStore();

  const [showVolumePopup, setShowVolumePopup] = useState(false);

  const activeSoundKeys = Object.keys(activeSounds);
  const activeCount = activeSoundKeys.length + (currentTrack && isTrackPlaying ? 1 : 0);

  if (activeCount === 0 && !currentTrack) {
    return null;
  }

  // Get active sound names
  const activeNames = activeSoundKeys
    .map((id) => AVAILABLE_AMBIENT_SOUNDS.find((s) => s.id === id)?.name || id)
    .join(' · ');

  return (
    <div className="fixed bottom-16 md:bottom-5 right-4 md:right-8 z-30 animate-slide-up">
      <div className="bg-theme-surface/90 backdrop-blur-md border border-theme-border rounded-2xl shadow-modal px-3.5 py-2 flex items-center gap-3">
        {/* Ambient indicator */}
        <button
          onClick={onOpenSoundscape}
          className="flex items-center gap-2 text-left hover:opacity-80 transition-opacity"
          title="Open Soundscape Studio"
        >
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-theme-accent opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-theme-accent" />
          </span>
          <div className="max-w-[140px] md:max-w-[200px] truncate">
            <span className="text-xs font-medium text-theme-text-primary block truncate">
              {currentTrack ? currentTrack.title : activeNames || 'Ambient Active'}
            </span>
            <span className="text-[10px] text-theme-text-muted block leading-none">
              {activeCount} {activeCount === 1 ? 'layer' : 'layers'} playing
            </span>
          </div>
        </button>

        {/* Music mini toggle */}
        {currentTrack && (
          <button
            onClick={toggleTrackPlayback}
            className="p-1.5 rounded-lg text-theme-accent bg-theme-accent-surface hover:bg-theme-accent-subtle transition-colors"
            title={isTrackPlaying ? 'Pause Music' : 'Play Music'}
          >
            <Music size={14} className={isTrackPlaying ? 'animate-pulse' : ''} />
          </button>
        )}

        <div className="h-4 w-px bg-theme-border/70" />

        {/* Volume controls */}
        <div className="relative flex items-center gap-1">
          <button
            onClick={toggleMute}
            className="p-1.5 rounded-lg text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-subtle transition-colors"
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>

          <button
            onClick={() => setShowVolumePopup(!showVolumePopup)}
            className={`p-1.5 rounded-lg transition-colors ${
              showVolumePopup
                ? 'bg-theme-subtle text-theme-text-primary'
                : 'text-theme-text-muted hover:text-theme-text-primary hover:bg-theme-subtle'
            }`}
            title="Adjust Volume"
          >
            <Sliders size={15} />
          </button>

          {/* Volume slider popover */}
          {showVolumePopup && (
            <div className="absolute bottom-10 right-0 bg-theme-surface border border-theme-border rounded-xl shadow-card p-3 w-40 z-50 animate-slide-up">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium text-theme-text-muted">Master Volume</span>
                <span className="text-[11px] font-mono text-theme-text-primary">
                  {Math.round(masterVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={masterVolume}
                onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                className="w-full accent-theme-accent cursor-pointer"
              />
            </div>
          )}

          {/* Stop all button */}
          <button
            onClick={stopAllSounds}
            className="p-1.5 rounded-lg text-theme-text-muted hover:text-theme-danger hover:bg-theme-danger-surface transition-colors ml-0.5"
            title="Stop all sounds"
          >
            <Square size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

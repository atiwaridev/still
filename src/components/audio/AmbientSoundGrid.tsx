import React, { useState, useRef } from 'react';
import { useAudioStore, AVAILABLE_AMBIENT_SOUNDS } from '../../stores/useAudioStore';
import { AmbientSoundCard } from './AmbientSoundCard';
import {
  Volume2,
  VolumeX,
  Square,
  Upload,
  Play,
  Pause,
  Music,
  Trash2,
  Sparkles,
} from 'lucide-react';
import { Button } from '../common/Button';
import { formatSeconds } from '../../utils/time';

export const AmbientSoundGrid: React.FC = () => {
  const {
    activeSounds,
    toggleSound,
    setSoundVolume,
    stopAllSounds,
    masterVolume,
    setMasterVolume,
    isMuted,
    toggleMute,
    customTracks,
    addCustomTrack,
    removeCustomTrack,
    currentTrack,
    selectTrack,
    isTrackPlaying,
    toggleTrackPlayback,
    trackVolume,
    setTrackVolume,
    trackCurrentTime,
    trackDuration,
  } = useAudioStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'nature' | 'noise'>('all');

  const filteredSounds = AVAILABLE_AMBIENT_SOUNDS.filter((s) => {
    if (categoryFilter === 'all') return true;
    return s.category === categoryFilter;
  });

  const activeSoundCount = Object.keys(activeSounds).length;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      addCustomTrack(file);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12">
      {/* Studio Header & Master Controls */}
      <div className="bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-theme-text-primary">
              Soundscape Studio
            </h2>
            <p className="text-xs text-theme-text-muted mt-1">
              Combine layered procedural frequencies and local audio to build your acoustic focus bubble.
            </p>
          </div>

          {/* Master Controller */}
          <div className="flex items-center gap-3 bg-theme-subtle/80 p-2 rounded-xl border border-theme-border/60">
            <button
              onClick={toggleMute}
              className="p-2 rounded-lg text-theme-text-secondary hover:text-theme-text-primary hover:bg-theme-surface transition-colors"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-theme-text-muted font-medium">Master</span>
              <input
                type="range"
                min="0"
                max="1"
                step="0.02"
                value={masterVolume}
                onChange={(e) => setMasterVolume(parseFloat(e.target.value))}
                className="w-24 md:w-32 accent-theme-accent cursor-pointer"
              />
              <span className="text-xs font-mono text-theme-text-primary w-8">
                {Math.round(masterVolume * 100)}%
              </span>
            </div>

            {activeSoundCount > 0 && (
              <button
                onClick={stopAllSounds}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-theme-danger bg-theme-danger-surface hover:bg-theme-danger hover:text-white transition-colors"
              >
                <Square size={12} />
                <span>Stop All</span>
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1 mt-5 border-t border-theme-border/60 pt-4">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              categoryFilter === 'all'
                ? 'bg-theme-accent-surface text-theme-accent font-semibold'
                : 'text-theme-text-muted hover:text-theme-text-secondary hover:bg-theme-subtle'
            }`}
          >
            All Soundscapes ({AVAILABLE_AMBIENT_SOUNDS.length})
          </button>
          <button
            onClick={() => setCategoryFilter('nature')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              categoryFilter === 'nature'
                ? 'bg-theme-accent-surface text-theme-accent font-semibold'
                : 'text-theme-text-muted hover:text-theme-text-secondary hover:bg-theme-subtle'
            }`}
          >
            Nature & Organic
          </button>
          <button
            onClick={() => setCategoryFilter('noise')}
            className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              categoryFilter === 'noise'
                ? 'bg-theme-accent-surface text-theme-accent font-semibold'
                : 'text-theme-text-muted hover:text-theme-text-secondary hover:bg-theme-subtle'
            }`}
          >
            Noise & Frequencies
          </button>
        </div>
      </div>

      {/* Ambient Sound Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredSounds.map((sound) => (
          <AmbientSoundCard
            key={sound.id}
            sound={sound}
            isActive={sound.id in activeSounds}
            volume={activeSounds[sound.id] || 0.5}
            onToggle={() => toggleSound(sound.id)}
            onVolumeChange={(vol) => setSoundVolume(sound.id, vol)}
          />
        ))}
      </div>

      {/* Local Music / Audio Tracks Section */}
      <div className="bg-theme-surface border border-theme-border rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <Music size={18} className="text-theme-accent" />
              <h3 className="text-base font-semibold text-theme-text-primary">
                Personal Audio & Music Player
              </h3>
            </div>
            <p className="text-xs text-theme-text-muted mt-0.5">
              Play local ambient music or study tracks from your device without uploading to any cloud.
            </p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="shrink-0"
          >
            <Upload size={14} />
            <span>Add Audio File</span>
          </Button>
        </div>

        {/* Active Track Player Bar */}
        {currentTrack && (
          <div className="p-4 rounded-xl bg-theme-subtle/80 border border-theme-border mb-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  onClick={toggleTrackPlayback}
                  className="w-9 h-9 rounded-xl bg-theme-accent text-white flex items-center justify-center shrink-0 hover:bg-theme-accent-hover transition-colors shadow-xs"
                >
                  {isTrackPlaying ? (
                    <Pause size={16} fill="currentColor" />
                  ) : (
                    <Play size={16} fill="currentColor" />
                  )}
                </button>
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-theme-text-primary block truncate">
                    {currentTrack.title}
                  </span>
                  <span className="text-[11px] text-theme-text-muted">
                    {formatSeconds(trackCurrentTime)} / {formatSeconds(trackDuration)}
                  </span>
                </div>
              </div>

              {/* Volume */}
              <div className="flex items-center gap-2 shrink-0">
                <Volume2 size={14} className="text-theme-text-muted" />
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={trackVolume}
                  onChange={(e) => setTrackVolume(parseFloat(e.target.value))}
                  className="w-20 accent-theme-accent"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tracks List */}
        {customTracks.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-theme-border/80 rounded-xl">
            <p className="text-xs text-theme-text-muted">
              No local audio tracks loaded. Click "Add Audio File" above to load lo-fi beats, classical music, or study playlists.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {customTracks.map((track) => (
              <div
                key={track.id}
                className="flex items-center justify-between p-2.5 rounded-xl border border-theme-border/60 bg-theme-surface hover:bg-theme-subtle transition-colors"
              >
                <button
                  onClick={() => selectTrack(track)}
                  className="flex items-center gap-2.5 min-w-0 text-left flex-1"
                >
                  <Music size={14} className="text-theme-accent shrink-0" />
                  <span className="text-xs font-medium text-theme-text-primary truncate">
                    {track.title}
                  </span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => selectTrack(track)}
                    className="p-1 rounded-lg text-theme-accent hover:bg-theme-accent-surface"
                  >
                    <Play size={14} />
                  </button>
                  <button
                    onClick={() => removeCustomTrack(track.id)}
                    className="p-1 rounded-lg text-theme-text-muted hover:text-theme-danger hover:bg-theme-danger-surface"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Future Integrations Architecture Notice */}
        <div className="mt-4 pt-3 border-t border-theme-border/40 flex items-center gap-2 text-[11px] text-theme-text-muted">
          <Sparkles size={13} className="text-theme-accent shrink-0" />
          <span>
            Provider-abstracted architecture: Ready for future Spotify / Lo-Fi stream integration plugins.
          </span>
        </div>
      </div>
    </div>
  );
};

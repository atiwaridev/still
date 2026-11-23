import { create } from 'zustand';
import { AmbientSound, AudioTrack } from '../types';
import { SoundEngineInstance } from '../services/audio/soundEngine';

export const AVAILABLE_AMBIENT_SOUNDS: AmbientSound[] = [
  { id: 'rain', name: 'Gentle Rain', category: 'nature', icon: 'CloudRain', description: 'Soft continuous rainfall for deep concentration' },
  { id: 'ocean', name: 'Ocean Swell', category: 'nature', icon: 'Waves', description: 'Calming rhythmic coastal waves' },
  { id: 'forest', name: 'Forest Birds', category: 'nature', icon: 'Trees', description: 'Subtle woodland breeze and gentle chirps' },
  { id: 'fireplace', name: 'Fireplace', category: 'nature', icon: 'Flame', description: 'Warm hearth with soothing crackles' },
  { id: 'wind', name: 'Gentle Wind', category: 'nature', icon: 'Wind', description: 'Highland breeze through open meadows' },
  { id: 'brown-noise', name: 'Brown Noise', category: 'noise', icon: 'Disc', description: 'Deep, warm frequency profile for ADHD and hyperfocus' },
  { id: 'pink-noise', name: 'Pink Noise', category: 'noise', icon: 'Sliders', description: 'Balanced 1/f acoustic power for cognitive focus' },
  { id: 'white-noise', name: 'White Noise', category: 'noise', icon: 'Radio', description: 'Equal energy across all audible frequencies' },
];

interface AudioStoreState {
  masterVolume: number;
  isMuted: boolean;
  activeSounds: Record<string, number>; // soundId -> volume (0 - 1)
  customTracks: AudioTrack[];
  currentTrack: AudioTrack | null;
  isTrackPlaying: boolean;
  trackVolume: number;
  trackCurrentTime: number;
  trackDuration: number;

  // Actions
  toggleSound: (soundId: string) => void;
  setSoundVolume: (soundId: string, volume: number) => void;
  stopAllSounds: () => void;
  setMasterVolume: (vol: number) => void;
  toggleMute: () => void;

  // Custom local track player
  addCustomTrack: (file: File) => void;
  removeCustomTrack: (trackId: string) => void;
  selectTrack: (track: AudioTrack | null) => void;
  toggleTrackPlayback: () => void;
  setTrackVolume: (vol: number) => void;
  setTrackProgress: (time: number, duration: number) => void;
}

let audioElement: HTMLAudioElement | null = null;

function getAudioElement(): HTMLAudioElement {
  if (!audioElement && typeof window !== 'undefined') {
    audioElement = new Audio();
    audioElement.preload = 'auto';
  }
  return audioElement!;
}

export const useAudioStore = create<AudioStoreState>((set, get) => ({
  masterVolume: 0.7,
  isMuted: false,
  activeSounds: {},
  customTracks: [],
  currentTrack: null,
  isTrackPlaying: false,
  trackVolume: 0.6,
  trackCurrentTime: 0,
  trackDuration: 0,

  toggleSound: (soundId: string) => {
    const { activeSounds, isMuted } = get();
    const isActive = soundId in activeSounds;

    if (isActive) {
      SoundEngineInstance.stopSound(soundId);
      const next = { ...activeSounds };
      delete next[soundId];
      set({ activeSounds: next });
    } else {
      const vol = 0.5;
      if (!isMuted) {
        SoundEngineInstance.startSound(soundId, vol);
      }
      set({
        activeSounds: {
          ...activeSounds,
          [soundId]: vol,
        },
      });
    }
  },

  setSoundVolume: (soundId: string, volume: number) => {
    const { activeSounds, isMuted } = get();
    if (!isMuted && soundId in activeSounds) {
      SoundEngineInstance.setSoundVolume(soundId, volume);
    }
    set({
      activeSounds: {
        ...activeSounds,
        [soundId]: volume,
      },
    });
  },

  stopAllSounds: () => {
    SoundEngineInstance.stopAll();
    const audio = audioElement;
    if (audio) {
      audio.pause();
    }
    set({
      activeSounds: {},
      isTrackPlaying: false,
    });
  },

  setMasterVolume: (vol: number) => {
    SoundEngineInstance.setMasterVolume(vol);
    const audio = audioElement;
    if (audio) {
      audio.volume = vol * get().trackVolume;
    }
    set({ masterVolume: vol });
  },

  toggleMute: () => {
    const { isMuted, masterVolume, activeSounds } = get();
    if (isMuted) {
      // Unmute
      SoundEngineInstance.setMasterVolume(masterVolume);
      for (const [id, vol] of Object.entries(activeSounds)) {
        SoundEngineInstance.startSound(id, vol);
      }
      const audio = audioElement;
      if (audio && get().isTrackPlaying) {
        audio.volume = masterVolume * get().trackVolume;
        audio.play().catch(() => {});
      }
      set({ isMuted: false });
    } else {
      // Mute
      SoundEngineInstance.setMasterVolume(0);
      SoundEngineInstance.stopAll();
      const audio = audioElement;
      if (audio) {
        audio.pause();
      }
      set({ isMuted: true });
    }
  },

  addCustomTrack: (file: File) => {
    const url = URL.createObjectURL(file);
    const newTrack: AudioTrack = {
      id: `local-${Date.now()}`,
      title: file.name.replace(/\.[^/.]+$/, ''),
      artist: 'Local File',
      source: 'local',
      url,
      file,
    };
    set((state) => ({
      customTracks: [...state.customTracks, newTrack],
    }));
  },

  removeCustomTrack: (trackId: string) => {
    const { currentTrack, customTracks } = get();
    if (currentTrack?.id === trackId) {
      const audio = getAudioElement();
      audio.pause();
      set({ currentTrack: null, isTrackPlaying: false });
    }
    set({
      customTracks: customTracks.filter((t) => t.id !== trackId),
    });
  },

  selectTrack: (track: AudioTrack | null) => {
    const audio = getAudioElement();
    if (!track) {
      audio.pause();
      set({ currentTrack: null, isTrackPlaying: false });
      return;
    }

    if (track.url) {
      audio.src = track.url;
      audio.volume = get().masterVolume * get().trackVolume;
      audio.play().then(() => {
        set({ currentTrack: track, isTrackPlaying: true });
      }).catch((e) => {
        console.warn('Playback error:', e);
      });

      audio.ontimeupdate = () => {
        get().setTrackProgress(audio.currentTime, audio.duration || 0);
      };
      audio.onended = () => {
        set({ isTrackPlaying: false });
      };
    }
  },

  toggleTrackPlayback: () => {
    const { currentTrack, isTrackPlaying, masterVolume, trackVolume } = get();
    const audio = getAudioElement();

    if (!currentTrack) return;

    if (isTrackPlaying) {
      audio.pause();
      set({ isTrackPlaying: false });
    } else {
      audio.volume = masterVolume * trackVolume;
      audio.play().then(() => {
        set({ isTrackPlaying: true });
      }).catch(() => {});
    }
  },

  setTrackVolume: (vol: number) => {
    const audio = getAudioElement();
    audio.volume = get().masterVolume * vol;
    set({ trackVolume: vol });
  },

  setTrackProgress: (time: number, duration: number) => {
    set({ trackCurrentTime: time, trackDuration: duration });
  },
}));

import React from 'react';
import { AmbientSound } from '../../types';
import {
  CloudRain,
  Waves,
  Trees,
  Flame,
  Wind,
  Disc,
  Sliders,
  Radio,
  Coffee,
  Volume2,
} from 'lucide-react';

interface AmbientSoundCardProps {
  sound: AmbientSound;
  isActive: boolean;
  volume: number;
  onToggle: () => void;
  onVolumeChange: (vol: number) => void;
}

export const AmbientSoundCard: React.FC<AmbientSoundCardProps> = ({
  sound,
  isActive,
  volume,
  onToggle,
  onVolumeChange,
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'CloudRain':
        return CloudRain;
      case 'Waves':
        return Waves;
      case 'Trees':
        return Trees;
      case 'Flame':
        return Flame;
      case 'Wind':
        return Wind;
      case 'Disc':
        return Disc;
      case 'Sliders':
        return Sliders;
      case 'Radio':
        return Radio;
      default:
        return Coffee;
    }
  };

  const IconComponent = getIcon(sound.icon);

  return (
    <div
      className={`p-4 rounded-2xl border transition-all ${
        isActive
          ? 'bg-theme-surface border-theme-accent shadow-card'
          : 'bg-theme-surface/60 border-theme-border hover:border-theme-border-subtle'
      }`}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
              isActive
                ? 'bg-theme-accent text-white shadow-xs'
                : 'bg-theme-subtle text-theme-text-muted'
            }`}
          >
            <IconComponent size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-theme-text-primary leading-tight">
              {sound.name}
            </h3>
            <span className="text-[10px] uppercase tracking-wider text-theme-text-muted">
              {sound.category}
            </span>
          </div>
        </div>

        {/* Toggle switch button */}
        <button
          onClick={onToggle}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
            isActive ? 'bg-theme-accent' : 'bg-theme-subtle border border-theme-border'
          }`}
          aria-label={`Toggle ${sound.name}`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-xs ${
              isActive ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      <p className="text-xs text-theme-text-secondary leading-relaxed mb-3">
        {sound.description}
      </p>

      {/* Independent Volume Slider */}
      {isActive && (
        <div className="pt-2 border-t border-theme-border/60 flex items-center gap-2 animate-fade-in">
          <Volume2 size={13} className="text-theme-text-muted shrink-0" />
          <input
            type="range"
            min="0"
            max="1"
            step="0.02"
            value={volume}
            onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
            className="w-full accent-theme-accent"
          />
          <span className="text-[11px] font-mono text-theme-text-muted shrink-0 w-8 text-right">
            {Math.round(volume * 100)}%
          </span>
        </div>
      )}
    </div>
  );
};

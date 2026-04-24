import React from 'react';
import { ObfuscatedText, CanvasText } from './SecureText';

interface PhenomenaControlsProps {
  presets: Record<string, any>;
  currentPreset: string;
  intensity: number;
  speed: number;
  onPresetChange: (id: string) => void;
  onIntensityChange: (val: number) => void;
  onSpeedChange: (val: number) => void;
}

const PhenomenaControls: React.FC<PhenomenaControlsProps> = ({
  presets,
  currentPreset,
  intensity,
  speed,
  onPresetChange,
  onIntensityChange,
  onSpeedChange,
}) => {
  return (
    <div className="controls">
      <h3>
        <ObfuscatedText text="Customize Phenomenon" />
      </h3>

      <div className="control-group">
        <label>
          <ObfuscatedText text="State Select" />
        </label>
        <select 
          value={currentPreset} 
          onChange={(e) => onPresetChange(e.target.value)}
        >
          {Object.entries(presets).map(([id, data]) => (
            <option key={id} value={id}>
              {data.name}
            </option>
          ))}
        </select>
      </div>

      <div className="control-group">
        <label className="flex justify-between">
          <ObfuscatedText text="Intensity" />
          <CanvasText text={intensity.toFixed(1)} fontSize={14} color="#8ab4f8" />
        </label>
        <input
          type="range"
          min="0.1"
          max="3"
          step="0.1"
          value={intensity}
          onChange={(e) => onIntensityChange(parseFloat(e.target.value))}
        />
      </div>

      <div className="control-group">
        <label className="flex justify-between">
          <ObfuscatedText text="Flow Speed" />
          <CanvasText text={speed.toFixed(1)} fontSize={14} color="#8ab4f8" />
        </label>
        <input
          type="range"
          min="0"
          max="5"
          step="0.1"
          value={speed}
          onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
        />
      </div>
    </div>
  );
};

export default PhenomenaControls;

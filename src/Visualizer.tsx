import React, { useState, useEffect, useMemo } from 'react';
import PhenomenaCanvas from './components/PhenomenaCanvas';
import PhenomenaControls from './components/PhenomenaControls';
import { ENCRYPTED_DATA } from './data/encryptedData';
import { decryptData } from './utils/cryptoUtils';

const Visualizer: React.FC = () => {
  const [data, setData] = useState<Record<string, any> | null>(null);
  const [currentPreset, setCurrentPreset] = useState('aurora');
  const [intensity, setIntensity] = useState(1.0);
  const [speed, setSpeed] = useState(1.0);

  // Layer 2: Runtime Decryption (Memory-Only)
  useEffect(() => {
    const decrypted = decryptData(ENCRYPTED_DATA);
    if (decrypted) {
      setData(decrypted);
    }
  }, []);

  const activeColors = useMemo(() => {
    if (!data || !data[currentPreset]) return { color1: '#000', color2: '#000', color3: '#000' };
    return data[currentPreset].shaderColors;
  }, [data, currentPreset]);

  if (!data) return <div className="loading">Decrypting Secure Stream...</div>;

  return (
    <div className="app-container">
      <PhenomenaCanvas 
        colors={activeColors} 
        intensity={intensity} 
        speed={speed} 
      />
      
      <PhenomenaControls
        presets={data}
        currentPreset={currentPreset}
        intensity={intensity}
        speed={speed}
        onPresetChange={setCurrentPreset}
        onIntensityChange={setIntensity}
        onSpeedChange={setSpeed}
      />
    </div>
  );
};

export default Visualizer;

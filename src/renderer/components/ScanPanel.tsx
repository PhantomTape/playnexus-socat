import React, { useState } from 'react';
import './ScanPanel.css';

interface ScanPanelProps {
  onScanStart: (options: any) => void;
  onScanStop: () => void;
  isScanning: boolean;
  progress: number;
}

export const ScanPanel: React.FC<ScanPanelProps> = ({ onScanStart, onScanStop, isScanning, progress }) => {
  const [mode, setMode] = useState<'relay' | 'listen' | 'forward'>('relay');
  const [source, setSource] = useState('tcp-listen:4444');
  const [destination, setDestination] = useState('tcp:192.168.1.1:80');
  const [protocol, setProtocol] = useState<'tcp' | 'udp' | 'ssl'>('tcp');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isScanning) {
      onScanStop();
    } else {
      onScanStart({
        mode,
        source: mode !== 'forward' ? source : undefined,
        destination: mode !== 'listen' ? destination : undefined,
        protocol
      });
    }
  };

  return (
    <div className="scan-panel glass-panel">
      <h2 className="panel-title">Socat Configuration</h2>
      <form onSubmit={handleSubmit} className="scan-form">
        <div className="form-group">
          <label className="form-label">Mode</label>
          <select value={mode} onChange={(e) => setMode(e.target.value as 'relay' | 'listen' | 'forward')} className="glass-input neon-input" disabled={isScanning}>
            <option value="relay">Relay</option>
            <option value="listen">Listen</option>
            <option value="forward">Forward</option>
          </select>
        </div>
        {mode !== 'forward' && (
          <div className="form-group">
            <label className="form-label">Source</label>
            <input type="text" value={source} onChange={(e) => setSource(e.target.value)} placeholder="tcp-listen:4444 or tcp:host:port" className="glass-input neon-input" disabled={isScanning} />
          </div>
        )}
        {mode !== 'listen' && (
          <div className="form-group">
            <label className="form-label">Destination</label>
            <input type="text" value={destination} onChange={(e) => setDestination(e.target.value)} placeholder="tcp:host:port" className="glass-input neon-input" disabled={isScanning} />
          </div>
        )}
        <div className="form-group">
          <label className="form-label">Protocol</label>
          <select value={protocol} onChange={(e) => setProtocol(e.target.value as 'tcp' | 'udp' | 'ssl')} className="glass-input neon-input" disabled={isScanning}>
            <option value="tcp">TCP</option>
            <option value="udp">UDP</option>
            <option value="ssl">SSL</option>
          </select>
        </div>
        {isScanning && (
          <div className="progress-container">
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progress}%` }}></div>
            </div>
            <span className="progress-text">{progress}%</span>
          </div>
        )}
        <button type="submit" className={`scan-button neon-button ${isScanning ? 'pulsing' : ''}`}>
          {isScanning ? 'Stop' : mode === 'relay' ? 'Start Relay' : mode === 'listen' ? 'Start Listening' : 'Start Forwarding'}
        </button>
      </form>
    </div>
  );
};

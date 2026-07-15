import React from 'react';
import './ResultsPanel.css';

interface ResultsPanelProps {
  result: any;
}

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ result }) => {
  if (!result) {
    return (
      <div className="results-panel glass-panel">
        <h2 className="panel-title">Socat Results</h2>
        <div className="empty-state">
          <div className="empty-icon">🔌</div>
          <h3>No Results Yet</h3>
          <p>Start a Socat operation to see results.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="results-panel glass-panel">
      <h2 className="panel-title">Socat Results</h2>
      <div className="results-summary">
        <div className="summary-item">
          <strong>Status:</strong> <span className={`status-${result.status}`}>{result.status}</span>
        </div>
        <div className="summary-item">
          <strong>Mode:</strong> {result.mode}
        </div>
        {result.source && (
          <div className="summary-item">
            <strong>Source:</strong> {result.source}
          </div>
        )}
        {result.destination && (
          <div className="summary-item">
            <strong>Destination:</strong> {result.destination}
          </div>
        )}
        {result.duration && (
          <div className="summary-item">
            <strong>Duration:</strong> {result.duration} seconds
          </div>
        )}
        {result.data && (
          <div className="summary-item">
            <strong>Data Items:</strong> {result.data.length}
          </div>
        )}
      </div>

      <div className="results-content">
        {result.data && result.data.length > 0 ? (
          <div className="data-section">
            <h3 style={{ color: '#00ffff', marginBottom: '15px' }}>Data</h3>
            <div className="data-list" style={{ maxHeight: '500px', overflowY: 'auto', fontFamily: 'monospace', backgroundColor: 'rgba(0, 0, 0, 0.3)', padding: '15px', borderRadius: '8px' }}>
              {result.data.map((item: any, index: number) => (
                <div key={index} style={{ marginBottom: '10px', padding: '8px', borderLeft: `3px solid ${item.type === 'sent' ? '#00ff00' : '#00ffff'}` }}>
                  <div style={{ fontSize: '12px', color: '#888', marginBottom: '4px' }}>
                    [{new Date(item.timestamp).toLocaleTimeString()}] {item.type.toUpperCase()}
                  </div>
                  <div style={{ color: '#fff', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                    {item.content}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📡</div>
            <h3>No Data</h3>
            <p>No data has been sent or received yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

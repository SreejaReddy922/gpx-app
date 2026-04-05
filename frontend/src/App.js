import { useState } from 'react';
import FileUpload from './components/FileUpload';
import ResultsPanel from './components/ResultsPanel';
import ElevationChart from './components/ElevationChart';
import TrackPlot from './components/TrackPlot';
import { calculateMeasurements } from './services/api';
import './App.css';

function App() {
  const [track, setTrack] = useState(null);
  const [measurements, setMeasurements] = useState(null);

  async function handleTrackLoaded(newTrack) {
    setTrack(newTrack);

    try {
      if (newTrack?.points?.length) {
        const results = await calculateMeasurements(newTrack.points);
        setMeasurements(results);
      } else {
        setMeasurements(null);
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      alert('Could not calculate measurements: ' + message);
    }
  }

  return (
    <div className="App">
      <FileUpload onTrackLoaded={handleTrackLoaded} />
      <ResultsPanel measurements={measurements} trackName={track?.name} />
      <TrackPlot track={track} measurements={measurements} />
      <ElevationChart track={track} />
    </div>
  );
}

export default App;

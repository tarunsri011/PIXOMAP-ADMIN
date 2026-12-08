import React, { useState, useEffect } from 'react';
import { Building2, Radio, ShieldCheck, BarChart3, Plus, RefreshCw, Layers, CheckCircle2, AlertTriangle, Cpu, PenTool, Square, Circle, MapPin, Trash2, Sliders, LifeBuoy, Map } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [venueId, setVenueId] = useState('ven_test_01');
  const [venues, setVenues] = useState([]);
  const [beacons, setBeacons] = useState([]);
  const [pois, setPois] = useState([]);
  const [triageReports, setTriageReports] = useState([]);
  const [fleetStats, setFleetStats] = useState(null);
  const [publishResult, setPublishResult] = useState(null);
  const [loading, setLoading] = useState(false);

  // Layout Studio Interactive State
  const [drawTool, setDrawTool] = useState('room');
  const [elements, setElements] = useState([
    { id: 'el_1', type: 'room', points: [{x: 50, y: 50}, {x: 350, y: 50}, {x: 350, y: 250}, {x: 50, y: 250}], color: 'rgba(99, 102, 241, 0.15)', border: '#6366f1' },
    { id: 'el_2', type: 'wall', points: [{x: 350, y: 50}, {x: 550, y: 50}, {x: 550, y: 250}, {x: 350, y: 250}], color: 'rgba(239, 68, 68, 0.15)', border: '#ef4444' }
  ]);
  const [currentPoints, setCurrentPoints] = useState([]);

  // Walk-Test Calibration State
  const [calibDistance, setCalibDistance] = useState('3.0');
  const [calibRssi, setCalibRssi] = useState('-68');
  const [calibResult, setCalibResult] = useState(null);

  // New Venue Form State
  const [newVenueName, setNewVenueName] = useState('');
  const [newVenueId, setNewVenueId] = useState('');

  // New Beacon Form State
  const [bUuid, setBUuid] = useState('FDA50693-A4E2-4FB1-AFCF-C6EB07647825');
  const [bMajor, setBMajor] = useState('100');
  const [bMinor, setBMinor] = useState('1');

  // New POI Form State
  const [poiTitle, setPoiTitle] = useState('');
  const [poiCategory, setPoiCategory] = useState('Restroom');

  const fetchData = async () => {
    try {
      setLoading(true);
      const vRes = await fetch('/api/venues');
      const vData = await vRes.json();
      setVenues(Array.isArray(vData) ? vData : []);

      const activeVenue = venueId || (vData.length > 0 ? vData[0].venue_id : 'ven_test_01');
      if (activeVenue) {
        try {
          const bRes = await fetch(`/api/beacons/venue/${activeVenue}`);
          const bData = await bRes.json();
          setBeacons(Array.isArray(bData) ? bData : []);
        } catch { setBeacons([]); }

        try {
          const pRes = await fetch(`/api/pois/venue/${activeVenue}`);
          const pData = await pRes.json();
          setPois(Array.isArray(pData) ? pData : []);
        } catch { setPois([]); }

        try {
          const fRes = await fetch(`/api/analytics/fleet/${activeVenue}`);
          const fData = await fRes.json();
          setFleetStats(fData);
        } catch { setFleetStats(null); }

        try {
          const tRes = await fetch(`/api/triage/venue/${activeVenue}`);
          const tData = await tRes.json();
          setTriageReports(Array.isArray(tData) ? tData : []);
        } catch { setTriageReports([]); }
      }
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [venueId]);

  const handleCanvasClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (drawTool === 'beacon' || drawTool === 'poi') {
      const newElem = {
        id: `el_${Date.now()}`,
        type: drawTool,
        x,
        y,
        label: drawTool === 'beacon' ? `Beacon (${bMajor}:${bMinor})` : 'POI Pin'
      };
      setElements([...elements, newElem]);
    } else {
      const pts = [...currentPoints, { x, y }];
      if (pts.length === 4) {
        const newElem = {
          id: `el_${Date.now()}`,
          type: drawTool,
          points: pts,
          color: drawTool === 'room' ? 'rgba(99, 102, 241, 0.15)' : 'rgba(239, 68, 68, 0.15)',
          border: drawTool === 'room' ? '#6366f1' : '#ef4444'
        };
        setElements([...elements, newElem]);
        setCurrentPoints([]);
      } else {
        setCurrentPoints(pts);
      }
    }
  };

  const handleCreateVenue = async (e) => {
    e.preventDefault();
    if (!newVenueId || !newVenueName) return;
    try {
      const res = await fetch('/api/venues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          venue_id: newVenueId,
          org_id: 'org_pixelonics',
          name: newVenueName,
          address: 'Digital Campus',
          timezone: 'UTC'
        })
      });
      if (res.ok) {
        setNewVenueId('');
        setNewVenueName('');
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  const handleRegisterBeacon = async (e) => {
    e.preventDefault();
    if (!venueId) return;
    try {
      const res = await fetch('/api/beacons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          beacon_id: `bcn_${Math.random().toString(36).substring(2, 7)}`,
          venue_id: venueId,
          level_id: `${venueId}_lvl_1`,
          protocol: 'iBeacon',
          uuid: bUuid,
          major: parseInt(bMajor),
          minor: parseInt(bMinor),
          lat: 37.7749,
          lng: -122.4194,
          battery_pct: 98,
          status: 'installed'
        })
      });
      if (res.ok) {
        fetchData();
        alert('Beacon registered successfully!');
      } else {
        alert('Duplicate or invalid beacon configuration.');
      }
    } catch (err) { console.error(err); }
  };

  const handleCreatePOI = async (e) => {
    e.preventDefault();
    if (!venueId || !poiTitle) return;
    try {
      const res = await fetch('/api/pois/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          poi_id: `poi_${Math.random().toString(36).substring(2, 7)}`,
          venue_id: venueId,
          level_id: `${venueId}_lvl_1`,
          title: poiTitle,
          category: poiCategory,
          point_geojson: { type: "Point", coordinates: [-122.4194, 37.7749] }
        })
      });
      if (res.ok) {
        setPoiTitle('');
        fetchData();
        alert('POI created successfully!');
      }
    } catch (err) { console.error(err); }
  };

  const handleRunCalibration = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/calibration/fit-path-loss', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify([
          { distance_meters: parseFloat(calibDistance), measured_rssi: parseFloat(calibRssi), rssi_1m: -59.0 }
        ])
      });
      const data = await res.json();
      setCalibResult(data);
    } catch (err) { console.error(err); }
  };

  const handlePublish = async () => {
    if (!venueId) return;
    try {
      const res = await fetch(`/api/publishing/publish/${venueId}`, { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        setPublishResult(data);
        fetchData();
      }
    } catch (err) { console.error(err); }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col">
      {/* Top Navigation */}
      <header className="bg-slate-800 border-b border-slate-700 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="bg-indigo-600 p-2 rounded-lg">
            <Radio className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Pixomaps Admin Console</h1>
            <p className="text-xs text-slate-400">Indoor Layout Studio, BLE Fleet & Spatial Operations</p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <span className="text-sm text-slate-400">Active Venue:</span>
          <select 
            value={venueId} 
            onChange={(e) => setVenueId(e.target.value)}
            className="bg-slate-700 border border-slate-600 rounded-md px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {Array.isArray(venues) && venues.map(v => (
              <option key={v.venue_id} value={v.venue_id}>{v.name} ({v.status})</option>
            ))}
          </select>
          <button 
            onClick={fetchData} 
            className="p-2 bg-slate-700 hover:bg-slate-600 rounded-md transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-slate-800/50 border-r border-slate-700 p-4 space-y-1">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700/50'}`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Fleet & Analytics</span>
          </button>
          <button
            onClick={() => setActiveTab('studio')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'studio' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700/50'}`}
          >
            <Layers className="w-4 h-4" />
            <span>Layout Studio & Canvas</span>
          </button>
          <button
            onClick={() => setActiveTab('beacons')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'beacons' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700/50'}`}
          >
            <Radio className="w-4 h-4" />
            <span>BLE Beacon Registry</span>
          </button>
          <button
            onClick={() => setActiveTab('pois')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'pois' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700/50'}`}
          >
            <MapPin className="w-4 h-4" />
            <span>POIs & Amenities</span>
          </button>
          <button
            onClick={() => setActiveTab('calibration')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'calibration' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700/50'}`}
          >
            <Sliders className="w-4 h-4" />
            <span>Walk-Test & Calibration</span>
          </button>
          <button
            onClick={() => setActiveTab('triage')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'triage' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700/50'}`}
          >
            <LifeBuoy className="w-4 h-4" />
            <span>Location Triage Inbox</span>
          </button>
          <button
            onClick={() => setActiveTab('publishing')}
            className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition ${activeTab === 'publishing' ? 'bg-indigo-600 text-white' : 'text-slate-300 hover:bg-slate-700/50'}`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Publishing & CDN</span>
          </button>
        </aside>

        {/* Content Area */}
        <main className="flex-1 p-8 overflow-y-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Fleet Operations & Telemetry</h2>
                <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-semibold">
                  System Operational (99.9% SLA)
                </span>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
                  <p className="text-sm font-medium text-slate-400">Total Beacons</p>
                  <h3 className="text-3xl font-bold mt-4">{fleetStats ? fleetStats.total_beacons : 0}</h3>
                </div>
                <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
                  <p className="text-sm font-medium text-slate-400">Online & Verified</p>
                  <h3 className="text-3xl font-bold mt-4 text-emerald-400">{fleetStats ? fleetStats.online_beacons : 0}</h3>
                </div>
                <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
                  <p className="text-sm font-medium text-slate-400">Low Battery Alert</p>
                  <h3 className="text-3xl font-bold mt-4 text-amber-400">{fleetStats ? fleetStats.low_battery_count : 0}</h3>
                </div>
                <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
                  <p className="text-sm font-medium text-slate-400">Fleet Uptime</p>
                  <h3 className="text-3xl font-bold mt-4">{fleetStats ? fleetStats.fleet_uptime_pct.toFixed(1) : 100}%</h3>
                </div>
              </div>

              {/* Onboard Venue */}
              <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
                <h3 className="text-lg font-semibold mb-4">Onboard New Venue</h3>
                <form onSubmit={handleCreateVenue} className="flex gap-4">
                  <input
                    type="text"
                    placeholder="Venue ID (e.g. ven_campus_01)"
                    value={newVenueId}
                    onChange={(e) => setNewVenueId(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm flex-1"
                  />
                  <input
                    type="text"
                    placeholder="Venue Name (e.g. Tech University)"
                    value={newVenueName}
                    onChange={(e) => setNewVenueName(e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm flex-1"
                  />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 px-6 py-2 rounded-lg text-sm font-semibold transition">
                    Create
                  </button>
                </form>
              </div>
            </div>
          )}

          {activeTab === 'studio' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Interactive Layout Studio & Drawing Canvas</h2>
                <div className="flex items-center space-x-2 bg-slate-800 p-1.5 rounded-lg border border-slate-700">
                  <button onClick={() => setDrawTool('room')} className={`px-3 py-1.5 rounded-md text-xs font-semibold ${drawTool === 'room' ? 'bg-indigo-600 text-white' : 'text-slate-300'}`}>Draw Room</button>
                  <button onClick={() => setDrawTool('wall')} className={`px-3 py-1.5 rounded-md text-xs font-semibold ${drawTool === 'wall' ? 'bg-red-600 text-white' : 'text-slate-300'}`}>Draw Wall</button>
                  <button onClick={() => setDrawTool('beacon')} className={`px-3 py-1.5 rounded-md text-xs font-semibold ${drawTool === 'beacon' ? 'bg-emerald-600 text-white' : 'text-slate-300'}`}>Place Beacon</button>
                  <button onClick={() => setDrawTool('poi')} className={`px-3 py-1.5 rounded-md text-xs font-semibold ${drawTool === 'poi' ? 'bg-amber-600 text-white' : 'text-slate-300'}`}>Place POI</button>
                  <button onClick={() => setElements([])} className="p-1.5 text-slate-400 hover:text-red-400 ml-2" title="Clear"><Trash2 className="w-4 h-4" /></button>
                </div>
              </div>

              <div onClick={handleCanvasClick} className="bg-slate-800 border border-slate-700 rounded-xl h-[550px] relative overflow-hidden cursor-crosshair">
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#6366f1_1px,transparent_1px)] [background-size:24px_24px]"></div>
                <svg className="w-full h-full absolute inset-0">
                  {Array.isArray(elements) && elements.map((el, i) => {
                    if (el.type === 'room' || el.type === 'wall') {
                      return <polygon key={i} points={el.points.map(p => `${p.x},${p.y}`).join(' ')} fill={el.color} stroke={el.border} strokeWidth="2" />;
                    } else {
                      return (
                        <g key={i} transform={`translate(${el.x}, ${el.y})`}>
                          <circle r="8" fill={el.type === 'beacon' ? '#10b981' : '#f59e0b'} />
                          <text x="12" y="4" fill="#fff" fontSize="10">{el.label}</text>
                        </g>
                      );
                    }
                  })}
                </svg>
              </div>
            </div>
          )}

          {activeTab === 'beacons' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">BLE Beacon Fleet Registry</h2>
              <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
                <h3 className="text-lg font-semibold mb-4">Register New Beacon</h3>
                <form onSubmit={handleRegisterBeacon} className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  <input type="text" placeholder="UUID" value={bUuid} onChange={(e) => setBUuid(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                  <input type="number" placeholder="Major" value={bMajor} onChange={(e) => setBMajor(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                  <input type="number" placeholder="Minor" value={bMinor} onChange={(e) => setBMinor(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                  <input type="text" disabled value="Lat/Lng Auto" className="bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-500" />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg text-sm font-semibold">Register</button>
                </form>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-700 bg-slate-800/80 text-xs text-slate-400 uppercase">
                      <th className="p-4">Beacon ID</th>
                      <th className="p-4">Major / Minor</th>
                      <th className="p-4">Battery</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700 text-sm">
                    {Array.isArray(beacons) && beacons.map(b => (
                      <tr key={b.beacon_id}>
                        <td className="p-4 font-mono text-xs">{b.beacon_id}</td>
                        <td className="p-4 font-mono">{b.major} / {b.minor}</td>
                        <td className="p-4 text-emerald-400 font-semibold">{b.battery_pct}%</td>
                        <td className="p-4"><span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 rounded-full text-xs">{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'pois' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">POIs & Search CMS</h2>
              <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl">
                <h3 className="text-lg font-semibold mb-4">Add Searchable POI</h3>
                <form onSubmit={handleCreatePOI} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <input type="text" placeholder="POI Title (e.g. Emergency Room)" value={poiTitle} onChange={(e) => setPoiTitle(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm flex-1" />
                  <select value={poiCategory} onChange={(e) => setPoiCategory(e.target.value)} className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm">
                    <option value="Restroom">Restroom</option>
                    <option value="Emergency">Emergency</option>
                    <option value="Cafeteria">Cafeteria</option>
                    <option value="Exit">Exit</option>
                  </select>
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 px-4 py-2 rounded-lg text-sm font-semibold">Save POI</button>
                </form>
              </div>

              <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-700 bg-slate-800/80 text-xs text-slate-400 uppercase">
                      <th className="p-4">Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Coordinates</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700 text-sm">
                    {Array.isArray(pois) && pois.length > 0 ? (
                      pois.map(p => (
                        <tr key={p.poi_id}>
                          <td className="p-4 font-semibold">{p.title}</td>
                          <td className="p-4">{p.category}</td>
                          <td className="p-4 font-mono text-xs">{-122.4194}, {37.7749}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="3" className="p-6 text-center text-slate-400">No POIs created yet. Add one above.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'calibration' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Walk-Test & Path-Loss Exponent Fitting</h2>
              <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl space-y-4">
                <p className="text-sm text-slate-400">Record ground-truth walk tests to compute per-zone path loss exponent (n) for accurate indoor distance estimation.</p>
                <form onSubmit={handleRunCalibration} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Measured Distance (meters)</label>
                    <input type="text" value={calibDistance} onChange={(e) => setCalibDistance(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Measured RSSI (dBm)</label>
                    <input type="text" value={calibRssi} onChange={(e) => setCalibRssi(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm" />
                  </div>
                  <div className="flex items-end">
                    <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 py-2 rounded-lg text-sm font-semibold">Compute Exponent (n)</button>
                  </div>
                </form>
                {calibResult && (
                  <div className="p-4 bg-slate-900 rounded-lg border border-indigo-500/30 font-mono text-sm space-y-1">
                    <p className="text-emerald-400">Fitted Path-Loss Exponent (n): {calibResult.fitted_path_loss_exponent}</p>
                    <p className="text-slate-400 text-xs">{calibResult.recommended_action}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'triage' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">'Report Wrong Location' Triage Inbox</h2>
              <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-700 bg-slate-800/80 text-xs text-slate-400 uppercase">
                      <th className="p-4">Report ID</th>
                      <th className="p-4">Reported Pin</th>
                      <th className="p-4">BLE Snapshot</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700 text-sm">
                    {Array.isArray(triageReports) && triageReports.length > 0 ? (
                      triageReports.map(r => (
                        <tr key={r.report_id}>
                          <td className="p-4 font-mono text-xs">{r.report_id}</td>
                          <td className="p-4 font-mono text-xs">{r.user_reported_lat}, {r.user_reported_lng}</td>
                          <td className="p-4 font-mono text-xs">{JSON.stringify(r.ble_snapshot_json)}</td>
                          <td className="p-4"><span className="px-2.5 py-1 bg-amber-500/10 text-amber-400 rounded-full text-xs">{r.status}</span></td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="p-6 text-center text-slate-400">No location triage reports.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'publishing' && (
            <div className="space-y-6">
              <h2 className="text-2xl font-bold">Staging & Venue Package Publishing</h2>
              <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl space-y-4">
                <button onClick={handlePublish} className="bg-emerald-600 hover:bg-emerald-500 px-6 py-3 rounded-lg text-sm font-bold flex items-center space-x-2">
                  <ShieldCheck className="w-5 h-5" />
                  <span>Compile & Publish Venue Package (Live)</span>
                </button>
              </div>
              {publishResult && (
                <div className="bg-slate-800 border border-emerald-500/30 p-6 rounded-xl space-y-3">
                  <h3 className="font-semibold text-emerald-400">Publish Successful! (Version {publishResult.version})</h3>
                  <div className="bg-slate-900 p-4 rounded-lg font-mono text-xs space-y-1 text-slate-300">
                    <p>Signature: {publishResult.signature}</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

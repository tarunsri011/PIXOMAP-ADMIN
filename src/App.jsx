import React, { useState, useEffect } from 'react';
import { 
  MapPin, Navigation, Bluetooth, QrCode, Shield, Search, 
  Layers, Compass, AlertTriangle, CheckCircle, RefreshCw, Building 
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [venues, setVenues] = useState([]);
  const [selectedVenue, setSelectedVenue] = useState('Pixelonics HQ (Ven_01)');
  const [floor, setFloor] = useState(2);
  const [scanning, setScanning] = useState(false);
  const [beacons, setBeacons] = useState([
    { id: 'bcn_101', major: 101, minor: 1, rssi: -65, battery: 92 },
    { id: 'bcn_102', major: 101, minor: 2, rssi: -71, battery: 85 },
    { id: 'bcn_103', major: 101, minor: 3, rssi: -82, battery: 40 },
  ]);

  useEffect(() => {
    // Fetch venues from backend or fallback to mock data
    const apiBase = window.location.hostname === 'localhost' ? 'http://localhost:8000' : '';
    fetch(`${apiBase}/api/venues/`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setVenues(data);
      })
      .catch(err => console.log('Backend offline or CORS stubs used'));
  }, []);

  return (
    <div className="flex flex-col items-center justify-center p-4">
      {/* Laptop Header Controls */}
      <div className="mb-6 text-center max-w-xl">
        <h1 className="text-2xl font-bold text-emerald-400 mb-1">Pixomaps Mobile App — Live Preview</h1>
        <p className="text-sm text-slate-400">
          Interactive laptop simulator for iOS & Android client: BLE positioning, MapLibre vector maps, offline routing, and Field Installer Mode.
        </p>
      </div>

      {/* Phone Simulator Frame */}
      <div className="w-[380px] h-[780px] bg-black rounded-[48px] p-3 border-4 border-slate-700 shadow-2xl relative flex flex-col overflow-hidden">
        
        {/* Phone Notch / Dynamic Island */}
        <div className="absolute top-3 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-black rounded-full z-50 flex items-center justify-center">
          <div className="w-3 h-3 bg-slate-900 rounded-full mr-2"></div>
          <div className="w-12 h-1 bg-slate-800 rounded-full"></div>
        </div>

        {/* Status Bar */}
        <div className="pt-3 px-6 flex justify-between items-center text-xs text-slate-400 pb-2 z-40 bg-slate-900">
          <span>9:41</span>
          <div className="flex items-center space-x-1">
            <Bluetooth size={12} className="text-blue-400" />
            <span className="text-[10px]">5G BLE</span>
          </div>
        </div>

        {/* Mobile App Screen Content */}
        <div className="flex-1 bg-slate-900 rounded-[36px] flex flex-col overflow-hidden relative border border-slate-800">
          
          {/* Top Venue Header */}
          <div className="bg-slate-800 p-3 border-b border-slate-700 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Building size={16} className="text-emerald-400" />
              <span className="text-xs font-semibold text-slate-200">{selectedVenue}</span>
            </div>
            <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-medium">
              Floor {floor} (Active)
            </span>
          </div>

          {/* Main Screens */}
          <div className="flex-1 overflow-y-auto p-4">
            
            {/* HOME / WAYFINDING SCREEN */}
            {activeTab === 'home' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-4 rounded-2xl shadow-lg">
                  <h2 className="text-lg font-bold text-white mb-1">Indoor Blue-Dot Active</h2>
                  <p className="text-xs text-emerald-100 mb-3">Median Accuracy: 2.1m (EKF Sensor Fusion)</p>
                  <div className="flex items-center space-x-2 bg-black/20 p-2 rounded-xl text-xs text-white">
                    <Navigation size={14} className="text-emerald-300 animate-pulse" />
                    <span>Next Turn: In 12m, Turn Right at Atrium</span>
                  </div>
                </div>

                {/* Search Bar */}
                <div className="relative">
                  <Search size={16} className="absolute left-3 top-3 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search rooms, 'WC', 'MRI', 'Gate B4'..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-slate-800 text-xs text-white pl-9 pr-4 py-2.5 rounded-xl border border-slate-700 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Quick Categories */}
                <div>
                  <h3 className="text-xs font-semibold text-slate-400 mb-2">Quick Navigation</h3>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { label: 'Restrooms', icon: '🚻' },
                      { label: 'Elevators', icon: '🛗' },
                      { label: 'Exits', icon: '🚪' },
                      { label: 'Clinics', icon: '🏥' },
                    ].map((cat, idx) => (
                      <button key={idx} className="bg-slate-800 hover:bg-slate-700 p-2.5 rounded-xl flex flex-col items-center justify-center text-center transition">
                        <span className="text-lg mb-1">{cat.icon}</span>
                        <span className="text-[10px] text-slate-300">{cat.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Map Preview Box */}
                <div className="bg-slate-800 rounded-2xl p-3 border border-slate-700 relative overflow-hidden h-44 flex flex-col items-center justify-center">
                  <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#34d399_1px,transparent_1px)] [background-size:16px_16px]"></div>
                  <div className="w-12 h-12 rounded-full bg-emerald-500/30 border-2 border-emerald-400 flex items-center justify-center animate-bounce mb-2">
                    <div className="w-4 h-4 rounded-full bg-emerald-400 shadow-lg shadow-emerald-500"></div>
                  </div>
                  <span className="text-xs font-medium text-slate-200">MapLibre GL Vector View</span>
                  <span className="text-[10px] text-slate-400">Offline Package v1 (Ed25519 Verified)</span>
                  
                  {/* Floor Switcher Control */}
                  <div className="absolute right-3 top-3 flex flex-col space-y-1 bg-slate-900/80 p-1 rounded-xl border border-slate-700">
                    {[3, 2, 1, 0].map(f => (
                      <button 
                        key={f} 
                        onClick={() => setFloor(f)} 
                        className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center ${floor === f ? 'bg-emerald-500 text-black' : 'text-slate-300 hover:bg-slate-800'}`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* BLE SCANNER SCREEN */}
            {activeTab === 'ble' && (
              <div className="space-y-3">
                <div className="flex justify-between items-center mb-1">
                  <h2 className="text-sm font-bold text-white">BLE Diagnostics & Beacons</h2>
                  <button 
                    onClick={() => setScanning(!scanning)}
                    className={`text-[10px] px-3 py-1 rounded-lg font-medium ${scanning ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400'}`}
                  >
                    {scanning ? 'Scanning...' : 'Start Scan'}
                  </button>
                </div>
                <p className="text-[11px] text-slate-400">Listening to iBeacon, Eddystone (UID/TLM) & AltBeacon frames.</p>
                
                <div className="space-y-2">
                  {beacons.map((b, idx) => (
                    <div key={idx} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
                      <div>
                        <div className="text-xs font-bold text-slate-200">{b.id} (Maj: {b.major}, Min: {b.minor})</div>
                        <div className="text-[10px] text-slate-400">Battery: {b.battery}% | Filtered RSSI</div>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400">{b.rssi} dBm</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* FIELD INSTALLER / QR COMMISSIONING SCREEN */}
            {activeTab === 'installer' && (
              <div className="space-y-3">
                <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-xl">
                  <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold mb-1">
                    <Shield size={14} />
                    <span>Role-Gated Field Installer Mode</span>
                  </div>
                  <p className="text-[10px] text-amber-200/80">Authenticated RBAC Technician Session Active.</p>
                </div>

                <div className="bg-slate-800 rounded-2xl p-4 border border-slate-700 flex flex-col items-center justify-center h-48">
                  <QrCode size={48} className="text-emerald-400 mb-2 animate-pulse" />
                  <span className="text-xs font-semibold text-slate-200 mb-1">Scan Beacon Hardware QR</span>
                  <span className="text-[10px] text-slate-400 text-center mb-3">Bind physical hardware to Admin console map pin</span>
                  <button className="bg-emerald-500 hover:bg-emerald-600 text-black text-xs font-bold px-4 py-2 rounded-xl transition">
                    Open Camera Scanner
                  </button>
                </div>

                <div className="bg-slate-800 p-3 rounded-xl border border-slate-700 text-xs flex justify-between items-center">
                  <span className="text-slate-300">Offline SQLite Queue</span>
                  <span className="text-emerald-400 font-bold">0 Pending Sync</span>
                </div>
              </div>
            )}

            {/* PRIVACY CENTRE */}
            {activeTab === 'privacy' && (
              <div className="space-y-3">
                <h2 className="text-sm font-bold text-white mb-1">Privacy Centre</h2>
                <p className="text-[11px] text-slate-400">Pixomaps computes 100% of blue-dot coordinates locally on your device.</p>
                
                <div className="space-y-2">
                  {[
                    { title: 'Anonymized Telemetry', desc: 'Help improve beacon health', defaultOn: false },
                    { title: 'Proximity Content Alerts', desc: 'Museum/exhibit geofence cards', defaultOn: false },
                    { title: 'Live Location Sharing', desc: 'Time-limited friend sharing', defaultOn: false },
                  ].map((item, idx) => (
                    <div key={idx} className="bg-slate-800 p-3 rounded-xl border border-slate-700 flex justify-between items-center">
                      <div>
                        <div className="text-xs font-bold text-slate-200">{item.title}</div>
                        <div className="text-[10px] text-slate-400">{item.desc}</div>
                      </div>
                      <input type="checkbox" defaultChecked={item.defaultOn} className="accent-emerald-500 w-4 h-4 rounded" />
                    </div>
                  ))}
                </div>

                <button className="w-full bg-red-500/20 text-red-400 hover:bg-red-500/30 text-xs font-bold py-2.5 rounded-xl border border-red-500/30 transition">
                  Export or Delete Local Data
                </button>
              </div>
            )}

          </div>

          {/* Bottom Navigation Bar */}
          <div className="bg-slate-800 border-t border-slate-700 px-4 py-2.5 flex justify-between items-center">
            {[
              { id: 'home', label: 'Map & Route', icon: Navigation },
              { id: 'ble', label: 'BLE Beacons', icon: Bluetooth },
              { id: 'installer', label: 'Installer', icon: QrCode },
              { id: 'privacy', label: 'Privacy', icon: Shield },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button 
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center space-y-1 transition ${isActive ? 'text-emerald-400' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Icon size={18} />
                  <span className="text-[10px] font-medium">{tab.label}</span>
                </button>
              );
            })}
          </div>

        </div>

      </div>

      <div className="mt-4 text-xs text-slate-400 text-center">
        Backend Status: <span className="text-emerald-400 font-semibold">Connected (FastAPI v1.0)</span>
      </div>
    </div>
  );
}

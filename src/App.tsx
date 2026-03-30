import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from "react-router-dom";
import { useStore, Camera } from "./store";
import MapView from "./components/MapView";
import AdminDashboard from "./components/AdminDashboard";
import Login from "./components/Login";
import { Map as MapIcon, Shield, LogOut, Search, Filter, List, X, Video } from "lucide-react";
import { useState, useEffect } from "react";

function Navigation() {
  const { token, setToken } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    setToken(null);
    navigate("/");
  };

  return (
    <nav className="bg-slate-900 text-white shadow-lg z-50 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-3 group">
              <div className="bg-blue-600 p-2 rounded-lg group-hover:bg-blue-500 transition-colors">
                <MapIcon className="w-6 h-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight">ERSV MAP</span>
            </Link>
          </div>
          <div className="flex items-center space-x-4">
            {location.pathname !== "/" && (
              <Link
                to="/"
                className="text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                View Map
              </Link>
            )}
            {token ? (
              <>
                <Link
                  to="/admin"
                  className="flex items-center space-x-2 text-slate-300 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  <Shield className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center space-x-2 text-red-400 hover:text-red-300 hover:bg-slate-800 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors shadow-sm"
              >
                <Shield className="w-4 h-4" />
                <span>Admin Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

function MainApp() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterArea, setFilterArea] = useState("all");
  const [showList, setShowList] = useState(false);
  const [selectedCamera, setSelectedCamera] = useState<Camera | null>(null);
  
  const { cameras, fetchCameras } = useStore();

  useEffect(() => {
    fetchCameras();
  }, [fetchCameras]);

  const areas = Array.from(new Set(cameras.map(c => c.area))).sort();

  const filteredCameras = cameras.filter((cam) => {
    if (filterStatus !== "all" && cam.status !== filterStatus) return false;
    if (filterArea !== "all" && cam.area !== filterArea) return false;
    if (searchQuery && !cam.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="h-[calc(100vh-64px)] flex relative overflow-hidden bg-slate-50">
      {/* Sidebar Controls */}
      <div className={`absolute md:relative z-40 w-80 h-full bg-white shadow-xl flex flex-col transition-transform duration-300 ease-in-out ${showList ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="p-4 border-b border-gray-100 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search locations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all text-sm"
            />
          </div>
          
          <div className="flex space-x-2">
            <div className="flex-1 relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
              >
                <option value="all">All Status</option>
                <option value="working">Working</option>
                <option value="offline">Offline</option>
              </select>
            </div>
            <div className="flex-1 relative">
              <MapIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <select
                value={filterArea}
                onChange={(e) => setFilterArea(e.target.value)}
                className="w-full pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none appearance-none"
              >
                <option value="all">All Areas</option>
                {areas.map(area => (
                  <option key={area} value={area}>{area}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2">
          <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
            Cameras ({filteredCameras.length})
          </div>
          <div className="space-y-1">
            {filteredCameras.map(camera => (
              <button
                key={camera.id}
                onClick={() => {
                  setSelectedCamera(camera);
                  if (window.innerWidth < 768) setShowList(false);
                }}
                className={`w-full text-left p-3 rounded-xl transition-all ${
                  selectedCamera?.id === camera.id 
                    ? 'bg-blue-50 border border-blue-100 shadow-sm' 
                    : 'hover:bg-gray-50 border border-transparent'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="font-medium text-gray-900 text-sm truncate pr-2">{camera.name}</div>
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    camera.status === 'working' ? 'bg-green-500' : 'bg-red-500'
                  }`} />
                </div>
                <div className="text-xs text-gray-500 mt-1 flex items-center">
                  <span className="truncate">{camera.area}</span>
                  {camera.stream_url && (
                    <Video className="w-3 h-3 ml-2 text-blue-500 flex-shrink-0" />
                  )}
                </div>
              </button>
            ))}
            {filteredCameras.length === 0 && (
              <div className="p-4 text-center text-sm text-gray-500">
                No cameras match your filters.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Toggle Button */}
      <button
        onClick={() => setShowList(!showList)}
        className="md:hidden absolute bottom-6 right-6 z-50 bg-blue-600 text-white p-4 rounded-full shadow-xl hover:bg-blue-700 transition-colors"
      >
        {showList ? <X className="w-6 h-6" /> : <List className="w-6 h-6" />}
      </button>

      {/* Map Area */}
      <div className="flex-1 h-full relative z-0">
        <MapView 
          filterStatus={filterStatus} 
          filterArea={filterArea} 
          searchQuery={searchQuery}
          selectedCamera={selectedCamera}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col font-sans">
        <Navigation />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<MainApp />} />
            <Route path="/login" element={<Login />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

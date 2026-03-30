import { useState, useEffect } from "react";
import { useStore, Camera } from "../store";
import { Plus, Edit, Trash2, Power, PowerOff, MapPin, Video, Search } from "lucide-react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";

const pickerIcon = new L.Icon({
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function LocationPicker({ position, setPosition }: { position: [number, number], setPosition: (pos: [number, number]) => void }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });
  return <Marker position={position} icon={pickerIcon} />;
}

export default function AdminDashboard() {
  const { cameras, fetchCameras, addCamera, updateCamera, deleteCamera, token } = useStore();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Camera>>({
    name: "",
    area: "",
    latitude: 36.7525,
    longitude: 3.04197,
    stream_url: "",
    status: "working",
    offline_reason: "",
  });

  useEffect(() => {
    fetchCameras();
  }, [fetchCameras]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingId) {
        await updateCamera(editingId, formData);
      } else {
        await addCamera(formData as any);
      }
      setIsAdding(false);
      setEditingId(null);
      setFormData({
        name: "",
        area: "",
        latitude: 36.7525,
        longitude: 3.04197,
        stream_url: "",
        status: "working",
        offline_reason: "",
      });
    } catch (err) {
      console.error(err);
      alert("Error saving camera");
    }
  };

  const handleEdit = (camera: Camera) => {
    setFormData(camera);
    setEditingId(camera.id);
    setIsAdding(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this camera?")) {
      await deleteCamera(id);
    }
  };

  const toggleStatus = async (camera: Camera) => {
    const newStatus = camera.status === "working" ? "offline" : "working";
    let reason = camera.offline_reason;
    
    if (newStatus === "offline") {
      reason = prompt("Please provide a reason for the camera being offline:") || "Unknown issue";
    } else {
      reason = null;
    }

    await updateCamera(camera.id, { status: newStatus, offline_reason: reason });
  };

  const workingCount = cameras.filter(c => c.status === "working").length;
  const offlineCount = cameras.filter(c => c.status === "offline").length;

  if (!token) {
    return <div className="p-8 text-center text-red-500">Unauthorized. Please login.</div>;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
        <button
          onClick={() => {
            setIsAdding(!isAdding);
            setEditingId(null);
            setFormData({
              name: "",
              area: "",
              latitude: 36.7525,
              longitude: 3.04197,
              stream_url: "",
              status: "working",
              offline_reason: "",
            });
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>Add Camera</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Cameras</h3>
          <p className="text-3xl font-bold text-gray-900 mt-2">{cameras.length}</p>
        </div>
        <div className="bg-green-50 p-6 rounded-xl shadow-sm border border-green-100">
          <h3 className="text-green-600 text-sm font-medium uppercase tracking-wider">Working</h3>
          <p className="text-3xl font-bold text-green-700 mt-2">{workingCount}</p>
        </div>
        <div className="bg-red-50 p-6 rounded-xl shadow-sm border border-red-100">
          <h3 className="text-red-600 text-sm font-medium uppercase tracking-wider">Offline</h3>
          <p className="text-3xl font-bold text-red-700 mt-2">{offlineCount}</p>
        </div>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-200 mb-8">
          <h2 className="text-xl font-bold mb-4">{editingId ? "Edit Camera" : "Add New Camera"}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., Place Audin Intersection"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Area</label>
                <input
                  type="text"
                  required
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="e.g., Alger Centre"
                />
              </div>
              
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Location Picker</label>
                <p className="text-xs text-gray-500 mb-2">Click on the map to set the camera location</p>
                <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-300">
                  <MapContainer center={[formData.latitude || 36.7525, formData.longitude || 3.04197]} zoom={13} className="h-full w-full">
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                      url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    />
                    <LocationPicker 
                      position={[formData.latitude || 36.7525, formData.longitude || 3.04197]} 
                      setPosition={(pos) => setFormData({ ...formData, latitude: pos[0], longitude: pos[1] })} 
                    />
                  </MapContainer>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={formData.latitude}
                  onChange={(e) => setFormData({ ...formData, latitude: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-gray-50"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                <input
                  type="number"
                  step="any"
                  required
                  value={formData.longitude}
                  onChange={(e) => setFormData({ ...formData, longitude: parseFloat(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-gray-50"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Stream URL</label>
                <input
                  type="url"
                  value={formData.stream_url || ""}
                  onChange={(e) => setFormData({ ...formData, stream_url: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                  placeholder="https://..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                >
                  <option value="working">Working</option>
                  <option value="offline">Offline</option>
                </select>
              </div>
              {formData.status === "offline" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Offline Reason</label>
                  <input
                    type="text"
                    required
                    value={formData.offline_reason || ""}
                    onChange={(e) => setFormData({ ...formData, offline_reason: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                    placeholder="e.g., Network issue"
                  />
                </div>
              )}
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium"
              >
                {editingId ? "Update Camera" : "Save Camera"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Location</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Area</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Status</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600">Coordinates</th>
                <th className="px-6 py-4 text-sm font-semibold text-gray-600 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {cameras.map((camera) => (
                <tr key={camera.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-gray-900">{camera.name}</div>
                    {camera.stream_url && (
                      <a href={camera.stream_url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-600 hover:underline flex items-center mt-1">
                        <Video className="w-3 h-3 mr-1" /> View Stream
                      </a>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-600">{camera.area}</td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => toggleStatus(camera)}
                      className={`inline-flex items-center px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                        camera.status === "working" 
                          ? "bg-green-100 text-green-800 hover:bg-green-200" 
                          : "bg-red-100 text-red-800 hover:bg-red-200"
                      }`}
                      title="Click to toggle status"
                    >
                      {camera.status === "working" ? (
                        <><Power className="w-3 h-3 mr-1" /> Working</>
                      ) : (
                        <><PowerOff className="w-3 h-3 mr-1" /> Offline</>
                      )}
                    </button>
                    {camera.status === "offline" && camera.offline_reason && (
                      <div className="text-xs text-red-500 mt-1 max-w-[200px] truncate" title={camera.offline_reason}>
                        {camera.offline_reason}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500 font-mono">
                    <div className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1 text-gray-400" />
                      {camera.latitude.toFixed(4)}, {camera.longitude.toFixed(4)}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleEdit(camera)}
                      className="p-2 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Edit"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(camera.id)}
                      className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
              {cameras.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                    No cameras found. Add one to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

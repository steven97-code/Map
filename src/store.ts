import { create } from "zustand";

export interface Camera {
  id: string;
  name: string;
  area: string;
  latitude: number;
  longitude: number;
  stream_url: string | null;
  status: "working" | "offline";
  offline_reason: string | null;
  created_at: string;
  updated_at: string;
}

interface AppState {
  cameras: Camera[];
  isLoading: boolean;
  error: string | null;
  token: string | null;
  setToken: (token: string | null) => void;
  fetchCameras: () => Promise<void>;
  addCamera: (camera: Omit<Camera, "id" | "created_at" | "updated_at">) => Promise<void>;
  updateCamera: (id: string, camera: Partial<Camera>) => Promise<void>;
  deleteCamera: (id: string) => Promise<void>;
}

export const useStore = create<AppState>((set, get) => ({
  cameras: [],
  isLoading: false,
  error: null,
  token: localStorage.getItem("ersv_token"),
  
  setToken: (token) => {
    if (token) {
      localStorage.setItem("ersv_token", token);
    } else {
      localStorage.removeItem("ersv_token");
    }
    set({ token });
  },

  fetchCameras: async () => {
    set({ isLoading: true, error: null });
    try {
      const res = await fetch("/api/cameras");
      if (!res.ok) throw new Error("Failed to fetch cameras");
      const data = await res.json();
      set({ cameras: data, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },

  addCamera: async (camera) => {
    const { token } = get();
    if (!token) throw new Error("Unauthorized");
    
    const res = await fetch("/api/cameras", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(camera),
    });
    
    if (!res.ok) throw new Error("Failed to add camera");
    const newCamera = await res.json();
    set((state) => ({ cameras: [...state.cameras, newCamera] }));
  },

  updateCamera: async (id, camera) => {
    const { token } = get();
    if (!token) throw new Error("Unauthorized");
    
    const res = await fetch(`/api/cameras/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(camera),
    });
    
    if (!res.ok) throw new Error("Failed to update camera");
    const updatedCamera = await res.json();
    set((state) => ({
      cameras: state.cameras.map((c) => (c.id === id ? updatedCamera : c)),
    }));
  },

  deleteCamera: async (id) => {
    const { token } = get();
    if (!token) throw new Error("Unauthorized");
    
    const res = await fetch(`/api/cameras/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    
    if (!res.ok) throw new Error("Failed to delete camera");
    set((state) => ({
      cameras: state.cameras.filter((c) => c.id !== id),
    }));
  },
}));

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import axios from 'axios';

interface User {
  id: number;
  nama: string;
  email: string;
  role: 'SUPERADMIN' | 'GURU' | 'SISWA';
  nim?: string;
  jurusan?: string;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean; // Tambahkan ini agar App.tsx Bapak tidak error
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Perbaikan Error image_c111fb.png: Gunakan useEffect dengan benar
  useEffect(() => {
  const initAuth = () => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken && savedUser) {
      // Sekarang aman karena dijalankan SETELAH render pertama selesai
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  };

  initAuth();
}, []); // Bracket [] kosong ini WAJIB ada agar hanya jalan sekali saat web dibuka
  // isAuthenticated akan otomatis true jika ada token
  const isAuthenticated = useMemo(() => !!token, [token]);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      const { token: newToken, user: userData } = response.data;

      setToken(newToken);
      setUser(userData);

      localStorage.setItem('token', newToken);
      localStorage.setItem('user', JSON.stringify(userData));

      return true;
    } catch (error) {
      console.error("Login Error:", error);
      return false;
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
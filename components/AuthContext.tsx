// components/AuthContext.tsx
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { User, onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';

// 1. Define the Context structure
interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 2. Define the Provider Component
interface AuthProviderProps {
  children: ReactNode;
}

// Only these areas need to know who is logged in. Every other page is public and must render
// immediately (and be visible to search engines / link previews) without waiting for Firebase.
const needsLogin = (pathname: string) => pathname.startsWith('/admin') || pathname.startsWith('/laporan');

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const requiresLogin = needsLogin(usePathname() ?? '');

  // Listen for Firebase Auth State Changes (only where login matters)
  useEffect(() => {
    if (!requiresLogin) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [requiresLogin]);

  // Logout function
  const logout = async () => {
    await signOut(auth);
  };

  const contextValue = {
    user,
    loading,
    logout,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {requiresLogin && loading ? (
        <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-white">
          <img
            src="/gki_plain.png"
            alt="GKI Alam Sutera"
            className="h-12 w-auto animate-pulse"
          />
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

// 3. Custom hook to easily use the context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
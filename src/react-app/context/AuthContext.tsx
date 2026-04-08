import { createContext, useContext, useState, ReactNode } from "react";

type UserRole = "admin" | "sector";

interface User {
  id: string;
  name: string;
  role: UserRole;
  sector?: string;
}

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

const SINGLE_USER = {
  username: "admin",
  password: "admin123",
  user: { id: "1", name: "Command Admin", role: "admin" as const },
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = async (username: string, password: string): Promise<boolean> => {
    if (
      username === SINGLE_USER.username &&
      password === SINGLE_USER.password
    ) {
      setUser(SINGLE_USER.user);
      return true;
    }

    return false;
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, isAuthenticated: !!user }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

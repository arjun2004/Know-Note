export interface User {
  _id: string;
  email: string;
  createdAt: Date;
}

export interface Note {
  _id: string;
  title: string;
  content: string;
  category?: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}
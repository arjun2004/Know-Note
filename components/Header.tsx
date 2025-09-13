"use client";
import { useAuth } from '@/contexts/AuthContext';
import { LogOut, PlusCircle, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface HeaderProps {
  onNewNote: () => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

export default function Header({ onNewNote, searchTerm, onSearchChange }: HeaderProps) {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h1 className="text-2xl font-bold text-gray-800">Notes</h1>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              type="text"
              placeholder="Search notes..."
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-10 w-80"
            />
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <Button onClick={onNewNote} className="flex items-center space-x-2">
            <PlusCircle className="w-4 h-4" />
            <span>New Note</span>
          </Button>
          
          <div className="flex items-center space-x-2 text-gray-600">
            <span>Welcome, {user?.email}</span>
            <Button variant="ghost" size="sm" onClick={logout}>
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
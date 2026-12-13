import React from 'react';
import { LogOut, Menu, User } from 'lucide-react';

interface TopHeaderProps {
  onOpenMobileMenu: () => void;
  onSignOut: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onOpenMobileMenu,
  onSignOut,
}) => {
  return (
    <header className="fixed top-0 left-0 lg:left-64 right-0 h-16 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] z-40 flex items-center justify-between lg:justify-end px-6 lg:px-8 gap-4">
      <button
        type="button"
        onClick={onOpenMobileMenu}
        aria-label="Navigációs menü megnyitása"
        className="lg:hidden inline-flex items-center gap-2 p-2 rounded-lg text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
      >
        <Menu className="w-5 h-5" />
        <span className="font-display text-sm font-semibold">Menü</span>
      </button>

      <div className="flex items-center gap-3 shrink-0">
        <span className="text-sm font-medium text-on-surface whitespace-nowrap">
          Ügyvéd (demó)
        </span>
        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center shrink-0">
          <User className="w-4 h-4 text-on-primary" />
        </div>
        <button
          type="button"
          onClick={onSignOut}
          title="Kijelentkezés"
          aria-label="Kijelentkezés"
          className="p-2 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};

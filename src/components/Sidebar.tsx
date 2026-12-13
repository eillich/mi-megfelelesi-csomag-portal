import React from 'react';
import {
  Briefcase,
  FolderOpen,
  IdCard,
  PlusCircle,
  X,
} from 'lucide-react';
import { ViewId } from '../types';

interface SidebarProps {
  activeView: ViewId;
  onNavigate: (view: ViewId) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onNavigate,
  mobileOpen,
  onCloseMobile,
}) => {
  const isCasesGroup =
    activeView === 'cases' ||
    activeView === 'case-details' ||
    activeView === 'classification' ||
    activeView === 'package-approval';

  const handleNav = (view: ViewId) => {
    onNavigate(view);
    onCloseMobile();
  };

  const navContent = (
    <aside className="h-full w-64 bg-primary-container text-on-primary flex flex-col pt-6 pb-8 shadow-[0_1px_8px_rgba(0,0,0,0.04)]">
      <div className="px-6 mb-8 flex items-start justify-between gap-2">
        <div>
          <div className="font-display text-base font-semibold text-on-primary tracking-tight">
            …………… Ügyvédi Iroda
          </div>
          <div className="text-xs font-medium text-on-primary-container mt-1">
            MI-megfelelési csomag (demó)
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Menü bezárása"
          className="lg:hidden p-1.5 rounded-lg text-on-primary-container hover:text-on-primary hover:bg-primary transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 px-4 flex flex-col gap-1" aria-label="Fő navigáció">
        <button
          type="button"
          onClick={() => handleNav('cases')}
          aria-current={isCasesGroup ? 'page' : undefined}
          className={`flex items-center px-4 py-2.5 text-sm transition-colors rounded-lg text-left whitespace-nowrap cursor-pointer ${
            isCasesGroup
              ? 'bg-secondary-container text-on-secondary-container font-semibold'
              : 'font-medium text-on-primary-container hover:bg-primary hover:text-on-primary'
          }`}
        >
          <FolderOpen className="w-5 h-5 mr-2.5 shrink-0" />
          <span>Ügyek</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('new-case')}
          aria-current={activeView === 'new-case' ? 'page' : undefined}
          className={`flex items-center px-4 py-2.5 text-sm transition-colors rounded-lg text-left whitespace-nowrap cursor-pointer ${
            activeView === 'new-case'
              ? 'bg-secondary-container text-on-secondary-container font-semibold'
              : 'font-medium text-on-primary-container hover:bg-primary hover:text-on-primary'
          }`}
        >
          <PlusCircle className="w-5 h-5 mr-2.5 shrink-0" />
          <span>Új ügy</span>
        </button>

        <div className="mt-6 mb-1 px-4 text-[11px] font-semibold uppercase tracking-wider text-on-primary-container">
          Előnézet
        </div>

        <button
          type="button"
          onClick={() => handleNav('client-preview')}
          aria-current={activeView === 'client-preview' ? 'page' : undefined}
          className={`flex items-center px-4 py-2.5 text-sm transition-colors rounded-lg text-left whitespace-nowrap cursor-pointer ${
            activeView === 'client-preview'
              ? 'bg-secondary-container text-on-secondary-container font-semibold'
              : 'font-medium text-on-primary-container hover:bg-primary hover:text-on-primary'
          }`}
        >
          <Briefcase className="w-5 h-5 mr-2.5 shrink-0" />
          <span>Ügyfél</span>
        </button>

        <button
          type="button"
          onClick={() => handleNav('employee-preview')}
          aria-current={activeView === 'employee-preview' ? 'page' : undefined}
          className={`flex items-center px-4 py-2.5 text-sm transition-colors rounded-lg text-left whitespace-nowrap cursor-pointer ${
            activeView === 'employee-preview'
              ? 'bg-secondary-container text-on-secondary-container font-semibold'
              : 'font-medium text-on-primary-container hover:bg-primary hover:text-on-primary'
          }`}
        >
          <IdCard className="w-5 h-5 mr-2.5 shrink-0" />
          <span>Munkavállaló</span>
        </button>
      </nav>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block fixed left-0 top-0 h-full z-50">
        {navContent}
      </div>

      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-primary/50 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{navContent}</div>
        </div>
      )}
    </>
  );
};

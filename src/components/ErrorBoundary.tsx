import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Váratlan alkalmazáshiba történt.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-6">
          <div className="bg-surface-container-lowest rounded-xl shadow-sm p-8 max-w-lg w-full flex flex-col gap-4">
            <div className="flex items-center gap-3 text-error">
              <AlertTriangle className="w-6 h-6 shrink-0" />
              <h1 className="font-display text-lg font-semibold text-on-surface">
                Hiba történt az adatok betöltése közben
              </h1>
            </div>
            <p className="text-sm text-on-surface-variant break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary text-sm font-medium hover:bg-primary-container transition-colors cursor-pointer self-start"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Oldal újratöltése</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

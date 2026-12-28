import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class GameErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="w-screen h-screen flex items-center justify-center bg-[#18120e] p-6">
          <div className="parchment-panel max-w-md w-full p-6 text-center space-y-4">
            <h2 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)' }}>
              The Realm Encountered an Error
            </h2>
            <p className="text-sm text-[#4a3723]">{this.state.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="btn-crimson px-5 py-2 text-sm font-semibold cursor-pointer"
            >
              Reload Game
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

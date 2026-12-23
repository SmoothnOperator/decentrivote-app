import React from 'react';

/**
 * ErrorBoundary
 * Graceful fallback boundary for the root app and WebGL 3D Canvas scenes.
 */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error(`[ErrorBoundary${this.props.label ? ` - ${this.props.label}` : ''}]:`, error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="w-full h-full min-h-[180px] flex flex-col items-center justify-center p-6 rounded-2xl bg-slate-900/90 border border-rose-500/40 text-center gap-3"
        >
          <p className="font-heading font-bold text-sm text-rose-400">
            {this.props.fallbackTitle || '3D Scene / Module Unavailable'}
          </p>
          <p className="font-mono text-xs text-slate-400 max-w-md">
            {this.props.fallbackMessage || 'WebGL or rendering encountered an unexpected error. Core voting and verification tools remain operational.'}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-xs font-mono text-cyan-400 hover:bg-slate-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

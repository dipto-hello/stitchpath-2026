import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('StitchPath ErrorBoundary:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F7F5F0] text-[#141B29] flex items-center justify-center p-6">
          <div className="max-w-lg w-full bg-white border border-[#E2DDD3] rounded-lg p-8">
            <div className="flex items-center gap-3 text-[#B91C1C] mb-3">
              <AlertTriangle className="w-5 h-5" />
              <h1 className="font-display text-2xl font-semibold">View failed to render</h1>
            </div>
            <p className="text-sm text-[#4B5565] mb-4">{this.state.message}</p>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="stitch-btn-primary px-4 py-2 rounded-md text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Retry view
              </button>
              <Link to="/" className="stitch-btn-secondary px-4 py-2 rounded-md text-sm font-medium">
                Return home
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface Props {
  children: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-8" style={{ background: "#0E1520" }}>
          <div className="max-w-md text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5" style={{
              background: "rgba(196,99,90,0.1)",
              border: "1px solid rgba(196,99,90,0.15)",
            }}>
              <AlertTriangle size={28} style={{ color: "#C4635A" }} />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Er is iets misgegaan</h1>
            <p className="text-sm mb-1" style={{ color: "#909090" }}>
              {this.state.error?.message || "Onbekende fout"}
            </p>
            <p className="text-xs mb-6" style={{ color: "#5A5A5A" }}>
              Probeer de pagina te herladen. Als het probleem aanhoudt, neem contact op met support.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold text-white transition-all hover:scale-105 active:scale-95"
              style={{
                background: "linear-gradient(135deg, #4A7FBF, #3A6A9E)",
                boxShadow: "0 4px 16px rgba(74,127,191,0.3)",
              }}
            >
              <RotateCcw size={14} /> Pagina herladen
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

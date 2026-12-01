"use client";

import { Component } from "react";

export class RendererBoundary extends Component {
  constructor(props) {
    super(props);

    this.state = {
      failed: false
    };
  }

  static getDerivedStateFromError() {
    return {
      failed: true
    };
  }

  render() {
    if (this.state.failed) {
      return (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 p-5">
          <h3 className="font-semibold">
            Adaptive rendering failed
          </h3>

          <p className="mt-2 text-sm text-slate-300">
            Your original application and entered values
            have been preserved.
          </p>

          <button
            type="button"
            onClick={this.props.onRestore}
            className="mt-4 rounded-lg bg-slate-800 px-4 py-2 text-sm"
          >
            Restore original interface
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

import { Component } from 'react';
import { ErrorState } from './ErrorState.jsx';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
    this.handleReset = this.handleReset.bind(this);
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidUpdate(prevProps) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }

  handleReset() {
    this.setState({ hasError: false });
    if (typeof this.props.onReset === 'function') {
      this.props.onReset();
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="card">
          <ErrorState
            title="This view ran into a problem"
            message="Tap below to reload this screen. Your saved preferences and cached items are safe."
            onRetry={this.handleReset}
            actionLabel="Reload screen"
          />
        </div>
      );
    }

    return this.props.children;
  }
}

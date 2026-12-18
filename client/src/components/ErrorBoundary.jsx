import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('UI error:', error, info?.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <section className="notfound">
        <h1 style={{ fontSize: '3rem' }}>Something went wrong</h1>
        <p>Please refresh the page. If the problem continues, call or WhatsApp us.</p>
        <button className="btn btn--brass" onClick={() => window.location.reload()}>Reload page</button>
      </section>
    );
  }
}

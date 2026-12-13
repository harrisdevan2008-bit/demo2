import { Component, type ErrorInfo, type ReactNode, useEffect, useState } from 'react';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { OpeningSequence } from './components/OpeningSequence';
import { PortfolioSections } from './components/Sections';
import { NAV_ITEMS } from './data/portfolioData';

class PortfolioErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  state = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Portfolio render error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main
          style={{
            minHeight: '100vh',
            backgroundColor: '#000000',
            color: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            textAlign: 'center',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <h1 style={{ margin: '0 0 0.75rem', fontSize: '1.5rem' }}>Harris Devan G J — Portfolio</h1>
          <p style={{ margin: 0, color: '#a1a1aa' }}>{this.state.message}</p>
        </main>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const [introComplete, setIntroComplete] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');

  useEffect(() => {
    const trackedIds = [
      ...NAV_ITEMS.map((n) => n.id),
      'my-projects',
    ];

    const elements = trackedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const id = visible[0].target.id;
          if (id === 'my-projects') {
            setActiveSection('web-development');
          } else {
            setActiveSection(id);
          }
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  return (
    <PortfolioErrorBoundary>
      {!introComplete && <OpeningSequence onComplete={() => setIntroComplete(true)} />}

      <Navbar activeSection={activeSection} introComplete={introComplete} />

      <main className="main-stage">
        <HeroSection introComplete={introComplete} />
        <PortfolioSections />
      </main>
    </PortfolioErrorBoundary>
  );
}

export default App;

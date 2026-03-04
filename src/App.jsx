import React from 'react';
import { DecisionProvider, useDecision, STEPS } from './context/DecisionContext';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import InputStep from './components/steps/InputStep';
import AnalysisStep from './components/steps/AnalysisStep';
import ResearchStep from './components/steps/ResearchStep';
import ResultsStep from './components/steps/ResultsStep';

function AppContent() {
  const { currentStep } = useDecision();

  const renderStep = () => {
    switch (currentStep) {
      case STEPS.INPUT:
        return <InputStep />;
      case STEPS.ANALYSIS:
        return <AnalysisStep />;
      case STEPS.RESEARCH:
        return <ResearchStep />;
      case STEPS.RESULTS:
        return <ResultsStep />;
      default:
        return <InputStep />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-8 max-w-4xl">
        {renderStep()}
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <DecisionProvider>
      <AppContent />
    </DecisionProvider>
  );
}

export default App;

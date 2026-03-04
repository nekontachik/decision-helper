import React from 'react';
import { useDecision } from '../../context/DecisionContext';

const Header = () => {
  const { currentStep, reset, STEPS } = useDecision();
  
  const steps = [
    { num: STEPS.INPUT, label: 'Введення', icon: '✏️' },
    { num: STEPS.ANALYSIS, label: 'Аналіз', icon: '🔍' },
    { num: STEPS.RESEARCH, label: 'Дослідження', icon: '🌐' },
    { num: STEPS.RESULTS, label: 'Результати', icon: '📊' },
  ];

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-calm-border/50 sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 max-w-4xl">
        <div className="flex items-center justify-between mb-4">
          {/* Logo */}
          <button 
            onClick={reset}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
              <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4" />
              </svg>
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-calm-text leading-tight">
                Decision Helper
              </h1>
              <p className="text-xs text-calm-muted">Порівнюй легко</p>
            </div>
          </button>

          {/* New comparison button */}
          {currentStep > STEPS.INPUT && (
            <button
              onClick={reset}
              className="btn-ghost text-sm"
            >
              <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Нове порівняння
            </button>
          )}
        </div>

        {/* Progress Steps */}
        {currentStep > STEPS.INPUT && (
          <div className="flex items-center justify-between">
            {steps.map((step, index) => (
              <React.Fragment key={step.num}>
                {/* Step */}
                <div className="flex items-center gap-2">
                  <div 
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium
                      transition-all duration-300
                      ${currentStep >= step.num 
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30' 
                        : 'bg-calm-border text-calm-muted'
                      }
                      ${currentStep === step.num ? 'ring-4 ring-primary-100' : ''}
                    `}
                  >
                    {currentStep > step.num ? (
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      step.num
                    )}
                  </div>
                  <span className={`
                    hidden sm:block text-sm font-medium transition-colors
                    ${currentStep >= step.num ? 'text-calm-text' : 'text-calm-muted'}
                  `}>
                    {step.label}
                  </span>
                </div>

                {/* Connector */}
                {index < steps.length - 1 && (
                  <div className="flex-1 mx-3 h-0.5 bg-calm-border rounded-full overflow-hidden">
                    <div 
                      className={`
                        h-full bg-primary-500 transition-all duration-500
                        ${currentStep > step.num ? 'w-full' : 'w-0'}
                      `}
                    />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useDecision } from '../../../context/DecisionContext';
import { Card } from '../../shared';
import { researchAndCompare, generateRecommendation } from '../../../services/ai';

const ResearchStep = () => {
  const {
    parsedOptions,
    category,
    userPriorities,
    researchStatus,
    researchProgress,
    researchSteps,
    setResearchStatus,
    setResearchProgress,
    setComparisonData,
    setRecommendation,
    setReviews,
    setError,
    nextStep,
  } = useDecision();

  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    if (researchStatus === 'complete') {
      nextStep();
      return;
    }
    
    hasStarted.current = true;
    startResearch();
  }, []);

  const startResearch = async () => {
    setResearchStatus('searching');
    
    try {
      // Run research
      const { comparisonData, reviews } = await researchAndCompare(
        parsedOptions,
        category,
        userPriorities,
        (progress, steps) => {
          setResearchProgress(progress, steps);
        }
      );

      setComparisonData(comparisonData);
      setReviews(reviews);

      // Generate recommendation
      setResearchStatus('processing');
      const recommendation = await generateRecommendation(comparisonData, userPriorities);
      setRecommendation(recommendation);

      setResearchStatus('complete');
      
      // Short delay before moving to results
      setTimeout(() => {
        nextStep();
      }, 800);

    } catch (error) {
      console.error('Research error:', error);
      setError('Щось пішло не так. Спробуйте ще раз.');
      setResearchStatus('error');
    }
  };

  const getStatusMessage = () => {
    switch (researchStatus) {
      case 'analyzing':
        return 'Аналізую запит...';
      case 'searching':
        return 'Шукаю інформацію в інтернеті...';
      case 'processing':
        return 'Формую рекомендації...';
      case 'complete':
        return 'Готово! Переходимо до результатів...';
      case 'error':
        return 'Сталася помилка';
      default:
        return 'Починаю дослідження...';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto"
    >
      <Card className="overflow-hidden">
        {/* Header */}
        <div className="text-center mb-6">
          <motion.div
            animate={{ 
              rotate: researchStatus === 'complete' ? 0 : 360 
            }}
            transition={{ 
              duration: 2, 
              repeat: researchStatus === 'complete' ? 0 : Infinity,
              ease: 'linear' 
            }}
            className="inline-block mb-4"
          >
            <div className={`
              w-16 h-16 rounded-2xl flex items-center justify-center text-3xl
              ${researchStatus === 'complete' 
                ? 'bg-emerald-100' 
                : researchStatus === 'error'
                  ? 'bg-red-100'
                  : 'bg-primary-100'
              }
            `}>
              {researchStatus === 'complete' ? '✅' : researchStatus === 'error' ? '❌' : '🔍'}
            </div>
          </motion.div>
          
          <h2 className="text-xl font-display font-semibold text-calm-text mb-2">
            {getStatusMessage()}
          </h2>
          
          <p className="text-calm-muted">
            Порівнюю {parsedOptions.map(o => o.name).join(' та ')}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-calm-muted">Прогрес</span>
            <span className="font-medium text-primary-600">{Math.round(researchProgress)}%</span>
          </div>
          <div className="progress-bar h-3">
            <motion.div 
              className="progress-fill"
              initial={{ width: 0 }}
              animate={{ width: `${researchProgress}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>
        </div>

        {/* Research Steps */}
        <div className="space-y-3">
          {researchSteps.map((step, index) => (
            <motion.div
              key={step.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`
                flex items-center gap-3 p-3 rounded-xl transition-colors
                ${step.status === 'active' ? 'bg-primary-50' : ''}
                ${step.status === 'complete' ? 'bg-emerald-50' : ''}
              `}
            >
              {/* Status Icon */}
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                ${step.status === 'pending' ? 'bg-calm-border text-calm-muted' : ''}
                ${step.status === 'active' ? 'bg-primary-500 text-white' : ''}
                ${step.status === 'complete' ? 'bg-emerald-500 text-white' : ''}
              `}>
                {step.status === 'pending' && (
                  <span className="text-sm">{index + 1}</span>
                )}
                {step.status === 'active' && (
                  <motion.svg 
                    className="w-4 h-4" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </motion.svg>
                )}
                {step.status === 'complete' && (
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </div>

              {/* Label */}
              <span className={`
                font-medium
                ${step.status === 'pending' ? 'text-calm-muted' : ''}
                ${step.status === 'active' ? 'text-primary-700' : ''}
                ${step.status === 'complete' ? 'text-emerald-700' : ''}
              `}>
                {step.label}
              </span>

              {/* Active indicator */}
              {step.status === 'active' && (
                <motion.div
                  className="ml-auto flex gap-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 bg-primary-400 rounded-full"
                      animate={{ scale: [1, 1.5, 1] }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        delay: i * 0.2,
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Calming message */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8 text-center"
        >
          <p className="text-sm text-calm-muted">
            ☕ Це займе кілька секунд. Можеш розслабитись — AI все зробить за тебе.
          </p>
        </motion.div>
      </Card>

      {/* Fun facts while waiting */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
        className="mt-6"
      >
        <Card className="bg-primary-50 border-primary-100">
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <p className="font-medium text-primary-800 mb-1">Чи знав ти?</p>
              <p className="text-sm text-primary-700">
                Людина приймає в середньому 35,000 рішень на день. 
                Decision Helper допомагає зробити важливі з них простішими.
              </p>
            </div>
          </div>
        </Card>
      </motion.div>
    </motion.div>
  );
};

export default ResearchStep;

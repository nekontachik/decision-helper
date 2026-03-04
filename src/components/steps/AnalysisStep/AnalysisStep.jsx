import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDecision } from '../../../context/DecisionContext';
import { Button, Card } from '../../shared';

const AnalysisStep = () => {
  const { 
    parsedOptions, 
    category, 
    userPriorities,
    addUserPriority,
    removeUserPriority,
    nextStep,
    prevStep 
  } = useDecision();

  const [customCriteria, setCustomCriteria] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);

  const handleToggleCriteria = (criteriaId) => {
    if (userPriorities.includes(criteriaId)) {
      removeUserPriority(criteriaId);
    } else {
      addUserPriority(criteriaId);
    }
  };

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (customCriteria.trim()) {
      addUserPriority(customCriteria.trim());
      setCustomCriteria('');
      setShowCustomInput(false);
    }
  };

  const handleContinue = () => {
    nextStep();
  };

  const handleSkip = () => {
    nextStep();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-2xl mx-auto"
    >
      {/* Success Badge */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="text-center mb-6"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-sm font-medium">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Запит проаналізовано
        </div>
      </motion.div>

      <Card padding={false} className="overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-6 text-white">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{category?.icon || '📊'}</span>
            <div>
              <h2 className="text-xl font-semibold">
                {category?.name || 'Порівняння'}
              </h2>
              <p className="text-primary-100 text-sm">
                Знайдено {parsedOptions.length} варіанти для порівняння
              </p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {/* Parsed Options */}
          <div className="mb-6">
            <h3 className="text-sm font-medium text-calm-muted mb-3">
              Буду порівнювати:
            </h3>
            <div className="flex flex-wrap gap-2">
              {parsedOptions.map((option, index) => (
                <motion.div
                  key={option.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + index * 0.1 }}
                  className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-primary-200 rounded-xl"
                >
                  <span className="w-6 h-6 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-xs font-bold">
                    {index + 1}
                  </span>
                  <span className="font-medium text-calm-text">{option.name}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Priority Selection */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-calm-text">
                Що для тебе особливо важливо?
              </h3>
              <span className="text-xs text-calm-muted">(необов'язково)</span>
            </div>
            
            <p className="text-sm text-calm-muted mb-4">
              Обери критерії, на які звернути особливу увагу під час порівняння
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {category?.suggestedCriteria?.map((criteria, index) => (
                <motion.button
                  key={criteria.id}
                  type="button"
                  onClick={() => handleToggleCriteria(criteria.id)}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.05 }}
                  className={`
                    p-3 rounded-xl border-2 text-left transition-all duration-200
                    ${userPriorities.includes(criteria.id)
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-calm-border hover:border-primary-200 hover:bg-primary-50/50'
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm">{criteria.name}</span>
                    {userPriorities.includes(criteria.id) && (
                      <svg className="w-4 h-4 text-primary-500" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                  {criteria.description && (
                    <p className="text-xs text-calm-muted mt-1">{criteria.description}</p>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Add Custom Criteria */}
            <div className="mt-3">
              <AnimatePresence mode="wait">
                {showCustomInput ? (
                  <motion.form
                    key="input"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    onSubmit={handleAddCustom}
                    className="flex gap-2"
                  >
                    <input
                      type="text"
                      value={customCriteria}
                      onChange={(e) => setCustomCriteria(e.target.value)}
                      placeholder="Наприклад: Колір, Гарантія..."
                      className="flex-1 input-field text-sm"
                      autoFocus
                    />
                    <Button type="submit" size="sm" disabled={!customCriteria.trim()}>
                      Додати
                    </Button>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setShowCustomInput(false)}
                    >
                      ✕
                    </Button>
                  </motion.form>
                ) : (
                  <motion.button
                    key="button"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    type="button"
                    onClick={() => setShowCustomInput(true)}
                    className="text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Додати свій критерій
                  </motion.button>
                )}
              </AnimatePresence>
            </div>

            {/* Selected priorities display */}
            {userPriorities.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 p-3 bg-primary-50 rounded-xl"
              >
                <p className="text-sm text-primary-700">
                  <strong>Обрані пріоритети:</strong> {userPriorities.join(', ')}
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-calm-border/50 flex justify-between items-center">
          <Button onClick={prevStep} variant="ghost">
            ← Назад
          </Button>

          <div className="flex gap-2">
            <Button onClick={handleSkip} variant="secondary">
              Пропустити
            </Button>
            <Button onClick={handleContinue}>
              Почати дослідження →
            </Button>
          </div>
        </div>
      </Card>

      {/* Reassurance message */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-4 text-center text-sm text-calm-muted"
      >
        <span className="text-lg mr-2">🌟</span>
        AI проаналізує все важливе, навіть якщо нічого не обереш
      </motion.div>
    </motion.div>
  );
};

export default AnalysisStep;

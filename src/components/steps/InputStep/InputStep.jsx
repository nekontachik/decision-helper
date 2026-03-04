import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useDecision } from '../../../context/DecisionContext';
import { Button, Card } from '../../shared';
import { analyzeInput } from '../../../services/ai';

const EXAMPLE_QUERIES = [
  'iPhone 16 Pro vs Samsung S24 Ultra',
  'MacBook Air vs MacBook Pro',
  'PlayStation 5 vs Xbox Series X',
  'Toyota Camry vs Honda Accord',
];

const InputStep = () => {
  const { 
    query, 
    setQuery, 
    setParsedOptions, 
    setCategory, 
    nextStep,
    setResearchStatus 
  } = useDecision();
  
  const [inputValue, setInputValue] = useState(query);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState(null);

  // Animated placeholder
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setPlaceholderIndex(i => (i + 1) % EXAMPLE_QUERIES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    
    if (!inputValue.trim()) return;
    
    setError(null);
    setIsAnalyzing(true);
    setQuery(inputValue);
    
    try {
      const result = await analyzeInput(inputValue);
      
      setParsedOptions(result.options);
      setCategory(result.category);
      setResearchStatus('idle');
      nextStep();
    } catch (err) {
      setError('Не вдалося проаналізувати запит. Спробуйте ще раз.');
      console.error('Analysis error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExampleClick = (example) => {
    setInputValue(example);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-2xl mx-auto"
    >
      {/* Hero Section */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="inline-block mb-4"
        >
          <div className="w-20 h-20 bg-gradient-to-br from-primary-400 to-primary-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-500/30 mx-auto">
            <span className="text-4xl">⚖️</span>
          </div>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-3xl sm:text-4xl font-display font-bold text-calm-text mb-3"
        >
          Що хочеш порівняти?
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="text-calm-muted text-lg"
        >
          Напиши варіанти, а AI знайде всю інформацію для порівняння
        </motion.p>
      </div>

      {/* Input Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Card className="overflow-hidden">
          <form onSubmit={handleSubmit}>
            {/* Input Field */}
            <div className="relative">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder={EXAMPLE_QUERIES[placeholderIndex]}
                className="w-full px-5 py-4 text-lg border-2 border-calm-border rounded-xl
                         focus:border-primary-400 focus:ring-4 focus:ring-primary-100 focus:outline-none
                         transition-all duration-200 placeholder-calm-muted/50"
                disabled={isAnalyzing}
                autoFocus
              />
              
              {/* Hint */}
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-calm-muted text-sm">
                {inputValue ? (
                  <kbd className="px-2 py-1 bg-calm-border/50 rounded text-xs">Enter ↵</kbd>
                ) : null}
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Examples */}
            <div className="mt-4">
              <p className="text-sm text-calm-muted mb-2">Або спробуй приклад:</p>
              <div className="flex flex-wrap gap-2">
                {EXAMPLE_QUERIES.map((example, index) => (
                  <motion.button
                    key={example}
                    type="button"
                    onClick={() => handleExampleClick(example)}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    className="px-3 py-1.5 text-sm bg-primary-50 text-primary-700 rounded-lg
                             hover:bg-primary-100 transition-colors duration-200"
                  >
                    {example}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="mt-6 flex justify-end">
              <Button
                type="submit"
                disabled={!inputValue.trim() || isAnalyzing}
                loading={isAnalyzing}
                size="lg"
              >
                {isAnalyzing ? 'Аналізую...' : 'Порівняти →'}
              </Button>
            </div>
          </form>
        </Card>
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-6 flex items-start gap-3 text-sm text-calm-muted"
      >
        <span className="text-lg">💡</span>
        <div>
          <p className="mb-1">
            <strong className="text-calm-text">Порада:</strong> Введи назви через "vs", кому або "чи"
          </p>
          <p className="text-calm-muted/80">
            Наприклад: "iPhone vs Samsung" або "MacBook Air, MacBook Pro"
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default InputStep;

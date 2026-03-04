import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDecision } from '../../../context/DecisionContext';
import { Button, Card } from '../../shared';

const ResultsStep = () => {
  const {
    comparisonData,
    recommendation,
    reviews,
    reset,
  } = useDecision();

  const [activeTab, setActiveTab] = useState('comparison');
  const [expandedOption, setExpandedOption] = useState(null);

  if (!comparisonData) {
    return (
      <div className="text-center py-12">
        <p className="text-calm-muted">Завантаження результатів...</p>
      </div>
    );
  }

  const { criteria, options } = comparisonData;

  const calculateTotalScore = (option) => {
    let totalScore = 0;
    let totalWeight = 0;
    
    criteria.forEach(c => {
      const spec = option.specs[c.id];
      if (spec) {
        totalScore += spec.score * c.weight;
        totalWeight += c.weight;
      }
    });
    
    return totalWeight > 0 ? Math.round((totalScore / totalWeight) * 10) : 0;
  };

  const sortedOptions = [...options].sort((a, b) => 
    calculateTotalScore(b) - calculateTotalScore(a)
  );

  const winnerOption = sortedOptions[0];

  const getScoreColor = (score) => {
    if (score >= 8) return 'text-emerald-600 bg-emerald-50';
    if (score >= 6) return 'text-amber-600 bg-amber-50';
    return 'text-red-500 bg-red-50';
  };

  const getScoreBarColor = (score) => {
    if (score >= 8) return 'bg-emerald-500';
    if (score >= 6) return 'bg-amber-500';
    return 'bg-red-400';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto"
    >
      {/* Winner Banner */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
        className="mb-6"
      >
        <Card className="bg-gradient-to-r from-emerald-500 to-teal-500 text-white overflow-hidden relative" padding={true}>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
          
          <div className="relative">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl">
                🏆
              </div>
              <div className="flex-1">
                <p className="text-emerald-100 text-sm font-medium mb-1">Рекомендація AI</p>
                <h2 className="text-2xl font-display font-bold">{winnerOption?.name}</h2>
                <p className="text-emerald-100 mt-1">{recommendation?.summary}</p>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold">{calculateTotalScore(winnerOption)}</div>
                <div className="text-emerald-100 text-sm">із 100</div>
              </div>
            </div>
          </div>
        </Card>
      </motion.div>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6">
        {['comparison', 'details', 'reviews'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`
              px-4 py-2 rounded-lg font-medium transition-all
              ${activeTab === tab 
                ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25' 
                : 'bg-white text-calm-muted hover:bg-primary-50 hover:text-primary-600'
              }
            `}
          >
            {tab === 'comparison' && '📊 Порівняння'}
            {tab === 'details' && '📝 Деталі'}
            {tab === 'reviews' && '💬 Відгуки'}
          </button>
        ))}
      </div>

      {/* Comparison Table */}
      <AnimatePresence mode="wait">
        {activeTab === 'comparison' && (
          <motion.div
            key="comparison"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
          >
            <Card padding={false}>
              {/* Scores Header */}
              <div className="grid grid-cols-[200px_1fr_1fr] gap-4 p-4 bg-gray-50 border-b border-calm-border/50">
                <div className="font-medium text-calm-muted text-sm">Критерій</div>
                {sortedOptions.map((option, index) => (
                  <div key={option.id} className="text-center">
                    <div className="flex items-center justify-center gap-2">
                      {index === 0 && <span className="text-lg">🥇</span>}
                      {index === 1 && <span className="text-lg">🥈</span>}
                      <span className="font-semibold text-calm-text">{option.name}</span>
                    </div>
                    <div className={`
                      inline-block mt-1 px-3 py-1 rounded-full text-sm font-bold
                      ${index === 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-600'}
                    `}>
                      {calculateTotalScore(option)}/100
                    </div>
                  </div>
                ))}
              </div>

              {/* Criteria Rows */}
              <div className="divide-y divide-calm-border/50">
                {criteria.map((criterion, index) => (
                  <motion.div
                    key={criterion.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="grid grid-cols-[200px_1fr_1fr] gap-4 p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div>
                      <div className="font-medium text-calm-text">{criterion.name}</div>
                      <div className="text-xs text-calm-muted">{criterion.description}</div>
                    </div>
                    {sortedOptions.map((option) => {
                      const spec = option.specs[criterion.id];
                      return (
                        <div key={`${option.id}-${criterion.id}`} className="text-center">
                          <div className="text-sm text-calm-text mb-1">{spec?.value || '-'}</div>
                          <div className="flex items-center justify-center gap-2">
                            <div className="flex-1 max-w-[100px] h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${getScoreBarColor(spec?.score || 0)} transition-all`}
                                style={{ width: `${(spec?.score || 0) * 10}%` }}
                              />
                            </div>
                            <span className={`text-sm font-bold px-2 py-0.5 rounded ${getScoreColor(spec?.score || 0)}`}>
                              {spec?.score || '-'}
                            </span>
                          </div>
                          {spec?.note && (
                            <div className="text-xs text-calm-muted mt-1">{spec.note}</div>
                          )}
                        </div>
                      );
                    })}
                  </motion.div>
                ))}
              </div>
            </Card>
          </motion.div>
        )}

        {/* Details Tab */}
        {activeTab === 'details' && (
          <motion.div
            key="details"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="grid md:grid-cols-2 gap-4"
          >
            {sortedOptions.map((option, index) => (
              <Card key={option.id} padding={true} className={index === 0 ? 'ring-2 ring-emerald-500' : ''}>
                <div className="flex items-center gap-3 mb-4">
                  <div className={`
                    w-10 h-10 rounded-full flex items-center justify-center text-lg font-bold
                    ${index === 0 ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-100 text-gray-600'}
                  `}>
                    {index + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold text-calm-text">{option.name}</h3>
                    <p className="text-sm text-calm-muted">{option.priceRange}</p>
                  </div>
                </div>

                {/* Pros */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-emerald-600 mb-2">✓ Переваги</h4>
                  <ul className="space-y-1">
                    {option.pros?.map((pro, i) => (
                      <li key={i} className="text-sm text-calm-text flex items-start gap-2">
                        <span className="text-emerald-500 mt-0.5">•</span>
                        {pro}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Cons */}
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-red-500 mb-2">✗ Недоліки</h4>
                  <ul className="space-y-1">
                    {option.cons?.map((con, i) => (
                      <li key={i} className="text-sm text-calm-text flex items-start gap-2">
                        <span className="text-red-400 mt-0.5">•</span>
                        {con}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Where to Buy */}
                <div>
                  <h4 className="text-sm font-medium text-calm-muted mb-2">🛒 Де купити</h4>
                  <div className="flex flex-wrap gap-2">
                    {option.whereToBuy?.map((store, i) => (
                      <span key={i} className="text-xs px-2 py-1 bg-primary-50 text-primary-600 rounded">
                        {store}
                      </span>
                    ))}
                  </div>
                </div>

                {/* For Whom */}
                {recommendation?.forWhom?.[option.id] && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-calm-muted">
                      <span className="font-medium">👤 Підійде:</span> {recommendation.forWhom[option.id]}
                    </p>
                  </div>
                )}
              </Card>
            ))}
          </motion.div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <motion.div
            key="reviews"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className="space-y-4"
          >
            {reviews && reviews.length > 0 ? (
              reviews.map((review, index) => {
                const option = options.find(o => o.id === review.optionId);
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card>
                      <div className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-bold">
                            {review.source?.charAt(0) || '?'}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-calm-text">{review.source}</span>
                            <span className="text-xs px-2 py-0.5 bg-gray-100 rounded text-calm-muted">
                              {option?.name}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 mb-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <span 
                                key={star} 
                                className={star <= Math.round(review.rating) ? 'text-amber-400' : 'text-gray-300'}
                              >
                                ★
                              </span>
                            ))}
                            <span className="text-sm text-calm-muted ml-1">
                              {review.rating}/5
                            </span>
                          </div>
                          <p className="text-calm-text">{review.text}</p>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                );
              })
            ) : (
              <Card className="text-center py-8">
                <p className="text-calm-muted">Відгуки не знайдено</p>
              </Card>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Recommendation */}
      {recommendation?.reasoning && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6"
        >
          <Card className="bg-primary-50 border-primary-100">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🤖</span>
              <div>
                <h3 className="font-medium text-primary-800 mb-2">Детальна рекомендація AI</h3>
                <p className="text-primary-700">{recommendation.reasoning}</p>
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {/* Action Buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-8 flex justify-center gap-4"
      >
        <Button onClick={reset} variant="secondary" size="lg">
          🔄 Нове порівняння
        </Button>
      </motion.div>

      {/* Closing message */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="mt-6 text-center"
      >
        <p className="text-sm text-calm-muted">
          Сподіваюсь, це допомогло тобі прийняти рішення! 💜
        </p>
      </motion.div>
    </motion.div>
  );
};

export default ResultsStep;

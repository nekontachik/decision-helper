import React, { createContext, useContext, useReducer, useEffect } from 'react';

// Steps: 1-Input, 2-Analysis, 3-Research, 4-Results
const STEPS = {
  INPUT: 1,
  ANALYSIS: 2,
  RESEARCH: 3,
  RESULTS: 4,
};

// Action types
const ACTIONS = {
  SET_STEP: 'SET_STEP',
  SET_MODE: 'SET_MODE',
  SET_QUERY: 'SET_QUERY',
  SET_PARSED_OPTIONS: 'SET_PARSED_OPTIONS',
  SET_CATEGORY: 'SET_CATEGORY',
  SET_USER_PRIORITIES: 'SET_USER_PRIORITIES',
  ADD_USER_PRIORITY: 'ADD_USER_PRIORITY',
  REMOVE_USER_PRIORITY: 'REMOVE_USER_PRIORITY',
  SET_RESEARCH_STATUS: 'SET_RESEARCH_STATUS',
  SET_RESEARCH_PROGRESS: 'SET_RESEARCH_PROGRESS',
  SET_COMPARISON_DATA: 'SET_COMPARISON_DATA',
  SET_RECOMMENDATION: 'SET_RECOMMENDATION',
  SET_REVIEWS: 'SET_REVIEWS',
  SET_ERROR: 'SET_ERROR',
  RESET: 'RESET',
  LOAD_STATE: 'LOAD_STATE',
};

// Initial state
const initialState = {
  currentStep: STEPS.INPUT,
  mode: 'compare', // 'compare' | 'research'
  
  // Step 1: Input
  query: '', // Raw user input like "iPhone 16 Pro vs Samsung S24 Ultra"
  
  // Step 2: Analysis
  parsedOptions: [], // [{ id, name, normalized }]
  category: null, // { name, icon, suggestedCriteria: [] }
  userPriorities: [], // User-selected important criteria
  
  // Step 3: Research
  researchStatus: 'idle', // 'idle' | 'analyzing' | 'searching' | 'processing' | 'complete' | 'error'
  researchProgress: 0, // 0-100
  researchSteps: [], // [{ id, label, status: 'pending' | 'active' | 'complete' }]
  
  // Step 4: Results
  comparisonData: null, // { criteria: [], options: [{ id, name, scores: {}, specs: {} }] }
  recommendation: null, // { winner, summary, reasoning }
  reviews: [], // [{ source, rating, text, optionId }]
  
  // Error handling
  error: null,
};

// Reducer
function decisionReducer(state, action) {
  switch (action.type) {
    case ACTIONS.SET_STEP:
      return { ...state, currentStep: Math.max(1, Math.min(4, action.payload)) };
    
    case ACTIONS.SET_MODE:
      return { ...state, mode: action.payload };
    
    case ACTIONS.SET_QUERY:
      return { ...state, query: action.payload };
    
    case ACTIONS.SET_PARSED_OPTIONS:
      return { ...state, parsedOptions: action.payload };
    
    case ACTIONS.SET_CATEGORY:
      return { ...state, category: action.payload };
    
    case ACTIONS.SET_USER_PRIORITIES:
      return { ...state, userPriorities: action.payload };
    
    case ACTIONS.ADD_USER_PRIORITY:
      if (state.userPriorities.includes(action.payload)) return state;
      return { ...state, userPriorities: [...state.userPriorities, action.payload] };
    
    case ACTIONS.REMOVE_USER_PRIORITY:
      return { 
        ...state, 
        userPriorities: state.userPriorities.filter(p => p !== action.payload) 
      };
    
    case ACTIONS.SET_RESEARCH_STATUS:
      return { ...state, researchStatus: action.payload };
    
    case ACTIONS.SET_RESEARCH_PROGRESS:
      return { 
        ...state, 
        researchProgress: action.payload.progress,
        researchSteps: action.payload.steps || state.researchSteps
      };
    
    case ACTIONS.SET_COMPARISON_DATA:
      return { ...state, comparisonData: action.payload };
    
    case ACTIONS.SET_RECOMMENDATION:
      return { ...state, recommendation: action.payload };
    
    case ACTIONS.SET_REVIEWS:
      return { ...state, reviews: action.payload };
    
    case ACTIONS.SET_ERROR:
      return { ...state, error: action.payload, researchStatus: 'error' };
    
    case ACTIONS.RESET:
      return { ...initialState };
    
    case ACTIONS.LOAD_STATE:
      return { ...action.payload };
    
    default:
      return state;
  }
}

// Context
const DecisionContext = createContext(null);

// Provider
export function DecisionProvider({ children }) {
  const [state, dispatch] = useReducer(decisionReducer, initialState);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('decisionHelperState');
      if (saved) {
        const parsed = JSON.parse(saved);
        // Only restore if not in the middle of research
        if (parsed.researchStatus !== 'analyzing' && parsed.researchStatus !== 'searching') {
          dispatch({ type: ACTIONS.LOAD_STATE, payload: parsed });
        }
      }
    } catch (e) {
      console.error('Failed to load state:', e);
    }
  }, []);

  // Save to localStorage on state change
  useEffect(() => {
    try {
      localStorage.setItem('decisionHelperState', JSON.stringify(state));
    } catch (e) {
      console.error('Failed to save state:', e);
    }
  }, [state]);

  // Actions
  const actions = {
    setStep: (step) => dispatch({ type: ACTIONS.SET_STEP, payload: step }),
    nextStep: () => dispatch({ type: ACTIONS.SET_STEP, payload: state.currentStep + 1 }),
    prevStep: () => dispatch({ type: ACTIONS.SET_STEP, payload: state.currentStep - 1 }),
    
    setMode: (mode) => dispatch({ type: ACTIONS.SET_MODE, payload: mode }),
    setQuery: (query) => dispatch({ type: ACTIONS.SET_QUERY, payload: query }),
    
    setParsedOptions: (options) => dispatch({ type: ACTIONS.SET_PARSED_OPTIONS, payload: options }),
    setCategory: (category) => dispatch({ type: ACTIONS.SET_CATEGORY, payload: category }),
    
    setUserPriorities: (priorities) => dispatch({ type: ACTIONS.SET_USER_PRIORITIES, payload: priorities }),
    addUserPriority: (priority) => dispatch({ type: ACTIONS.ADD_USER_PRIORITY, payload: priority }),
    removeUserPriority: (priority) => dispatch({ type: ACTIONS.REMOVE_USER_PRIORITY, payload: priority }),
    
    setResearchStatus: (status) => dispatch({ type: ACTIONS.SET_RESEARCH_STATUS, payload: status }),
    setResearchProgress: (progress, steps) => dispatch({ 
      type: ACTIONS.SET_RESEARCH_PROGRESS, 
      payload: { progress, steps } 
    }),
    
    setComparisonData: (data) => dispatch({ type: ACTIONS.SET_COMPARISON_DATA, payload: data }),
    setRecommendation: (rec) => dispatch({ type: ACTIONS.SET_RECOMMENDATION, payload: rec }),
    setReviews: (reviews) => dispatch({ type: ACTIONS.SET_REVIEWS, payload: reviews }),
    
    setError: (error) => dispatch({ type: ACTIONS.SET_ERROR, payload: error }),
    reset: () => dispatch({ type: ACTIONS.RESET }),
  };

  return (
    <DecisionContext.Provider value={{ ...state, ...actions, STEPS }}>
      {children}
    </DecisionContext.Provider>
  );
}

// Hook
export function useDecision() {
  const context = useContext(DecisionContext);
  if (!context) {
    throw new Error('useDecision must be used within DecisionProvider');
  }
  return context;
}

export { STEPS };

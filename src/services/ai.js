/**
 * AI Service for Decision Helper
 * Handles analysis, research, and recommendation generation
 *
 * Пріоритет ключа:
 *  1. VITE_ANTHROPIC_API_KEY з .env файлу
 *  2. CLAUDE_API_KEY з localStorage (fallback для тестування)
 *
 * Для ручного override через консоль браузера:
 *   localStorage.setItem('CLAUDE_API_KEY', 'sk-ant-...')
 */

// Configuration
const CONFIG = {
  useMock: false, // Set to true to use mock data
  apiEndpoint: 'https://api.anthropic.com/v1/messages',
  model: 'claude-sonnet-4-20250514',
  mockDelay: 800,
};

// Get API key: .env → localStorage fallback
const getApiKey = () => {
  const envKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
  const localKey = localStorage.getItem('CLAUDE_API_KEY');
  const key = (envKey && envKey !== 'sk-ant-...') ? envKey : localKey;
  if (!key) {
    console.warn(
      '⚠️ API key not found!\n' +
      '  Option 1: Add VITE_ANTHROPIC_API_KEY to your .env file\n' +
      '  Option 2: localStorage.setItem("CLAUDE_API_KEY", "sk-ant-...")'
    );
  }
  return key;
};

// ============ PROMPTS ============

const PROMPTS = {
  analyzeInput: (query) => `Користувач хоче порівняти: "${query}"

Проаналізуй цей запит та визнач категорію товарів і варіанти для порівняння.

Відповідь ТІЛЬКИ у форматі JSON (без markdown, без \`\`\`):
{
  "category": {
    "name": "назва категорії українською",
    "icon": "один emoji",
    "suggestedCriteria": [
      { "id": "criterion_id", "name": "Назва критерію", "description": "Короткий опис" }
    ]
  },
  "options": [
    { "id": "option_1", "name": "Повна назва варіанту 1", "normalized": "normalized_name" },
    { "id": "option_2", "name": "Повна назва варіанту 2", "normalized": "normalized_name" }
  ]
}

Запропонуй 5-7 релевантних критеріїв для цієї категорії.`,

  researchAndCompare: (options, category, priorities) => `Порівняй ці варіанти: ${options.map(o => o.name).join(', ')}
Категорія: ${category.name}
${priorities.length > 0 ? `Користувач особливо цікавиться: ${priorities.join(', ')}` : ''}

Знайди реальну інформацію про кожен варіант та створи детальне порівняння.

Відповідь ТІЛЬКИ у форматі JSON (без markdown, без \`\`\`):
{
  "criteria": [
    { "id": "criterion_id", "name": "Назва", "weight": 8, "description": "Опис критерію" }
  ],
  "options": [
    {
      "id": "option_1",
      "name": "Назва варіанту",
      "specs": {
        "criterion_id": { "value": "конкретне значення", "score": 8, "note": "короткий коментар" }
      },
      "pros": ["перевага 1", "перевага 2", "перевага 3"],
      "cons": ["недолік 1", "недолік 2"],
      "priceRange": "ціновий діапазон",
      "whereToBuy": ["магазин 1", "магазин 2"]
    }
  ]
}

Важливо:
- Оцінки score від 1 до 10
- weight критеріїв від 1 до 10 (важливість)
- Використовуй реальні характеристики та ціни
- Будь об'єктивним у порівнянні`,

  generateReviews: (options) => `Для цих варіантів: ${options.map(o => o.name).join(', ')}

Згенеруй типові відгуки користувачів на основі загальновідомих переваг та недоліків.

Відповідь ТІЛЬКИ у форматі JSON (без markdown, без \`\`\`):
{
  "reviews": [
    {
      "source": "назва джерела (GSMArena, The Verge, тощо)",
      "rating": 4.5,
      "text": "короткий відгук українською (1-2 речення)",
      "optionId": "option_id"
    }
  ]
}

Створи 2-3 відгуки для кожного варіанту.`,

  generateRecommendation: (comparisonData, priorities) => `На основі цього порівняння:
${JSON.stringify(comparisonData, null, 2)}

${priorities.length > 0 ? `Пріоритети користувача: ${priorities.join(', ')}` : ''}

Напиши рекомендацію яка допоможе користувачу прийняти рішення.

Відповідь ТІЛЬКИ у форматі JSON (без markdown, без \`\`\`):
{
  "winner": "option_id переможця",
  "summary": "Коротка рекомендація (1-2 речення)",
  "reasoning": "Детальне пояснення чому цей варіант кращий (2-3 речення)",
  "forWhom": {
    "option_id_1": "Цей варіант підійде для... (1 речення)",
    "option_id_2": "Цей варіант підійде для... (1 речення)"
  },
  "alternative": "option_id запасного варіанту"
}

Тон: дружній, впевнений, без зайвого стресу.`,
};

// ============ API CALL HELPER ============

async function callClaude(prompt, useWebSearch = false) {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    throw new Error('API ключ не знайдено. Встанови його: localStorage.setItem("CLAUDE_API_KEY", "your-key")');
  }

  const requestBody = {
    model: CONFIG.model,
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  };

  // Add web search tool if needed
  if (useWebSearch) {
    requestBody.tools = [
      {
        type: 'web_search_20250305',
        name: 'web_search'
      }
    ];
  }

  const response = await fetch(CONFIG.apiEndpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const error = await response.text();
    console.error('API Error:', error);
    throw new Error(`API помилка: ${response.status}`);
  }

  const data = await response.json();
  
  // Extract text from response
  const textContent = data.content
    .filter(block => block.type === 'text')
    .map(block => block.text)
    .join('\n');

  return textContent;
}

function parseJsonResponse(text) {
  // Remove markdown code blocks if present
  let cleaned = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();
  
  // Try to find JSON object
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }
  
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('Failed to parse JSON:', cleaned);
    throw new Error('Не вдалося розпарсити відповідь AI');
  }
}

// ============ MOCK DATA ============

const MOCK_CATEGORIES = {
  smartphones: {
    name: 'Смартфони',
    icon: '📱',
    suggestedCriteria: [
      { id: 'camera', name: 'Камера', description: 'Якість фото та відео' },
      { id: 'battery', name: 'Батарея', description: 'Автономність роботи' },
      { id: 'performance', name: 'Продуктивність', description: 'Швидкість роботи' },
      { id: 'display', name: 'Дисплей', description: 'Якість екрану' },
      { id: 'price', name: 'Ціна', description: 'Вартість пристрою' },
    ],
  },
};

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const detectCategory = (query) => {
  const q = query.toLowerCase();
  if (q.includes('iphone') || q.includes('samsung') || q.includes('pixel') || q.includes('телефон')) {
    return 'smartphones';
  }
  return 'smartphones';
};

const parseOptions = (query) => {
  const separators = /\s+vs\.?\s+|\s+чи\s+|\s+або\s+|,\s*/i;
  const parts = query.split(separators).filter(p => p.trim());
  
  return parts.map((name, index) => ({
    id: `option_${index + 1}`,
    name: name.trim(),
    normalized: name.trim().toLowerCase().replace(/\s+/g, '_'),
  }));
};

// ============ API FUNCTIONS ============

/**
 * Analyze user input - detect category and parse options
 */
export async function analyzeInput(query) {
  if (CONFIG.useMock) {
    await delay(CONFIG.mockDelay);
    const categoryKey = detectCategory(query);
    const category = MOCK_CATEGORIES[categoryKey];
    const options = parseOptions(query);
    
    return {
      category,
      options: options.length >= 2 ? options : [
        { id: 'option_1', name: 'Варіант 1', normalized: 'option_1' },
        { id: 'option_2', name: 'Варіант 2', normalized: 'option_2' },
      ],
    };
  }

  try {
    const response = await callClaude(PROMPTS.analyzeInput(query));
    return parseJsonResponse(response);
  } catch (error) {
    console.error('analyzeInput error:', error);
    // Fallback to basic parsing
    const options = parseOptions(query);
    return {
      category: {
        name: 'Порівняння',
        icon: '⚖️',
        suggestedCriteria: [
          { id: 'quality', name: 'Якість', description: 'Загальна якість' },
          { id: 'price', name: 'Ціна', description: 'Вартість' },
          { id: 'features', name: 'Функції', description: 'Можливості' },
        ],
      },
      options: options.length >= 2 ? options : [
        { id: 'option_1', name: query.split(/\s+/)[0] || 'Варіант 1', normalized: 'option_1' },
        { id: 'option_2', name: query.split(/\s+/).slice(-1)[0] || 'Варіант 2', normalized: 'option_2' },
      ],
    };
  }
}

/**
 * Research and compare options
 */
export async function researchAndCompare(options, category, priorities, onProgress) {
  const steps = [
    { id: 'specs', label: 'Збір специфікацій', status: 'pending' },
    { id: 'compare', label: 'Порівняння характеристик', status: 'pending' },
    { id: 'reviews', label: 'Аналіз відгуків', status: 'pending' },
    { id: 'summary', label: 'Формування висновків', status: 'pending' },
  ];

  if (CONFIG.useMock) {
    // Mock implementation
    for (let i = 0; i < steps.length; i++) {
      steps[i].status = 'active';
      onProgress?.((i / steps.length) * 100, [...steps]);
      await delay(CONFIG.mockDelay + Math.random() * 500);
      steps[i].status = 'complete';
    }
    onProgress?.(100, steps);
    
    // Return mock data based on options
    return {
      comparisonData: generateMockComparison(options, category),
      reviews: generateMockReviews(options),
    };
  }

  try {
    // Step 1: Research
    steps[0].status = 'active';
    onProgress?.(10, [...steps]);
    
    const comparisonResponse = await callClaude(
      PROMPTS.researchAndCompare(options, category, priorities),
      true // use web search
    );
    
    steps[0].status = 'complete';
    steps[1].status = 'active';
    onProgress?.(40, [...steps]);
    
    const comparisonData = parseJsonResponse(comparisonResponse);
    
    steps[1].status = 'complete';
    steps[2].status = 'active';
    onProgress?.(60, [...steps]);
    
    // Step 2: Get reviews
    const reviewsResponse = await callClaude(PROMPTS.generateReviews(options));
    const reviewsData = parseJsonResponse(reviewsResponse);
    
    steps[2].status = 'complete';
    steps[3].status = 'active';
    onProgress?.(90, [...steps]);
    
    await delay(300);
    
    steps[3].status = 'complete';
    onProgress?.(100, [...steps]);

    return {
      comparisonData,
      reviews: reviewsData.reviews || [],
    };
  } catch (error) {
    console.error('researchAndCompare error:', error);
    throw error;
  }
}

/**
 * Generate recommendation
 */
export async function generateRecommendation(comparisonData, priorities) {
  if (CONFIG.useMock) {
    await delay(CONFIG.mockDelay);
    const winnerId = comparisonData.options[0]?.id || 'option_1';
    const altId = comparisonData.options[1]?.id || 'option_2';
    
    return {
      winner: winnerId,
      summary: `${comparisonData.options[0]?.name} показує кращі результати за більшістю критеріїв.`,
      reasoning: 'На основі порівняння характеристик, відгуків та співвідношення ціна/якість.',
      forWhom: {
        [winnerId]: 'Підійде для більшості користувачів',
        [altId]: 'Хороший альтернативний варіант',
      },
      alternative: altId,
    };
  }

  try {
    const response = await callClaude(PROMPTS.generateRecommendation(comparisonData, priorities));
    return parseJsonResponse(response);
  } catch (error) {
    console.error('generateRecommendation error:', error);
    // Fallback recommendation
    const winnerId = comparisonData.options[0]?.id;
    return {
      winner: winnerId,
      summary: 'Обидва варіанти мають свої переваги. Оберіть той, що краще відповідає вашим потребам.',
      reasoning: 'Детальне порівняння показує, що кожен варіант має сильні сторони.',
      forWhom: {},
      alternative: comparisonData.options[1]?.id,
    };
  }
}

// ============ MOCK DATA GENERATORS ============

function generateMockComparison(options, category) {
  const defaultCriteria = [
    { id: 'quality', name: 'Якість', weight: 8, description: 'Загальна якість продукту' },
    { id: 'price', name: 'Ціна', weight: 9, description: 'Співвідношення ціна/якість' },
    { id: 'features', name: 'Функціональність', weight: 7, description: 'Набір функцій' },
    { id: 'reliability', name: 'Надійність', weight: 8, description: 'Довговічність' },
    { id: 'support', name: 'Підтримка', weight: 6, description: 'Сервіс та гарантія' },
  ];

  return {
    criteria: category?.suggestedCriteria?.map((c, i) => ({
      ...c,
      weight: 10 - i,
    })) || defaultCriteria,
    options: options.map((opt, index) => ({
      ...opt,
      specs: (category?.suggestedCriteria || defaultCriteria).reduce((acc, c, i) => {
        acc[c.id] = {
          value: `Значення ${index + 1}`,
          score: Math.floor(Math.random() * 3) + 7, // 7-9
          note: 'Тестові дані',
        };
        return acc;
      }, {}),
      pros: ['Перевага 1', 'Перевага 2', 'Перевага 3'],
      cons: ['Недолік 1', 'Недолік 2'],
      priceRange: '$500 - $1000',
      whereToBuy: ['Amazon', 'Rozetka'],
    })),
  };
}

function generateMockReviews(options) {
  const sources = ['TechRadar', 'The Verge', 'GSMArena', 'Tom\'s Guide'];
  return options.flatMap((opt, index) => 
    sources.slice(0, 2).map((source, i) => ({
      source,
      rating: 4 + Math.random(),
      text: `Відмінний продукт з хорошими характеристиками. ${opt.name} рекомендую.`,
      optionId: opt.id,
    }))
  );
}

export default {
  analyzeInput,
  researchAndCompare,
  generateRecommendation,
};

const fs = require('fs');
const code = fs.readFileSync('app.js', 'utf-8');

// Mock browser globals
global.window = {};
global.document = {
  addEventListener: () => {},
  getElementById: () => null,
  querySelectorAll: () => []
};
global.sessionStorage = { getItem: () => null, setItem: () => {} };
global.localStorage = { getItem: () => null, setItem: () => {} };

eval(code);

const tests = [
  "hi",
  "hello",
  "what medicines do I have?",
  "when should I take my pills?",
  "low stock",
  "tell me about Metformin",
  "what if I miss a dose?",
  "I have severe chest pain and trouble breathing",
  "how to install on phone",
  "thank you!"
];

console.log("=========================================");
console.log("  Testing Chatbot NLP Response Engine");
console.log("=========================================\n");

let passed = 0;
for (const q of tests) {
  const reply = generateIntelligentResponse(q);
  if (!reply || reply.length < 15) {
    console.error(`✗ FAILED for "${q}"`);
  } else {
    console.log(`✓ [ANSWERED] "${q}":`);
    console.log(`   ${reply.slice(0, 110).replace(/\n/g, ' ')}...\n`);
    passed++;
  }
}

console.log(`PASSED ${passed} of ${tests.length} CHATBOT TESTS!`);

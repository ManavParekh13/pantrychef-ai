// Imported first by every test file so the app sees a deterministic env.
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-only-secret';
process.env.DATA_STORE = process.env.DATA_STORE || 'memory';
process.env.GEMINI_API_KEY = '';
process.env.OPENAI_API_KEY = '';
process.env.YOUTUBE_API_KEY = '';

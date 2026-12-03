// Vercel serverless entry: every request is rewritten here (see vercel.json)
// and handled by the compiled Express app. `npm run vercel-build` produces dist/.
module.exports = require('../dist/app.js').default;

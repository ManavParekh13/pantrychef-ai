import app from './app';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`PantryChef AI API listening on http://localhost:${PORT} (health: /api/health)`);
});

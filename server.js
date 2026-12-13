const app = require('./index');

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`ClubVault is running on http://localhost:${PORT}`);
});
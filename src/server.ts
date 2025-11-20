import app from './app';

const PORT = 3001;

app.listen(PORT, () => {
    console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
    console.log(`📄 Documentation disponible sur http://localhost:${PORT}/api-docs`);
});


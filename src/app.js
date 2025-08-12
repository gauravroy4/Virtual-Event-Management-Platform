const express = require('express');
const bodyParser = require('body-parser');
const userRoutes = require('./routes/userRoutes');
const eventRoutes = require('./routes/eventRoutes');
const participantRoutes = require('./routes/participantRoutes');

const app = express();

// Middleware
app.use(bodyParser.json());

// Only use authMiddleware in route files for protected endpoints
app.use('/api/users', userRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/participants', participantRoutes);

// Example route for health check
app.get('/api/health', (req, res) => {
    res.status(200).json({ message: 'API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
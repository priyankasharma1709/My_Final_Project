// Test script to check if routes are working
const express = require('express');
const app = express();

// Test basic route
app.get('/test', (req, res) => {
    res.json({ message: 'Test route working!' });
});

// Test image routes import
try {
    const imageRoutes = require('./routes/images');
    app.use('/api/images', imageRoutes);
    console.log('✅ Image routes imported successfully');
} catch (error) {
    console.error('❌ Error importing image routes:', error.message);
}

app.listen(3001, () => {
    console.log('Test server running on port 3001');
});

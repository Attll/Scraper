const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Mock data generator for testing
function generateMockData(product) {
    const basePrice = Math.floor(Math.random() * 50000) + 30000;

    return [
        {
            site: 'Amazon',
            name: `Apple ${product} (128 GB)`,
            price: `₹${(basePrice + 5000).toLocaleString('en-IN')}`,
            link: 'https://www.amazon.in'
        },
        {
            site: 'Flipkart',
            name: `Apple ${product} (128 GB) - Pink`,
            price: `₹${(basePrice - 1000).toLocaleString('en-IN')}`,
            link: 'https://www.flipkart.com'
        },
        {
            site: 'Snapdeal',
            name: `${product} 128GB Smartphone`,
            price: `₹${(basePrice + 2000).toLocaleString('en-IN')}`,
            link: 'https://www.snapdeal.com'
        },
        {
            site: 'JioMart',
            name: `Apple ${product} - Latest Model`,
            price: `₹${(basePrice - 500).toLocaleString('en-IN')}`,
            link: 'https://www.jiomart.com'
        }
    ];
}

app.get('/compare/:product', (req, res) => {
    const { product } = req.params;
    console.log(`Mock API - Received request for: ${product}`);

    const results = generateMockData(product);

    // Simulate network delay
    setTimeout(() => {
        res.json(results);
    }, 1000);
});

app.listen(PORT, () => {
    console.log(`Mock server running on http://localhost:${PORT}`);
    console.log('This server returns mock data for testing the UI');
});

const express = require('express');
const axios = require('axios');
const cheerio = require('cheerio');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

// Placeholder API Key and Base URL for ScraperAPI
// In a real scenario, the user would replace 'YOUR_API_KEY'
const SCRAPER_API_KEY = '4a13980bef5aadfcc7c67c9f323e909c';
const SCRAPER_BASE_URL = 'http://api.scraperapi.com';

app.get('/compare/:product', async (req, res) => {
    const { product } = req.params;
    console.log(`Received request to compare: ${product}`);
    const results = [];

    try {
        // 1. Amazon India
        // Amazon search URL pattern
        const amazonUrl = `https://www.amazon.in/s?k=${encodeURIComponent(product)}`;

        // Construct ScraperAPI URL
        // We use render=true or premium=true sometimes for Amazon, but basic might work for simple HTML
        // Construct ScraperAPI URL with render=true for better dynamic content handling
        const amazonScraperUrl = `${SCRAPER_BASE_URL}?api_key=${SCRAPER_API_KEY}&url=${encodeURIComponent(amazonUrl)}&render=true`;

        // 2. Flipkart
        const flipkartUrl = `https://www.flipkart.com/search?q=${encodeURIComponent(product)}`;
        const flipkartScraperUrl = `${SCRAPER_BASE_URL}?api_key=${SCRAPER_API_KEY}&url=${encodeURIComponent(flipkartUrl)}&render=true`;

        // 3. Snapdeal (Easier to scrape)
        const snapdealUrl = `https://www.snapdeal.com/search?keyword=${encodeURIComponent(product)}`;
        const snapdealScraperUrl = `${SCRAPER_BASE_URL}?api_key=${SCRAPER_API_KEY}&url=${encodeURIComponent(snapdealUrl)}&render=true`;

        // 4. JioMart
        const jiomartUrl = `https://www.jiomart.com/search/${encodeURIComponent(product)}`;
        const jiomartScraperUrl = `${SCRAPER_BASE_URL}?api_key=${SCRAPER_API_KEY}&url=${encodeURIComponent(jiomartUrl)}&render=true`;

        console.log('Fetching from Amazon, Flipkart, Snapdeal, and JioMart...');

        // Fetch all in parallel with a timeout of 25 seconds
        const axiosConfig = { timeout: 25000 };
        const [amazonRes, flipkartRes, snapdealRes, jiomartRes] = await Promise.allSettled([
            axios.get(amazonScraperUrl, axiosConfig),
            axios.get(flipkartScraperUrl, axiosConfig),
            axios.get(snapdealScraperUrl, axiosConfig),
            axios.get(jiomartScraperUrl, axiosConfig)
        ]);

        // Helper function to process results
        const processResult = (res, siteName, selectorFn) => {
            let siteFound = false;
            if (res.status === 'fulfilled') {
                const html = res.value.data;
                console.log(`${siteName} HTML length: ${html.length}`);
                require('fs').writeFileSync(`${siteName.toLowerCase()}_debug.html`, html);
                const $ = cheerio.load(html);

                selectorFn($, (item) => {
                    if (!siteFound) {
                        console.log(`${siteName} - Found product:`, item.name.substring(0, 50));
                        results.push(item);
                        siteFound = true;
                    }
                });

                if (!siteFound) {
                    console.log(`${siteName} - No products found with current selectors`);
                }
            } else {
                console.error(`${siteName} fetch failed`, res.reason);
            }

            if (!siteFound) {
                results.push({
                    site: siteName,
                    name: 'No results found',
                    price: '-',
                    link: '#'
                });
            }
        };

        // Process Amazon
        processResult(amazonRes, 'Amazon', ($, callback) => {
            // Updated selector: Amazon uses data-component-type="s-search-result" for product containers
            $('div[data-component-type="s-search-result"]').each((i, el) => {
                const name = $(el).find('h2 span').first().text().trim();
                const price = $(el).find('.a-price .a-offscreen').first().text().trim();
                const linkRel = $(el).find('a.a-link-normal').first().attr('href');
                if (name && price && linkRel && !name.includes("Sponsored")) {
                    callback({ site: 'Amazon', name, price, link: linkRel.startsWith('http') ? linkRel : `https://www.amazon.in${linkRel}` });
                }
            });
        });

        // Process Flipkart
        processResult(flipkartRes, 'Flipkart', ($, callback) => {
            // Updated selectors: Flipkart uses .RG5Slk for name and .hZ3P6w for price
            $('div[data-id]').each((i, el) => {
                const name = $(el).find('.RG5Slk').first().text().trim();
                const price = $(el).find('.hZ3P6w').first().text().trim();
                const linkRel = $(el).find('a').first().attr('href');
                if (name && price && linkRel) {
                    callback({ site: 'Flipkart', name, price, link: linkRel.startsWith('http') ? linkRel : `https://www.flipkart.com${linkRel}` });
                }
            });
        });

        // Process Snapdeal
        processResult(snapdealRes, 'Snapdeal', ($, callback) => {
            $('.product-tuple-listing').each((i, el) => {
                const name = $(el).find('.product-title').text().trim();
                const price = $(el).find('.product-price').text().trim();
                const linkRel = $(el).find('a.dp-widget-link').attr('href');
                if (name && price && linkRel) {
                    callback({ site: 'Snapdeal', name, price, link: linkRel });
                }
            });
        });

        // Process JioMart
        processResult(jiomartRes, 'JioMart', ($, callback) => {
            $('.ais-Hits-item, .plp-card-wrapper, div[data-testid="product-card"]').each((i, el) => {
                const name = $(el).find('.plp-card-details-name, .cls-get-name, div[data-testid="product-name"]').text().trim();
                const price = $(el).find('.plp-card-details-price, .cls-get-price, div[data-testid="product-price"]').text().trim();
                const linkRel = $(el).find('a').attr('href');
                if (name && price && linkRel) {
                    callback({ site: 'JioMart', name, price, link: linkRel.startsWith('http') ? linkRel : `https://www.jiomart.com${linkRel}` });
                }
            });
        });

        console.log(`Scraping finished. Found ${results.length} results.`);
        res.json(results);

    } catch (error) {
        console.error('Scraping error details:', error.message);
        if (error.response) {
            console.error('Error response status:', error.response.status);
            console.error('Error response data:', error.response.data);
        }
        res.status(500).json({ error: 'Failed to fetch data' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

const fs = require('fs');
const cheerio = require('cheerio');

// Analyze Amazon HTML
console.log('=== ANALYZING AMAZON ===');
const amazonHtml = fs.readFileSync('amazon_debug.html', 'utf8');
const $amazon = cheerio.load(amazonHtml);

console.log('Total elements:', $amazon('*').length);
console.log('Divs with data-component-type:', $amazon('div[data-component-type]').length);
console.log('Divs with data-asin:', $amazon('div[data-asin]').length);
console.log('Elements with "s-result":', $amazon('[class*="s-result"]').length);

// Try to find product containers
const productContainers = $amazon('div[data-component-type="s-search-result"]');
console.log('\nProduct containers found:', productContainers.length);

if (productContainers.length > 0) {
    const first = productContainers.first();
    console.log('\nFirst product HTML sample (first 500 chars):');
    console.log(first.html().substring(0, 500));

    // Try to find product name
    console.log('\nTrying to find product name in first item:');
    console.log('h2 text:', first.find('h2').text().trim().substring(0, 100));
    console.log('span.a-text-normal:', first.find('span.a-text-normal').first().text().trim().substring(0, 100));

    // Try to find price
    console.log('\nTrying to find price in first item:');
    console.log('.a-price-whole:', first.find('.a-price-whole').first().text().trim());
    console.log('.a-price span:', first.find('.a-price span').first().text().trim());
}

// Analyze Flipkart HTML
console.log('\n\n=== ANALYZING FLIPKART ===');
const flipkartHtml = fs.readFileSync('flipkart_debug.html', 'utf8');
const $flipkart = cheerio.load(flipkartHtml);

console.log('Total elements:', $flipkart('*').length);
console.log('Divs with data-id:', $flipkart('div[data-id]').length);
console.log('Divs with class containing "product":', $flipkart('div[class*="product"]').length);

// Look for common Flipkart patterns
console.log('Elements with CGtC98:', $flipkart('[class*="CGtC98"]').length);
console.log('Elements with yKfJKb:', $flipkart('[class*="yKfJKb"]').length);
console.log('Elements with tUxRFH:', $flipkart('[class*="tUxRFH"]').length);

// Try to find any anchor tags (product links)
const links = $flipkart('a[href*="/p/"]');
console.log('\nProduct links found:', links.length);
if (links.length > 0) {
    console.log('First link href:', links.first().attr('href'));
    console.log('First link parent classes:', links.first().parent().attr('class'));
}

// Analyze JioMart HTML
console.log('\n\n=== ANALYZING JIOMART ===');
const jiomartHtml = fs.readFileSync('jiomart_debug.html', 'utf8');
const $jiomart = cheerio.load(jiomartHtml);

console.log('Total elements:', $jiomart('*').length);
console.log('Elements with data-testid:', $jiomart('[data-testid]').length);
console.log('Elements with class containing "card":', $jiomart('[class*="card"]').length);
console.log('Elements with class containing "product":', $jiomart('[class*="product"]').length);

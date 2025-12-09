const fs = require('fs');
const cheerio = require('cheerio');

// ========== FLIPKART DETAILED ==========
console.log('=== FLIPKART DETAILED ANALYSIS ===\n');
const flipkartHtml = fs.readFileSync('flipkart_debug.html', 'utf8');
const $ = cheerio.load(flipkartHtml);

const products = $('div[data-id]');
console.log(`Total products found: ${products.length}\n`);

// Analyze first 3 products
products.slice(0, 3).each((index, el) => {
    console.log(`\n--- PRODUCT ${index + 1} ---`);
    const product = $(el);

    // Find all classes in this product
    const allDivs = product.find('div');
    const classMap = {};

    allDivs.each((i, div) => {
        const className = $(div).attr('class');
        const text = $(div).text().trim();

        if (className && text && text.length > 5 && text.length < 100) {
            if (!classMap[className]) {
                classMap[className] = text;
            }
        }
    });

    console.log('Class to Text mapping:');
    Object.entries(classMap).forEach(([cls, txt]) => {
        console.log(`  .${cls.split(' ')[0]}: ${txt.substring(0, 60)}`);
    });

    // Look for specific patterns
    const link = product.find('a').first().attr('href');
    const img = product.find('img').first().attr('alt');

    console.log(`\nLink: ${link ? link.substring(0, 80) : 'none'}`);
    console.log(`Image alt: ${img ? img.substring(0, 60) : 'none'}`);
});

// Find common class patterns
console.log('\n\n=== COMMON CLASS PATTERNS ===');
const allClasses = new Set();
products.find('div[class]').each((i, el) => {
    const classes = $(el).attr('class').split(' ');
    classes.forEach(c => allClasses.add(c));
});

console.log('Unique classes:', Array.from(allClasses).slice(0, 30));

// Try to find price specifically
console.log('\n=== LOOKING FOR PRICES ===');
products.slice(0, 2).each((index, el) => {
    console.log(`\nProduct ${index + 1}:`);
    const product = $(el);

    // Look for rupee symbol or common price patterns
    const textWithRupee = product.find('*').filter((i, elem) => {
        const text = $(elem).text().trim();
        return text.includes('₹') && text.length < 30;
    });

    textWithRupee.each((i, elem) => {
        if (i < 5) {
            const className = $(elem).attr('class');
            const text = $(elem).text().trim();
            console.log(`  .${className ? className.split(' ')[0] : 'no-class'}: ${text}`);
        }
    });
});

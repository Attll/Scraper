const fs = require('fs');
const cheerio = require('cheerio');

// ========== AMAZON ==========
console.log('=== AMAZON SELECTORS ===');
const amazonHtml = fs.readFileSync('amazon_debug.html', 'utf8');
const $a = cheerio.load(amazonHtml);

const amazonProducts = $a('div[data-component-type="s-search-result"]');
console.log(`Found ${amazonProducts.length} Amazon products\n`);

if (amazonProducts.length > 0) {
    const first = amazonProducts.first();

    // Find name
    const name1 = first.find('h2 span').text().trim();
    const name2 = first.find('h2 a span').text().trim();
    const name3 = first.find('span.a-size-medium').text().trim();

    console.log('Product Name Options:');
    console.log('  h2 span:', name1.substring(0, 60));
    console.log('  h2 a span:', name2.substring(0, 60));
    console.log('  span.a-size-medium:', name3.substring(0, 60));

    // Find price
    const price1 = first.find('.a-price-whole').first().text().trim();
    const price2 = first.find('.a-price .a-offscreen').first().text().trim();
    const price3 = first.find('span.a-price span.a-offscreen').first().text().trim();

    console.log('\nPrice Options:');
    console.log('  .a-price-whole:', price1);
    console.log('  .a-price .a-offscreen:', price2);
    console.log('  span.a-price span.a-offscreen:', price3);

    // Find link
    const link1 = first.find('h2 a').attr('href');
    const link2 = first.find('a.a-link-normal').first().attr('href');

    console.log('\nLink Options:');
    console.log('  h2 a:', link1 ? link1.substring(0, 50) : 'none');
    console.log('  a.a-link-normal:', link2 ? link2.substring(0, 50) : 'none');
}

// ========== FLIPKART ==========
console.log('\n\n=== FLIPKART SELECTORS ===');
const flipkartHtml = fs.readFileSync('flipkart_debug.html', 'utf8');
const $f = cheerio.load(flipkartHtml);

// Try different approaches
const flipkartDivs = $f('div[data-id]');
console.log(`Found ${flipkartDivs.length} divs with data-id\n`);

if (flipkartDivs.length > 0) {
    const first = flipkartDivs.first();

    // Get all classes in this div
    console.log('First product HTML structure:');
    console.log(first.html().substring(0, 800));

    // Try to find name
    const allText = first.find('div, a').map((i, el) => $f(el).text().trim()).get();
    const meaningfulText = allText.filter(t => t.length > 10 && t.length < 200);

    console.log('\n\nMeaningful text in first product:');
    meaningfulText.slice(0, 5).forEach((t, i) => console.log(`  ${i + 1}. ${t.substring(0, 80)}`));
}

// Another approach - find product links
const flipkartLinks = $f('a[href*="/p/"]');
console.log(`\n\nFound ${flipkartLinks.length} product links`);

if (flipkartLinks.length > 0) {
    const firstLink = flipkartLinks.first();
    const container = firstLink.closest('div[data-id]');

    console.log('\nProduct container classes:', container.attr('class'));

    // Find name in this container
    const nameSelectors = [
        container.find('div.KzDlHZ').text().trim(),
        container.find('div.VU-ZEz').text().trim(),
        container.find('a div').first().text().trim(),
        container.find('div[class*="text"]').first().text().trim(),
    ];

    console.log('\nName attempts:');
    nameSelectors.forEach((name, i) => {
        if (name) console.log(`  ${i + 1}. ${name.substring(0, 60)}`);
    });

    // Find price
    const priceSelectors = [
        container.find('div.Nx9bqj').text().trim(),
        container.find('div[class*="price"]').first().text().trim(),
        container.find('div.hl05eU').text().trim(),
    ];

    console.log('\nPrice attempts:');
    priceSelectors.forEach((price, i) => {
        if (price) console.log(`  ${i + 1}. ${price}`);
    });
}

// ========== JIOMART ==========
console.log('\n\n=== JIOMART SELECTORS ===');
const jiomartHtml = fs.readFileSync('jiomart_debug.html', 'utf8');
const $j = cheerio.load(jiomartHtml);

console.log('Total elements:', $j('*').length);
console.log('Page title:', $j('title').text());

// Look for product containers
const jiomartProducts = $j('div[class*="product"], div[class*="item"], article, li[class*="product"]');
console.log(`\nFound ${jiomartProducts.length} potential product containers`);

// Check if it's a fully rendered page
const scripts = $j('script[type="application/json"]');
console.log('JSON scripts:', scripts.length);

if (scripts.length > 0) {
    console.log('\nJioMart might be using client-side rendering. Checking for JSON data...');
    const jsonContent = scripts.first().html();
    if (jsonContent && jsonContent.includes('iphone')) {
        console.log('Found iPhone data in JSON!');
    }
}

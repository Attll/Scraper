const fs = require('fs');
const cheerio = require('cheerio');

console.log('=== TESTING UPDATED SELECTORS ===\n');

// Test Amazon
const amazonHtml = fs.readFileSync('amazon_debug.html', 'utf8');
const $amazon = cheerio.load(amazonHtml);

let amazonFound = false;
$amazon('div[data-component-type="s-search-result"]').each((i, el) => {
    if (!amazonFound && i < 3) {
        const name = $amazon(el).find('h2 span').first().text().trim();
        const price = $amazon(el).find('.a-price .a-offscreen').first().text().trim();
        const linkRel = $amazon(el).find('a.a-link-normal').first().attr('href');

        if (name && price && linkRel) {
            console.log(`Amazon Product ${i + 1}:`);
            console.log(`  Name: ${name.substring(0, 60)}...`);
            console.log(`  Price: ${price}`);
            console.log(`  Link: ${linkRel.substring(0, 50)}...`);
            console.log('  ✅ SUCCESS\n');
            amazonFound = true;
        }
    }
});

if (!amazonFound) {
    console.log('❌ Amazon: No products found\n');
}

// Test Flipkart
const flipkartHtml = fs.readFileSync('flipkart_debug.html', 'utf8');
const $flipkart = cheerio.load(flipkartHtml);

let flipkartFound = false;
$flipkart('div[data-id]').each((i, el) => {
    if (!flipkartFound && i < 3) {
        const name = $flipkart(el).find('.RG5Slk').first().text().trim();
        const price = $flipkart(el).find('.hZ3P6w').first().text().trim();
        const linkRel = $flipkart(el).find('a').first().attr('href');

        if (name && price && linkRel) {
            console.log(`Flipkart Product ${i + 1}:`);
            console.log(`  Name: ${name.substring(0, 60)}...`);
            console.log(`  Price: ${price}`);
            console.log(`  Link: ${linkRel.substring(0, 50)}...`);
            console.log('  ✅ SUCCESS\n');
            flipkartFound = true;
        }
    }
});

if (!flipkartFound) {
    console.log('❌ Flipkart: No products found\n');
}

console.log('\n=== SUMMARY ===');
console.log(`Amazon: ${amazonFound ? '✅ WORKING' : '❌ NOT WORKING'}`);
console.log(`Flipkart: ${flipkartFound ? '✅ WORKING' : '❌ NOT WORKING'}`);

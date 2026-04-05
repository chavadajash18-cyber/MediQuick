import fs from 'fs';
import https from 'https';

const DATA_FILE = 'data.json';

// Simple fetch wrapper since native fetch is available in Node 18+
async function getBingImage(query) {
    const url = `https://www.bing.com/images/search?q=${encodeURIComponent(query + ' medicine india')}`;
    try {
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
        });
        const html = await response.text();
        // Bing stores direct URLs in the "murl" JSON property within class="iusc"
        const match = html.match(/"murl":"([^"]+)"/);
        if (match && match[1]) {
            return match[1];
        }
        return null;
    } catch (err) {
        console.error(`Error fetching image for ${query}:`, err.message);
        return null;
    }
}

async function main() {
    console.log('Reading data.json...');
    let db = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    // We only scrape the first 48 items to keep it fast and prevent rate-limiting
    const limit = 48;
    console.log(`Scraping real images for the top ${limit} medicines...`);
    
    for (let i = 0; i < limit && i < db.medicines.length; i++) {
        const med = db.medicines[i];
        if (!med.image_url || med.image_url.includes('ui-avatars')) {
            const imgUrl = await getBingImage(med.name);
            if (imgUrl) {
                med.image_url = imgUrl;
                console.log(`[Success] Found image for ${med.name}`);
            } else {
                console.log(`[Failed] No image found for ${med.name}`);
            }
            // Add a small delay to avoid being blocked by Bing
            await new Promise(r => setTimeout(r, 500));
        }
    }
    
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
    console.log('Successfully updated data.json with real images!');
}

main();

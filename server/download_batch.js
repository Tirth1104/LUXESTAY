const fs = require('fs');
const https = require('https');
const path = require('path');

const COUNTRIES = [
    'France', 'Italy', 'Japan', 'Greece', 'UAE', 'Maldives', 'Thailand', 'Australia', 'Brazil', 'Mexico'
];

const IMAGES_PER_COUNTRY = 6;
const OUTPUT_DIR = path.join(__dirname, '../client/public/images/gen');

if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

const getWithRedirects = (url, callback) => {
    https.get(url, (response) => {
        if (response.statusCode === 301 || response.statusCode === 302 || response.statusCode === 307) {
            // Follow redirect
            const newUrl = response.headers.location;
            // console.log(`  Redirecting to: ${newUrl}`);
            getWithRedirects(newUrl, callback);
        } else {
            callback(response);
        }
    }).on('error', (err) => {
        console.error(`Request Error: ${err.message}`);
    });
};

const downloadImage = (url, filepath) => {
    return new Promise((resolve, reject) => {
        const file = fs.createWriteStream(filepath);
        getWithRedirects(url, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`Failed to load image, status code: ${response.statusCode}`));
                return;
            }
            response.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve();
            });
        });
    });
};

const runBatch = async () => {
    console.log(`Starting ROBUST Batch Download of ${COUNTRIES.length * IMAGES_PER_COUNTRY} images...`);

    let successCount = 0;

    for (const country of COUNTRIES) {
        console.log(`Processing ${country}...`);

        for (let i = 1; i <= IMAGES_PER_COUNTRY; i++) {
            const seed = Math.floor(Math.random() * 999999);
            let promptType = '';
            if (i === 1) promptType = 'luxury hotel bedroom interior';
            else if (i === 2) promptType = 'luxury hotel balcony view';
            else if (i === 3) promptType = 'luxury hotel infinity pool';
            else if (i === 4) promptType = 'luxury resort exterior architecture';
            else if (i === 5) promptType = 'luxury hotel lobby lounge';
            else promptType = 'luxury hotel bathroom spa';

            const prompt = `photorealistic ${promptType} in ${country}, 4k, architectural photography, highly detailed, no people`;
            const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=768&nologo=true&seed=${seed}`;

            const filename = `${country}_${i}.jpg`;
            const filepath = path.join(OUTPUT_DIR, filename);

            try {
                await downloadImage(url, filepath);
                process.stdout.write('.'); // Progress dot
                successCount++;
            } catch (err) {
                console.error(`  Failed ${filename}: ${err.message}`);
            }
        }
        console.log(''); // Newline
    }

    console.log(`Batch Complete. Downloaded ${successCount} images locally.`);
};

runBatch();

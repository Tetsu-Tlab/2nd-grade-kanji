
const fs = require('fs');
const https = require('https');

const url = 'https://raw.githubusercontent.com/davidluzgouveia/kanji-data/master/kanji-kyouiku.json';

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        const kanjiData = JSON.parse(data);
        const grade2Kanji = {};
        
        for (const [char, info] of Object.entries(kanjiData)) {
            if (info.grade === 2) {
                grade2Kanji[char] = {
                    readings_on: info.readings_on,
                    readings_kun: info.readings_kun,
                    meanings: info.meanings,
                    strokes: info.strokes
                };
            }
        }
        
        // Ensure we have exactly 160 characters
        const count = Object.keys(grade2Kanji).length;
        console.log(`Found ${count} grade 2 kanji.`);
        
        if (count === 160) {
            fs.writeFileSync('src/data/kanji-grade2.json', JSON.stringify(grade2Kanji, null, 2));
            console.log('Saved to src/data/kanji-grade2.json');
        } else {
            console.error('Error: Expected 160 kanji, but found ' + count);
            // Save anyway for debugging or provide fallback
             fs.writeFileSync('src/data/kanji-grade2.json', JSON.stringify(grade2Kanji, null, 2));
        }
    });
}).on('error', (err) => {
    console.error('Error fetching data:', err.message);
});

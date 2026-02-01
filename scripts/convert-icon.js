import pngToIco from 'png-to-ico';
import fs from 'fs';

const inputPath = './src/assets/smart_memo.png';
const outputPath = './build/icon.ico';

pngToIco(inputPath)
    .then(buf => {
        fs.writeFileSync(outputPath, buf);
        console.log('✓ ICO file created successfully at:', outputPath);
    })
    .catch(err => {
        console.error('Error creating ICO:', err);
        process.exit(1);
    });

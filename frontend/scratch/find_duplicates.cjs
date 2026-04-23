
const fs = require('fs');
const content = fs.readFileSync('c:/Users/Vinit/OneDrive/Desktop/Projects/KrishiAi/frontend/src/lib/translations.ts', 'utf8');

const baseTranslationsMatch = content.match(/export const baseTranslations: Record<string, string> = \{([\s\S]*?)\};/);
if (baseTranslationsMatch) {
    const keys = [];
    const lines = baseTranslationsMatch[1].split('\n');
    lines.forEach((line, index) => {
        const match = line.match(/^\s*(\w+):/);
        if (match) {
            const key = match[1];
            if (keys.includes(key)) {
                console.log(`Duplicate key found: ${key} at relative line ${index}`);
            }
            keys.push(key);
        }
    });
} else {
    console.log("Could not find baseTranslations object");
}

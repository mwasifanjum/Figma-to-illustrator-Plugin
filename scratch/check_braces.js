
const fs = require('fs');
const content = fs.readFileSync('e:/01-Gdrive/Documents/Antigravity/Figma-to-illustrator-Plugin/figma-plugin/code.js', 'utf8');

let balance = 0;
let lines = content.split('\n');
for (let i = 0; i < lines.length; i++) {
    let line = lines[i];
    for (let char of line) {
        if (char === '{') balance++;
        if (char === '}') balance--;
    }
    if (balance < 0) {
        console.log(`Balance dropped below 0 at line ${i + 1}: ${line}`);
        break;
    }
}
console.log(`Final balance: ${balance}`);

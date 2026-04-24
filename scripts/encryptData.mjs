import CryptoJS from 'crypto-js';
import fs from 'fs';
import path from 'path';

const SECRET_KEY = 'phenomena-secret-key-123'; // In a real scenario, this would be an env var

const dataPath = path.resolve('src/data/phenomenaData.json');
const outputPath = path.resolve('src/data/encryptedData.ts');

const rawData = fs.readFileSync(dataPath, 'utf8');
const encrypted = CryptoJS.AES.encrypt(rawData, SECRET_KEY).toString();

const outputContent = `// This file is auto-generated. Do not edit manually.
export const ENCRYPTED_DATA = "${encrypted}";
`;

fs.writeFileSync(outputPath, outputContent);
console.log('Data encrypted successfully to src/data/encryptedData.ts');

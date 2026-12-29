// Günlük cümleleri çevirip yan yana basar: npm run try  |  node test/try.js "kendi cümlem"
import fs from 'node:fs';
import { motorOlustur } from '../js/engine.js';

const sozluk = JSON.parse(fs.readFileSync(new URL('../data/dictionary.json', import.meta.url), 'utf8'));
const motor = motorOlustur(sozluk);
const cumleler = process.argv.length > 2 ? process.argv.slice(2)
  : fs.readFileSync(new URL('./sentences.txt', import.meta.url), 'utf8').split(/\r?\n/).filter(Boolean);
for (const c of cumleler) console.log(`${c}\n  → ${motor.cevir(c)}`);

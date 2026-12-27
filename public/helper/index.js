/* Hands the stored answers to app.js, so most questions are answered without leaving the phone. */
import { local } from './answer.js';
import { LIBRARY } from './library.js';

window.helper = { local, topics: [...new Set(LIBRARY.map(e => e.topic))].map(t => [t, LIBRARY.filter(e => e.topic === t).map(e => e.question)]) };
window.dispatchEvent(new Event('helper-ready'));

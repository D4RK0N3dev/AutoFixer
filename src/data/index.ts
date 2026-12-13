import garageJson from './garage.json';
import { parseGarage, parseQuestions, parseTips } from './parse';
import questionsJson from './questions.json';
import tipsJson from './tips.json';

export const garage = parseGarage(garageJson);
export const questions = parseQuestions(questionsJson);
export const tips = parseTips(tipsJson);

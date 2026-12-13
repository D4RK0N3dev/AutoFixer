import garageJson from './garage.json';
import { parseGarage, parseTips } from './parse';
import tipsJson from './tips.json';

export const garage = parseGarage(garageJson);
export const tips = parseTips(tipsJson);

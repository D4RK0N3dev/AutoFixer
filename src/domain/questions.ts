import type { EvaluatedItem, Question } from './types';

/**
 * Questions about this car, most urgent item first. Questions about items the
 * car does not have are dropped, general ones stay at the end.
 */
export function getQuestionsFor(
  questions: readonly Question[],
  byUrgency: readonly EvaluatedItem[],
): Question[] {
  const aboutItems = byUrgency.flatMap(({ item }) =>
    questions.filter((question) => question.serviceItemId === item.id),
  );
  return [...aboutItems, ...questions.filter((question) => question.serviceItemId === null)];
}

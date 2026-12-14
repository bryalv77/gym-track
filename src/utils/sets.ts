/** Set marks share the completions table under `<assignmentId>#<set>`. */
export const setKey = (assignmentId: string, set: number) => `${assignmentId}#${set}`;

/** Writes needed to flip one set. The exercise is either complete (its own id, no
 *  set marks) or partial (set marks only). New marks come first, so a failed
 *  request never loses progress. */
export function setChanges(
  assignmentId: string,
  total: number,
  exerciseDone: boolean,
  isMarked: (key: string) => boolean,
  set: number,
): Array<[key: string, done: boolean]> {
  const all = Array.from({ length: total }, (_, i) => i + 1);
  const checked = all.filter((n) => exerciseDone || isMarked(setKey(assignmentId, n)));
  const next = checked.includes(set) ? checked.filter((n) => n !== set) : [...checked, set];
  if (next.length === total) {
    return [
      [assignmentId, true],
      ...checked.map((n): [string, boolean] => [setKey(assignmentId, n), false]),
    ];
  }
  if (exerciseDone) {
    return [
      ...next.map((n): [string, boolean] => [setKey(assignmentId, n), true]),
      [assignmentId, false],
    ];
  }
  return [[setKey(assignmentId, set), next.includes(set)]];
}

/** Follow canonical practice stages, including optional junior lessons and archived grade-2 banks.
 *  The released catalog is separately projected through CorexGradeSounds.releasedGrade.
 */
export function gradeSoundMappings(sounds) {
  const assignments = new Map();
  let profiles = 0;
  for (let grade = 0; grade <= 4; grade++) {
    for (const category of Object.keys(sounds.categories)) {
      for (const stage of sounds.practiceStages(grade, category)) {
        const profile = sounds.profile(grade, category, stage);
        const codes = profile.objectiveCodes.join(',') || 'mapping pending';
        const mapping = `grade=${grade}; table=${profile.table}; strand=listening; category=${category}; stage=${stage}; codes=${codes}`;
        for (const item of profile.items) {
          if (!assignments.has(item.audio)) assignments.set(item.audio, []);
          assignments.get(item.audio).push(mapping);
        }
        profiles++;
      }
    }
  }
  return { assignments, profiles };
}

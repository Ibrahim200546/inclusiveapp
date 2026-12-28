/** The one menu: class, module and all of its tasks on a single screen. */
export const menuScreen = 'curriculumCatalog';

// Exercises, links and native apps still name the menus the platform used to have.
const formerMenus = new Set(['homeScreen', 'levelsScreen', 'grade0Menu', 'grade1Menu', 'grade2Menu', 'grade3Menu', 'grade4Menu',
  'grade0SoundsMenu', 'grade0VoiceMenu', 'grade0DauyspenmMenu', 'grade0DauysShakMenu', 'grade0TynysByMenu', 'sentenceModuleScreen', 'learningHubScreen']);
export const isFormerMenu = (screen: string) => formerMenus.has(screen);
export const resolveScreen = (screen: string) => isFormerMenu(screen) ? menuScreen : screen;

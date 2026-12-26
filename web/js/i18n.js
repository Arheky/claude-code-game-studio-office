// Turkish or English, chosen once at install time. The page reads it from <html lang>, which the server sets;
// Node reads the file the installer wrote.
function chosen() {
  if (globalThis.document) return document.documentElement.lang;
  const env = globalThis.process?.env;
  if (!env) return 'tr';
  if (env.STUDIO_OFFICE_LANG) return env.STUDIO_OFFICE_LANG;
  if (env.NODE_TEST_CONTEXT) return 'tr'; // the tests expect one language on every machine
  try {
    const [fs, os, path] = ['node:fs', 'node:os', 'node:path'].map(m => process.getBuiltinModule(m));
    const dir = env.STUDIO_OFFICE_DIR || path.join(os.homedir(), '.claude', 'studyo-ofisi');
    return fs.readFileSync(path.join(dir, 'lang'), 'utf8').trim();
  } catch { return 'tr'; }
}

export const LANG = chosen() === 'en' ? 'en' : 'tr';
export const LOCALE = LANG === 'en' ? 'en-GB' : 'tr-TR';
export const L = (tr, en) => LANG === 'en' ? en : tr;

// Static page text carries its English beside it: data-en, data-en-title, data-en-aria-label, data-en-placeholder.
if (globalThis.document && LANG === 'en') {
  for (const e of document.querySelectorAll('[data-en]')) e.textContent = e.dataset.en;
  for (const name of ['title', 'aria-label', 'placeholder']) {
    for (const e of document.querySelectorAll(`[data-en-${name}]`)) e.setAttribute(name, e.getAttribute(`data-en-${name}`));
  }
}

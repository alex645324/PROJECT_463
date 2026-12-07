import { readFileSync, writeFileSync } from 'node:fs';

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8');
const sources = ['algorithms', 'scenarios', 'app'].map(name =>
  read(`./dist/${name}.mjs`).replace(/^import .*;\n/gm, '').replace(/^export /gm, ''));

const html = read('./dist/index.html')
  .replace('<link rel="stylesheet" href="./style.css">', () => `<style>\n${read('./dist/style.css')}</style>`)
  .replace('<script type="module" src="./app.mjs"></script>', () =>
    `<script type="module">\n${sources.join('\n')}\n</script>`);

writeFileSync(new URL('./Clinic Access Planner.html', import.meta.url), html);

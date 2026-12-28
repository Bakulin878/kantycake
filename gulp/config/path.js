import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const projectRoot = fileURLToPath(new URL('../..', import.meta.url));
export const distDirectory = join(projectRoot, 'dist');
export const docsDirectory = join(projectRoot, 'docs');
export const previewDirectory = join(projectRoot, '.gulp-preview');

export const source = {
  html: 'src/*.html',
  scss: 'src/scss/*.scss',
  scripts: 'src/js/*.js',
  assets: 'src/assets/**/*',
};

export const watchedFiles = [source.html, 'src/scss/**/*.scss', source.scripts, source.assets];

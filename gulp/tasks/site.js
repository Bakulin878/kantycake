import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import gulp from 'gulp';
import gulpSass from 'gulp-sass';
import * as dartSass from 'sass';
import { projectRoot, source } from '../config/path.js';

const sass = gulpSass(dartSass);
const copyOptions = { cwd: projectRoot, encoding: false };

export function assembleSite(directory, { production = false } = {}) {
  function copyHtml() {
    return gulp.src(source.html, copyOptions).pipe(gulp.dest(directory));
  }

  function compileStyles() {
    return gulp.src([source.scss, '!src/scss/_*.scss'], {
      cwd: projectRoot,
      sourcemaps: !production,
    })
      .pipe(sass({ style: production ? 'compressed' : 'expanded' }))
      .pipe(gulp.dest(join(directory, 'css'), { sourcemaps: !production }));
  }

  function copyScripts() {
    return gulp.src(source.scripts, copyOptions).pipe(gulp.dest(join(directory, 'js')));
  }

  function copyAssets() {
    return gulp.src(source.assets, { ...copyOptions, base: 'src', dot: true })
      .pipe(gulp.dest(directory));
  }

  async function versionStorefrontScripts() {
    const indexPath = join(directory, 'index.html');
    const html = await readFile(indexPath, 'utf8');
    const scriptSource = /(<script\b[^>]*\bsrc=")(js\/[\w-]+\.js)"/g;
    const files = [...html.matchAll(scriptSource)].map(([, , path]) => readFile(join(directory, path)));

    // Load the HTML and its scripts as one release when a browser has cached an earlier build.
    const hash = createHash('sha256').update(html);
    for (const script of await Promise.all(files)) hash.update(script);
    const version = hash.digest('hex').slice(0, 16);
    await writeFile(indexPath, html.replace(scriptSource, `$1$2?v=${version}"`));
  }

  return gulp.series(gulp.parallel(copyHtml, compileStyles, copyScripts, copyAssets), versionStorefrontScripts);
}

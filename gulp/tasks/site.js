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

  return gulp.parallel(copyHtml, compileStyles, copyScripts, copyAssets);
}

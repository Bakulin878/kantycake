import { cp, lstat, realpath, rm, writeFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import gulp from 'gulp';
import gulpZip from 'gulp-zip';
import { distDirectory, docsDirectory, previewDirectory, projectRoot } from '../config/path.js';

async function removeOutputDirectory(directory) {
  if (![distDirectory, docsDirectory, previewDirectory].includes(directory)) {
    throw new Error(`Unexpected build output path: ${directory}`);
  }

  let directoryInfo;
  try {
    directoryInfo = await lstat(directory);
  } catch (error) {
    if (error.code === 'ENOENT') return;
    throw error;
  }

  const expectedPath = join(await realpath(projectRoot), basename(directory));
  if (!directoryInfo.isDirectory() || await realpath(directory) !== expectedPath) {
    throw new Error(`Build output must be a directory inside the project: ${directory}`);
  }
  await rm(directory, { recursive: true, force: true });
}

export function cleanDist() {
  return removeOutputDirectory(distDirectory);
}

export function cleanPreview() {
  return removeOutputDirectory(previewDirectory);
}

export function archiveDist() {
  return gulp.src('**/*', { cwd: distDirectory, dot: true, encoding: false })
    .pipe(gulpZip('KantyCake.zip'))
    .pipe(gulp.dest(projectRoot));
}

export async function publishPages() {
  await removeOutputDirectory(docsDirectory);
  await cp(distDirectory, docsDirectory, { recursive: true });
  await writeFile(join(docsDirectory, '.nojekyll'), '');
}

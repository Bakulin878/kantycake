import gulp from 'gulp';
import { distDirectory, previewDirectory, projectRoot, watchedFiles } from './gulp/config/path.js';
import { archiveDist, cleanDist, cleanPreview, publishPages } from './gulp/tasks/output.js';
import { reload, serve } from './gulp/tasks/server.js';
import { assembleSite } from './gulp/tasks/site.js';

export const build = gulp.series(cleanDist, assembleSite(distDirectory, { production: true }));
export const zip = gulp.series(build, archiveDist);
export const pages = gulp.series(build, publishPages);

const buildPreview = gulp.series(cleanPreview, assembleSite(previewDirectory));

function watchSources(done) {
  gulp.watch(watchedFiles, { cwd: projectRoot }, gulp.series(buildPreview, reload));
  done();
}

export const dev = gulp.series(buildPreview, serve, watchSources);
export default dev;

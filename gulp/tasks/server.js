import browserSync from 'browser-sync';
import { previewDirectory } from '../config/path.js';

const browser = browserSync.create();

export function serve(done) {
  browser.init({
    server: { baseDir: previewDirectory, routes: { '/kantycake': previewDirectory } },
    listen: '127.0.0.1',
    port: 3000,
    open: false,
    online: false,
    ui: false,
    notify: false,
    ghostMode: false,
  }, done);
}

export function reload(done) {
  browser.reload();
  done();
}

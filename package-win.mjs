import { packager } from '@electron/packager';

const paths = await packager({
  dir: '.', name: 'PADU', platform: 'win32', arch: 'x64',
  out: 'release', overwrite: true, asar: true, prune: false,
  ignore: /^\/(?!(dist(\/|$)|desktop\.cjs$|preload\.cjs$|package\.json$))/,
});
console.log(paths);

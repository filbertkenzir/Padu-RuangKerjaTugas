import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import { icons } from '@iconify-json/solar';

const symbols = {
  home: 'home-2', tasks: 'checklist-minimalistic', calendar: 'calendar', bell: 'bell',
  user: 'user', plus: 'add-square', right: 'alt-arrow-right', left: 'alt-arrow-left',
  back: 'arrow-left', search: 'magnifer', clock: 'clock-circle', layers: 'layers',
  check: 'check-read', circleCheck: 'check-circle', cross: 'close-square', edit: 'pen',
  trash: 'trash-bin-trash', inbox: 'inbox', monitor: 'monitor',
};

export default defineConfig({
  base: './',
  define: { __SOLAR__: JSON.stringify(Object.fromEntries(Object.entries(symbols)
    .map(([key, name]) => [key, icons.icons[name + '-bold-duotone'].body]))) },
  plugins: [tailwindcss()],
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
});

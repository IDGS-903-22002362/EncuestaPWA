module.exports = {
  globDirectory: './',
  globPatterns: ['**/*.{html,css,js,png,json}'],
  globIgnores: ['node_modules/**/*', 'sw.js', 'workbox-*.js', 'workbox-*.js.map'],
  swDest: './sw.js',
  navigateFallback: '/BASIC_PWA/index.html', // si sirves el workspace completo
  cleanupOutdatedCaches: true,
  clientsClaim: true,
  skipWaiting: true
};

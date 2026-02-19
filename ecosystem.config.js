module.exports = {
  apps: [
    {
      name: 'accessiscan-backend',
      cwd: '/home/ubuntu/accessiscan-pro/backend',
      script: 'src/index.js',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
        PORT: 5001,
        PUPPETEER_EXECUTABLE_PATH: '/usr/bin/google-chrome-stable',
      },
    },
  ],
};

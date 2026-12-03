module.exports = {
  apps: [
    {
      name: "flowfi",
      script: "npm",
      args: "start",
      cwd: "/var/www/flowfi/flowfi",
      instances: 1,
      exec_mode: "fork",
      autorestart: true,
      watch: false,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
      error_file: "/var/log/pm2/flowfi-error.log",
      out_file: "/var/log/pm2/flowfi-out.log",
      log_date_format: "YYYY-MM-DD HH:mm:ss Z",
      merge_logs: true,
    },
  ],
};

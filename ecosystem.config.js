module.exports = {
  apps: [{
    name: 'warehouse-booking',
    cwd: '/var/www/vijayg.dev/projects/wbs/backend',
    script: './index.js',
    instances: 1,
    watch: false,
    autorestart: true,
    max_memory_restart: '400M',
    exp_backoff_restart_delay: 100,
    kill_timeout: 5000,
    env: {
      NODE_ENV: 'production',
      PORT: 8080,
      BASE_URL: 'https://vijayg.dev',
      CLIENT_URL: 'https://vijayg.dev/warehouse-booking',

      // Razorpay Configuration
      RAZORPAY_KEY_ID: 'rzp_test_dw1GSHaGK5F4ti',
      RAZORPAY_KEY_SECRET: '9l9Ib6hpDy8xghOLZKb2bTU8',

      // Google OAuth Credentials (Warehouse Booking Specific)
      GOOGLE_CLIENT_ID: '73222571136-gqucuvvhoo07832g170uia10fvamgotm.apps.googleusercontent.com',
      GOOGLE_CLIENT_SECRET: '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',
      GOOGLE_CALLBACK_URL: 'https://vijayg.dev/warehouse-booking/auth/google/callback',

      // JWT Configuration
      JWT_SECRET: 'your_super_secret_jwt_key_warehouse_booking_2024',

      // Database Configuration (Isolated)
      DB_HOST: '127.0.0.1',
      DB_PORT: '3306',
      DB_USER: 'wbs_user',
      DB_PASSWORD: 'WarehouseBooking_2025_SecurePwd!',
      DB_NAME: 'wh_booking_db',

      // CORS
      ALLOWED_ORIGINS: 'https://vijayg.dev'
    }
  }]
}
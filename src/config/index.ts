import path from 'path';
import dotenv from 'dotenv';

// Load repo-root .env regardless of cwd; override so file wins over empty shell vars.
dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
  override: true,
});

export default {
  NODE_ENV:           process.env.NODE_ENV || 'development',
  bcrypt_salt_rounds: 11,
  port:               process.env.PORT || 5000,
  database_url:       process.env.DATABASE_URL as string,
  token_cookie_key:   'auth_token',
  jwt_secret:         process.env.JWT_SECRET as string,
  jwt_expires_in:     process.env.JWT_EXPIRES_IN || '7d',
};

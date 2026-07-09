import { copyFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, '.env');
const templatePath = join(root, 'env_template');

if (!existsSync(envPath)) {
  if (!existsSync(templatePath)) {
    console.error('[setup] Missing env_template — cannot create .env');
    process.exit(1);
  }
  copyFileSync(templatePath, envPath);
  console.log('[setup] Created .env from env_template');
}

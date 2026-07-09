import dotenv from 'dotenv';
import path from 'path';

// Load before any other application modules read process.env
dotenv.config({ path: path.join(__dirname, '..', '.env') });

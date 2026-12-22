process.env.RATE_LIMIT = '10000';
process.env.CACHE_TTL_MS = '0';
// Prescription reading (ADR-0007): lift the 10-per-hour upload limit, and give
// the admin endpoints a token. Set here, before isolated-app loads .env, so
// these win over any local values.
process.env.UPLOAD_RATE_LIMIT = '10000';
process.env.ADMIN_TOKEN = 'e2e-admin-token';

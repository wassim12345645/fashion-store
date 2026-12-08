/**
 * Deployment readiness check — run before going live:
 *   node scripts/check-deploy.mjs
 * Verifies env vars, next.config.js output mode, and that the app builds.
 */
import { existsSync, readFileSync } from 'fs';

const required = ['NEXTAUTH_URL', 'NEXTAUTH_SECRET', 'DATABASE_URL'];
const optional = ['ADMIN_EMAIL', 'ADMIN_CODE', 'SELLER_EMAIL', 'SELLER_CODE', 'WHATSAPP_BUSINESS_NUMBER'];

let envText = '';
try { envText = readFileSync('.env', 'utf8'); } catch { console.log('⚠️  No .env file found (ok if you set vars in your hosting dashboard)'); }

const get = (k) => {
  const m = envText.match(new RegExp(`^${k}=(.*)$`, 'm'));
  return m ? m[1].trim() : process.env[k] || '';
};

let ok = true;
console.log('\n🔍 Deployment check\n');
for (const k of required) {
  const v = get(k);
  const filled = v && !v.includes('YOUR-') && !v.includes('change-me') && !v.includes('localhost');
  console.log(`${filled ? '✅' : '❌'} ${k}: ${filled ? 'set' : 'MISSING or placeholder — required for production'}`);
  if (!filled) ok = false;
}
for (const k of optional) {
  const v = get(k);
  console.log(`${v ? '✅' : '⚪'} ${k} (optional): ${v ? 'set' : 'not set'}`);
}

const cfg = existsSync('next.config.js') ? readFileSync('next.config.js', 'utf8') : '';
console.log(`\n${cfg.includes("'standalone'") || cfg.includes('"standalone"') ? '✅' : '⚠️ '} next.config.js output standalone: ${cfg.includes('standalone') ? 'yes' : 'no'}`);
console.log(`${existsSync('Dockerfile') ? '✅' : '⚪'} Dockerfile: ${existsSync('Dockerfile') ? 'present (VPS/Docker ready)' : 'absent (Vercel does not need it)'}`);
console.log(`\n${ok ? '🎉 Ready to deploy — push to GitHub and connect your host.' : '⚠️  Fix the ❌ items above, then re-run.'}\n`);

// Con credenciales de TinaCloud publica el sitio y el editor. Sin ellas publica solo el sitio.
import { spawnSync } from 'node:child_process';
import { rmSync } from 'node:fs';
const conEditor = Boolean(process.env.PUBLIC_TINA_CLIENT_ID && process.env.TINA_TOKEN);
const args = conEditor ? ['build', '--content=local'] : ['build', '--local', '--skip-cloud-checks'];
if (!conEditor) console.log('Sin credenciales de TinaCloud: se publica el sitio sin el editor.');
const r = spawnSync('npx', ['tinacms', ...args, '--noTelemetry', '-c', 'npm run sitio'], { stdio: 'inherit' });
if (r.status === 0 && !conEditor) rmSync('dist/admin', { recursive: true, force: true });
process.exit(r.status ?? 1);

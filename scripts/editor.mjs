// Copia el puente de edición de TinaCMS junto al editor.
import { mkdirSync, writeFileSync } from 'node:fs';
import { readBridgeBundle } from '@tinacms/bridge/dev-server';
mkdirSync('public/admin', { recursive: true });
writeFileSync('public/admin/bridge.js', await readBridgeBundle());

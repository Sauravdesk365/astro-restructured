// Entry for the 2026 homepage. Each part is isolated so one failure cannot stop the others.
import { initAdTracking } from '../ad-tracking';
import { initDemo } from './demo';
import { initRotators } from './rotators';
import { initScenes } from './scenes';
import { initUi } from './ui';

for (const init of [initUi, initAdTracking, initDemo, initRotators, initScenes]) {
  try { init(); } catch (e) { console.error(e); }
}

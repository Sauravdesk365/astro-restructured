// Entry for the 2026 homepage. Each part is isolated so one failure cannot stop the others.
import { initAdTracking } from '../ad-tracking';
import { initDemo } from './product-demo';
import { initRotators } from './carousels-and-rotators';
import { initScenes } from './illustration-scenes';
import { initUi } from './navigation-and-controls';

for (const init of [initUi, initAdTracking, initDemo, initRotators, initScenes]) {
  try { init(); } catch (e) { console.error(e); }
}

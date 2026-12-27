// Client runtime for the static site: popups, interactive widgets and the
// site's own snippets (previously injected through WordPress).
import { initPopups } from './popups';
import { initWidgets } from './widgets';
import { initSnippets } from './snippets';
import { initAdTracking } from './ad-tracking';
import { initMotion } from './motion';
import { initIdlePrefetch } from './idle-prefetch';

// Elementor tagged <body> with user-agent classes; some styles key off them.
const ua = navigator.userAgent;
const uaClasses = [
  /Edg\//.test(ua) ? 'e--ua-edge' : /Chrome\//.test(ua) ? 'e--ua-chrome' : /Firefox\//.test(ua) ? 'e--ua-firefox' : /Safari\//.test(ua) ? 'e--ua-safari' : '',
  /AppleWebKit/.test(ua) && !/Firefox/.test(ua) ? 'e--ua-webkit' : '',
  /Chrome\//.test(ua) ? 'e--ua-blink' : '',
  /Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua) ? 'e--ua-mac' : '',
  /iPhone|iPad|iPod/.test(ua) ? 'e--ua-isTouchDevice e--ua-appleWebkit' : '',
].join(' ');
document.body.classList.add(...uaClasses.split(' ').filter(Boolean));

initPopups();
initWidgets();
initSnippets();
initAdTracking();
initMotion();
initIdlePrefetch();

import React from 'react';
import {isAdminRoute,HASH_ROUTES} from './lib/app-routes';
import {createRoot} from 'react-dom/client';
import Home from './app/page';
import Admin from './app/admin/page';
import './app/styles/tailwind.css';
import './app/styles/index.css';
// v2 components (Figma Design System), after the app stylesheet so its layers come later and win inside .bv2 only.
import './components/v2/styles';
// Last and unlayered: undoes the base CSS of the hosted page skeleton (see the file).
import './app/styles/host-guard.css';
import {enableMotionAfterLoad,enableSlidingPills} from './lib/motion';
import {enableTitleTooltips} from './lib/title-tooltips';
// The hosted skeleton drops <html lang="he" dir="rtl"> from index.html; restore it.
document.documentElement.lang='he';document.documentElement.dir='rtl';
const Screen=isAdminRoute()?Admin:Home;
if(HASH_ROUTES)window.addEventListener('hashchange',()=>window.location.reload());
enableMotionAfterLoad();enableSlidingPills();enableTitleTooltips();
createRoot(document.getElementById('root')!).render(<Screen/>);

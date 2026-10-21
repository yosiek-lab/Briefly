import React from 'react';
import {isAdminRoute,HASH_ROUTES} from './lib/app-routes';
import {createRoot} from 'react-dom/client';
import Home from './app/page';
import Admin from './app/admin/page';
import './app/styles/tailwind.css';
import './app/styles/index.css';
// v2 components (Figma Design System), after the app stylesheet so its layers come later and win inside .bv2 only.
import './components/v2/styles';
import {enableMotionAfterLoad,enableSlidingPills} from './lib/motion';
import {enableTitleTooltips} from './lib/title-tooltips';
const Screen=isAdminRoute()?Admin:Home;
if(HASH_ROUTES)window.addEventListener('hashchange',()=>window.location.reload());
enableMotionAfterLoad();enableSlidingPills();enableTitleTooltips();
createRoot(document.getElementById('root')!).render(<Screen/>);

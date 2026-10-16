import type {Metadata} from 'next';
import './globals.css';
import './design-fonts.css';
import './figma-design.css';
import './figma-refresh.css';
import './personal-statistics.css';
import './scrollbars.css';
import './dashboard-refinements.css';
import './pastel-tokens.css';
import './pastel-status-remap.css';
import './pastel-frame.css';
import './summary-wizard.css';
import './brief-wizard-figma.css';
import './task-wizard.css';
import './assign-wizard.css';
import './pastel-motion.css';
export const metadata:Metadata={title:'Briefly · סביבת העבודה שלך',description:'הדגמה פעילה לניהול בריפים: ניהול לקוח, טראפיק וקריאייטיב.',icons:{icon:'/briefly-logo.png'}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="he" dir="rtl"><body>{children}</body></html>;}

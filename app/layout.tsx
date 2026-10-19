import type {Metadata} from 'next';
import './styles/tailwind.css';
import './styles/index.css';
export const metadata:Metadata={title:'Briefly · סביבת העבודה שלך',description:'הדגמה פעילה לניהול בריפים: ניהול לקוח, טראפיק וקריאייטיב.',icons:{icon:'/briefly-logo.png'}};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="he" dir="rtl"><body>{children}</body></html>;}

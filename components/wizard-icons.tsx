// Illustrations of the execution-summary wizard (Figma "BRIEF SUMMERY ART", DRAFT page).
// Every stroked path carries pathLength=1 so CSS can draw it in; parts that move have their own groups.
import type {ReactNode} from 'react';

const S = {stroke: '#2E2E2E', strokeWidth: 2.13, strokeMiterlimit: 10, strokeLinejoin: 'round' as const, fill: 'none'};
const P = '#8B7CF6';
const d = (path: string, extra: Record<string, unknown> = {}) => <path d={path} pathLength={1} className="wz-draw" {...S} {...extra}/>;
const box = (children: ReactNode, cls: string, vb = '0 0 148 148', w = 148, h = 148) =>
  <svg className={'wz-icon ' + cls} width={w} height={h} viewBox={vb} fill="none" aria-hidden="true">{children}</svg>;

export function PrizeIcon() {
  return box(<g className="wz-prize-body">
    {d('M108.988 73.9623L118.554 67.0057L108.988 60.0491L115.165 49.9569L103.665 47.1874L105.514 35.4993L93.8263 37.3487L91.0568 25.8483L80.9552 32.0163L73.9986 22.769L67.042 32.0163L56.9498 25.8389L54.1804 37.3394L42.4922 35.4899L44.3417 47.1781L32.8413 49.9475L39.0186 60.0397L29.4521 66.9963L39.0186 73.9529L32.8413 84.0451L44.3417 86.8145L42.4922 98.5027L54.1804 96.6533L56.9498 108.154L67.042 101.976L73.9986 111.543L80.9552 101.976L91.0474 108.154L93.8169 96.6533L105.505 98.5027L103.656 86.8145L115.156 84.0451L108.988 73.9623Z')}
    {d('M105.355 97.5264L120.207 119.814H107.008L100.408 125.231L84.5137 104.173')}
    {d('M42.643 97.5264L27.791 119.814H40.9907L47.5905 125.212L63.4845 104.164')}
    <path className="wz-fill" d="M73.9996 90.1095C61.26 90.1095 50.8955 79.7451 50.8955 67.0054C50.8955 54.2658 61.26 43.9014 73.9996 43.9014C86.7392 43.9014 97.1037 54.2658 97.1037 67.0054C97.1037 79.7451 86.7392 90.1095 73.9996 90.1095Z" fill={P}/>
    {d('M73.9996 90.1095C61.26 90.1095 50.8955 79.7451 50.8955 67.0054C50.8955 54.2658 61.26 43.9014 73.9996 43.9014C86.7392 43.9014 97.1037 54.2658 97.1037 67.0054C97.1037 79.7451 86.7392 90.1095 73.9996 90.1095Z')}
    {d('M64.0947 67.0056L70.6945 73.6054L83.8942 60.4058', {className: 'wz-draw wz-late'})}
  </g>, 'wz-prize');
}

export function NoteIcon() {
  return box(<>
    {d('M79.8489 47.8457H33.322C27.5128 47.8457 22.7695 52.5357 22.7695 58.3982V98.9027C22.7695 104.712 27.5128 109.455 33.322 109.455H36.9994L46.0596 125.177L55.1198 109.455H103.352C109.161 109.455 113.905 104.712 113.905 98.9027V58.3982C113.905 56.4795 113.425 54.7208 112.519 53.1752')}
    {d('M100.208 47.8457H73.4004')}
    <g className="wz-note-lines">
      {d('M39.4512 66.979H88.5896')}{d('M39.4512 79.5039H81.9277')}{d('M39.4512 91.9746H80.5953')}
    </g>
    <g className="wz-pencil">
      <path className="wz-fill" d="M122.059 36.7074L110.547 30.0454L112.785 26.1549C114.597 22.9571 118.701 21.8912 121.899 23.7033C125.097 25.5686 126.162 29.6191 124.35 32.8168L122.059 36.7074Z" {...S} style={{fill: P}}/>
      <path className="wz-fill" d="M110.547 30.0454L82.3007 78.9173L80.542 95.2791L93.8125 85.5792L122.059 36.7073L110.547 30.0454Z" {...S} style={{fill: P}}/>
    </g>
  </>, 'wz-note');
}

export function IdeaIcon() {
  return box(<>
    {d('M56.1802 85.644L47.1475 94.6496L64.968 112.47L73.9736 103.465L56.1802 85.644Z')}
    {d('M74 103.465L83.0055 112.47L100.826 94.6496L91.7934 85.644L74 103.465Z')}
    {d('M91.8208 85.644H56.1797')}
    {d('M100.826 94.6494L117.151 98.9481C121.912 100.2 125.231 104.498 125.231 109.423V125.23H22.7695V109.423C22.7695 104.498 26.0888 100.2 30.85 98.9481L47.1742 94.6494')}
    {d('M74 103.465V125.23')}
    <g className="wz-bulb">
      <path className="wz-fill wz-bulb-glow" d="M93.7797 42.5485C93.7797 31.6385 84.9374 22.769 74.0002 22.769C63.0902 22.769 54.2207 31.6113 54.2207 42.5485C54.2207 50.4658 58.8731 57.2947 65.6204 60.4507V73.1564H82.3799V60.4507C89.1001 57.2947 93.7797 50.4658 93.7797 42.5485Z" fill={P}/>
      {d('M93.7797 42.5485C93.7797 31.6385 84.9374 22.769 74.0002 22.769C63.0902 22.769 54.2207 31.6113 54.2207 42.5485C54.2207 50.4658 58.8731 57.2947 65.6204 60.4507V73.1564H82.3799V60.4507C89.1001 57.2947 93.7797 50.4658 93.7797 42.5485Z')}
      {d('M82.3806 60.4507H65.6211')}{d('M73.9995 60.4505V48.6699L68.4492 43.1196')}{d('M74 60.4505V48.6699L79.523 43.1196')}
    </g>
    <g className="wz-rays">
      {d('M106.513 42.5483H114.212')}{d('M104.799 26.8773L111.301 22.769')}{d('M43.23 26.8773L36.7275 22.769')}
      {d('M104.799 58.2197L111.301 62.328')}{d('M43.23 58.2197L36.7275 62.328')}{d('M41.4887 42.5483H33.7891')}
    </g>
  </>, 'wz-idea');
}

export function FolderIcon() {
  return box(<>
    {d('M107.48 73.9692V51.096C107.48 47.7668 104.798 45.0849 101.469 45.0849H54.5206V36.6693C54.5206 33.3401 51.8079 30.6582 48.5095 30.6582H22.0297C18.7004 30.6582 16.0186 33.3401 16.0186 36.6693V117.342')}
    <g className="wz-paper">
      {/* The paper runs on behind the flap, so it never shows a cut edge when it lifts */}
      <path className="wz-fill" d="M30.2295 59.1729H93.1152V82.97H43.02L30.2295 103.45V59.1729Z" fill={P}/>
      {d('M93.0213 82.97V59.5117H30.4131V103.2')}
    </g>
    <g className="wz-flap">
      <path d="M127.208 73.9692H43.0216L15.9561 117.311H107.479L131.246 81.4292C133.343 78.2233 131.062 73.9692 127.208 73.9692Z" fill="#fff"/>
      {d('M127.208 73.9692H43.0216L15.9561 117.311H107.479L131.246 81.4292C133.343 78.2233 131.062 73.9692 127.208 73.9692Z')}
    </g>
  </>, 'wz-folder');
}

export function DocCheckIcon() {
  return box(<>
    <path className="wz-fill" d="M118.181 107.983V116.606C118.181 121.359 114.31 125.23 109.557 125.23H34.542C39.2948 125.23 43.1656 121.359 43.1656 116.606V107.983H118.181Z" fill={P}/>
    {d('M118.181 107.983V116.606C118.181 121.359 114.31 125.23 109.557 125.23H34.542C39.2948 125.23 43.1656 121.359 43.1656 116.606V107.983H118.181Z')}
    {d('M108.627 42.0811V107.983H43.1659V116.46C43.1659 121.163 39.4911 125.083 34.7873 125.23C34.1504 125.23 33.5134 125.181 32.9254 125.083C31.2105 124.74 29.6426 123.907 28.4667 122.731C26.8987 121.163 25.9678 119.007 25.9678 116.656V33.0166H99.5132C104.56 32.9676 108.627 37.0344 108.627 42.0811Z')}
    <g className="wz-doc-lines">{d('M43.8516 50.3613H90.6933')}{d('M43.8516 63.7871H90.6933')}{d('M43.8516 77.1636H90.6933')}{d('M43.8516 90.5396H90.6933')}</g>
    <g className="wz-seal">
      <path d="M122.032 47.7491C122.032 61.5395 110.853 72.7193 97.0533 72.7193C83.254 72.7193 72.0742 61.5395 72.0742 47.7491C72.0742 33.9587 83.254 22.77 97.0533 22.77C110.853 22.77 122.032 33.9587 122.032 47.7491Z" {...S} style={{fill: P}}/>
      {d('M84.5684 47.7489L93.9366 57.1172L109.547 41.5063', {className: 'wz-draw wz-late', strokeLinecap: 'round'})}
    </g>
  </>, 'wz-doc');
}

export function StampIcon() {
  return box(<>
    <path className="wz-fill" d="M103.819 23.0547L124.999 44.2347H103.819V23.0547Z" fill={P}/>
    {d('M103.819 23.0547L124.999 44.2347H103.819V23.0547Z')}
    {d('M112.269 109.779H91.0889')}{d('M112.269 97.1025H91.0889')}{d('M112.27 84.3735H69.9639')}{d('M112.27 71.6973H69.9639')}{d('M112.269 59.0225H95.3145')}
    {d('M65.3052 125H124.999V44.18L103.819 23H53.0088V63.9516')}
    <g className="wz-stamp">
      <path d="M46.2377 61.5679C40.3875 61.5679 35.6748 66.2806 35.6748 72.1308C35.6748 73.5392 35.7832 74.9475 35.9999 76.3559L39.9001 99.6485H52.5756L56.4758 76.3559C56.6925 74.9475 56.8006 73.5392 56.8006 72.1308C56.8548 66.2806 52.0879 61.5679 46.2377 61.5679Z" {...S} style={{fill: '#fff'}}/>
      <path d="M61.0808 99.6484H31.4504C26.7919 99.6484 23 103.44 23 108.099V112.324H69.5309V108.099C69.5309 103.44 65.7393 99.6484 61.0808 99.6484Z" {...S} style={{fill: '#fff'}}/>
      <path d="M65.3051 112.325H27.2246V125H65.3051V112.325Z" {...S} style={{fill: P}}/>
    </g>
  </>, 'wz-stamp-icon');
}

const CLOUD = 'M42.3827 29.8045H15.7655H8.09781C4.19945 29.8045 1.0498 26.6526 1.0498 22.7515C1.0498 19.1604 3.70894 16.2152 7.16841 15.7501C7.11677 15.3884 7.09097 15.0267 7.09097 14.665C7.09097 9.62713 11.17 5.57099 16.1785 5.57099C17.9083 5.57099 19.5347 6.06185 20.903 6.91441C22.7619 3.42664 26.4537 1.0498 30.6876 1.0498C36.8321 1.0498 41.7889 6.03603 41.7889 12.159C41.7889 13.4249 41.5566 14.665 41.1693 15.8018C41.5566 15.7501 41.9697 15.6984 42.3827 15.6984C46.2811 15.6984 49.4308 18.8504 49.4308 22.7515C49.4308 26.6526 46.2811 29.8045 42.3827 29.8045Z';
export function Cloud({className = ''}: {className?: string}) {
  return <svg className={'wz-cloud ' + className} viewBox="0 0 51 31" fill="none" aria-hidden="true"><path d={CLOUD} stroke="#2E2E2E" strokeWidth={2.1} strokeMiterlimit={10} strokeLinejoin="round" fill="#fff"/></svg>;
}

export function RocketIcon() {
  const s = {stroke: '#2E2E2E', strokeWidth: 2.1, strokeMiterlimit: 10, strokeLinejoin: 'round' as const};
  const flame = (x: number, y1: number, y2: number, i: number) => <path key={i} className="wz-flame" style={{animationDelay: (i * 0.07) + 's'}} d={`M${x} ${y1}L${x} ${y2}`} {...s} strokeLinecap="round"/>;
  return <svg className="wz-icon wz-rocket" width={104} height={178} viewBox="0 0 104 178" fill="none" aria-hidden="true">
    <g className="wz-rocket-body">
      <path d="M101.407 116.982H77.2471L82.1022 72.3789L101.407 90.7141V116.982Z" fill={P}/>
      <path d="M1.04998 116.982H27.0684L22.2132 72.3789L1.04998 90.7141V116.982Z" fill={P}/>
      <path d="M76.1648 118.006H27.5528L19.9189 67.018C16.8941 46.709 24.168 26.184 39.4357 12.3566L51.8948 1.0498L64.4258 13.3648C77.9652 26.6881 84.5908 45.4847 82.4303 64.3533L76.1648 118.006Z" fill="#fff" {...s}/>
      <path d="M34.8975 15.8857L51.6776 1.26611C54.2702 3.71471 61.1119 10.3403 67.7375 17.3261C52.3977 29.1369 39.4346 21.287 34.8975 15.8857Z" fill={P}/>
      <path d="M76.1648 118.006H27.5528L19.9189 67.018C16.8941 46.709 24.168 26.184 39.4357 12.3566L51.8948 1.0498L64.4258 13.3648C77.9652 26.6881 84.5908 45.4847 82.4303 64.3533L76.1648 118.006Z" {...s}/>
      <path d="M70.1148 134.859H33.9619V118.007H70.1148V134.859Z" fill="#fff" {...s}/>
      <path d="M20.2785 72.2031L1.0498 90.4236V118.006H27.1202" {...s}/>
      <path d="M81.5647 70.4033L102.594 90.4242V118.007H76.5234" {...s}/>
      <path d="M67.5931 16.8218C63.5601 20.8548 57.9427 23.3754 51.8212 23.3754C45.8438 23.3754 40.4424 21.0708 36.4814 17.2539" {...s}/>
      <circle cx="51.7111" cy="61.4494" r="20.3222" fill={P} {...s}/>
    </g>
    <g className="wz-flames">
      {[[57.8, 176.05, 170.92], [65.12, 170.92, 158.84], [36.56, 173.49, 161.41], [57.8, 158.48, 144.56], [43.15, 168.36, 146.03], [49.38, 172.76, 163.97], [36.93, 149.69, 142], [49.38, 156.28, 151.52], [65.12, 152.25, 148.23]].map(([x, a, b], i) => flame(x, a, b, i))}
    </g>
  </svg>;
}

// Brief-writing wizard illustrations (Figma "BRIEF Writting", 3450:7964)
export function ClipboardIcon() {
  return box(<g transform="translate(25.26 24.75)">
    <path className="wz-draw" pathLength={1} d="M51.0641 9.45857H63.0391C66.3654 9.45857 69.0265 12.1196 69.0265 15.446V91.3897C69.0265 94.7161 66.3654 97.3772 63.0391 97.3772H7.0536C3.72722 97.3772 1.06615 94.6649 1.06615 91.3897V15.446C1.06615 12.1196 3.7784 9.45857 7.0536 9.45857H19.0286" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-fill" d="M51.0639 13.4505H19.0796V7.0536C19.0796 3.72722 21.7406 1.06615 25.067 1.06615H45.0765C48.4029 1.06615 51.0639 3.7784 51.0639 7.0536V13.4505Z" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M51.0639 13.4505H19.0796V7.0536C19.0796 3.72722 21.7406 1.06615 25.067 1.06615H45.0765C48.4029 1.06615 51.0639 3.7784 51.0639 7.0536V13.4505Z" fill="none" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <g className="bw-pen">
      <path className="wz-fill" d="M81.4616 23.4296V80.1315C81.4616 82.2809 81.9222 84.4302 82.741 86.426L87.449 97.4287L92.1572 86.426C93.0272 84.4302 93.4366 82.2809 93.4366 80.1315V23.4296C93.4366 20.1032 90.7242 17.4422 87.449 17.4422C84.1738 17.4422 81.4616 20.1032 81.4616 23.4296Z" fill="#8B7CF6"/>
      <path className="wz-draw" pathLength={1} d="M81.4616 23.4296V80.1315C81.4616 82.2809 81.9222 84.4302 82.741 86.426L87.449 97.4287L92.1572 86.426C93.0272 84.4302 93.4366 82.2809 93.4366 80.1315V23.4296C93.4366 20.1032 90.7242 17.4422 87.449 17.4422C84.1738 17.4422 81.4616 20.1032 81.4616 23.4296Z" fill="none" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M81.4616 31.4131H97.4793" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M81.4616 75.4236H93.4366" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    </g>
    <path className="wz-draw" pathLength={1} d="M37.0935 25.4259H57.1029" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-fill bw-tick bw-tick-1" d="M13.0925 37.4009H25.0674V25.4259H13.0925V37.4009Z" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M13.0925 37.4009H25.0674V25.4259H13.0925V37.4009Z" fill="none" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M37.0935 37.4005H49.0684" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M37.0935 49.4264H57.1029" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-fill bw-tick bw-tick-2" d="M13.0925 61.4013H25.0674V49.4264H13.0925V61.4013Z" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M13.0925 61.4013H25.0674V49.4264H13.0925V61.4013Z" fill="none" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M37.0935 61.4015H49.0684" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M37.0935 73.4278H57.1029" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-fill bw-tick bw-tick-3" d="M13.0925 85.4027H25.0674V73.4278H13.0925V85.4027Z" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M13.0925 85.4027H25.0674V73.4278H13.0925V85.4027Z" fill="none" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M37.0935 85.4029H49.0684" stroke="#2E2E2E" strokeWidth="2.13229" strokeMiterlimit="10" strokeLinejoin="round"/>
  </g>, "wz-clip");
}

export function PresentationIcon() {
  return box(<g transform="translate(16.83 18.91)">
    <g className="bw-roller">
      <path className="wz-draw" pathLength={1} d="M57.1395 88.7663V94.7514" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M64.1805 102.379C64.1805 106.252 61.0119 109.421 57.1392 109.421C53.2665 109.421 50.0979 106.252 50.0979 102.379C50.0979 98.5067 53.2665 95.3381 57.1392 95.3381C61.0119 95.3381 64.1805 98.5067 64.1805 102.379Z" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M107.836 87.7105H6.50001C3.33141 87.7105 0.808157 85.1287 0.808157 82.0188V78.0286H113.587V82.0188C113.528 85.1874 110.946 87.7105 107.836 87.7105Z" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
    <path className="wz-draw" pathLength={1} d="M113.529 11.8401H0.75V6.44171C0.75 3.27311 3.33193 0.75 6.44185 0.75H107.778C110.947 0.75 113.47 3.33179 113.47 6.44171V11.8401H113.529Z" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <g className="bw-screen">
      <path className="wz-draw" pathLength={1} d="M107.132 78.028H5.9719V11.8397H107.132V78.028Z" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-fill" d="M31.9668 64.5327H19.8791V48.103H31.9668V64.5327Z" fill="#8B7CF6"/>
      <path className="wz-draw" pathLength={1} d="M31.9668 64.5327H19.8791V48.103H31.9668V64.5327Z" fill="none" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-fill" d="M44.0543 64.5325H31.9666V40.3573H44.0543V64.5325Z" fill="#8B7CF6"/>
      <path className="wz-draw" pathLength={1} d="M44.0543 64.5325H31.9666V40.3573H44.0543V64.5325Z" fill="none" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-fill" d="M56.2 64.5324H44.1123V32.6117H56.2V64.5324Z" fill="#8B7CF6"/>
      <path className="wz-draw" pathLength={1} d="M56.2 64.5324H44.1123V32.6117H56.2V64.5324Z" fill="none" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-fill" d="M68.2875 64.5322H56.1998V24.8661H68.2875V64.5322Z" fill="#8B7CF6"/>
      <path className="wz-draw" pathLength={1} d="M68.2875 64.5322H56.1998V24.8661H68.2875V64.5322Z" fill="none" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M81.2548 64.5913H94.3986" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M81.2548 54.9096H94.3986" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M81.2548 44.7581H94.3986" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M81.2548 35.1354H94.3986" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M81.2548 24.8079H94.3986" stroke="#2E2E2E" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
  </g>, "wz-pres");
}

export function PaperIcon() {
  return box(<g transform="translate(21.91 22.97)">
    <path className="wz-fill" d="M0.633985 88.4758H64.2824L66.4492 100.947H2.80074L0.633985 88.4758Z" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M71.2163 101H7.4595C3.93852 101 1.06758 98.1873 1.06758 94.7377V88.4753H64.8244V94.7377C64.8244 98.2404 67.6953 101 71.2163 101ZM71.2163 101C74.7373 101 77.6082 98.1873 77.6082 94.7377V13.5393H13.8515V88.4753" stroke="#2E2E2E" strokeWidth="2.13516" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw bw-scribble bw-scribble-1" pathLength={1} d="M68.0216 26.0642H23.4406" stroke="#2E2E2E" strokeWidth="2.13516" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw bw-scribble bw-scribble-2" pathLength={1} d="M68.0216 38.5886H23.4406" stroke="#2E2E2E" strokeWidth="2.13516" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw bw-scribble bw-scribble-3" pathLength={1} d="M29.7784 76.0563H23.4406" stroke="#2E2E2E" strokeWidth="2.13516" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw bw-scribble bw-scribble-4" pathLength={1} d="M68.0216 51.0603H23.4406" stroke="#2E2E2E" strokeWidth="2.13516" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw bw-scribble bw-scribble-5" pathLength={1} d="M42.5073 63.5319H23.3857" stroke="#2E2E2E" strokeWidth="2.13516" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M77.6084 88.5285H90.3381V7.33007C90.3381 3.88047 93.2091 1.06772 96.7301 1.06772C100.251 1.06772 103.122 3.88047 103.122 7.33007V13.5925H90.3923" stroke="#2E2E2E" strokeWidth="2.13516" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M26.5813 13.5923V7.32993C26.5813 3.88033 29.4522 1.06758 32.9732 1.06758H96.73" stroke="#2E2E2E" strokeWidth="2.13516" strokeMiterlimit="10" strokeLinejoin="round"/>
  </g>, "wz-paper");
}

export function BrushPencilIcon() {
  return box(<g transform="translate(30.95 30.94)">
    <path className="wz-fill bw-pencil-fill" d="M56.9863 45.0177L70.9026 31.1015L78.1338 23.8703L81.7384 20.2656C86.1296 15.8745 86.1296 8.75248 81.7384 4.36133C79.5319 2.17667 76.67 1.0625 73.7863 1.0625C70.9026 1.0625 68.0407 2.15483 65.8341 4.36133L62.2295 7.96601L54.9983 15.1972L41.082 29.1135" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M56.9863 45.0177L70.9026 31.1015L78.1338 23.8703L81.7384 20.2656C86.1296 15.8745 86.1296 8.75248 81.7384 4.36133C79.5319 2.17667 76.67 1.0625 73.7863 1.0625C70.9026 1.0625 68.0407 2.15483 65.8341 4.36133L62.2295 7.96601L54.9983 15.1972L41.082 29.1135" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-fill bw-pencil-fill" d="M29.1131 41.1294L13.1214 57.1211L5.89024 64.3523L1.08399 85.0628L21.7945 80.2566L29.0257 73.0253L45.0392 57.0337" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M29.1131 41.1294L13.1214 57.1211L5.89024 64.3523L1.08399 85.0628L21.7945 80.2566L29.0257 73.0253L45.0392 57.0337" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M21.7734 80.2563L5.86914 64.3521" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M29.0039 73.0249L13.0996 57.1206" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M37.0425 49.0811L21.0508 65.0727" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M62.6471 23.4771L49.0586 37.0656" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M55.0215 15.2192L70.9258 31.1235" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M62.2305 7.98779L78.1348 23.8921" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-fill bw-brush-fill" d="M60.4623 48.491C64.7224 47.8793 69.2228 49.212 72.4998 52.4889C72.9367 52.9259 73.4392 53.6905 73.9853 54.6517C75.7112 57.7103 76.1481 61.3149 75.318 64.7448C75.2961 64.7885 75.2961 64.8541 75.2743 64.8978C74.2693 69.1578 75.3398 73.6145 78.1799 76.9571L85.0178 85.0403C85.0178 85.0403 57.9937 78.0494 52.4665 72.5222C49.1895 69.2452 47.8569 64.7448 48.4686 60.4848" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M60.4623 48.491C64.7224 47.8793 69.2228 49.212 72.4998 52.4889C72.9367 52.9259 73.4392 53.6905 73.9853 54.6517C75.7112 57.7103 76.1481 61.3149 75.318 64.7448C75.2961 64.7885 75.2961 64.8541 75.2743 64.8978C74.2693 69.1578 75.3398 73.6145 78.1799 76.9571L85.0178 85.0403C85.0178 85.0403 57.9937 78.0494 52.4665 72.5222C49.1895 69.2452 47.8569 64.7448 48.4686 60.4848" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-fill bw-brush-fill" d="M48.4695 60.4847L11.0245 23.0398C5.14781 17.163 1.60867 9.36382 1.0625 1.08398C9.34234 1.63015 17.1634 5.16929 23.0183 11.046L60.4632 48.491L48.4695 60.4847Z" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M48.4695 60.4847L11.0245 23.0398C5.14781 17.163 1.60867 9.36382 1.0625 1.08398C9.34234 1.63015 17.1634 5.16929 23.0183 11.046L60.4632 48.491L48.4695 60.4847Z" fill="none" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M10.498 22.5162L22.4918 10.5225" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M44.777 32.7837L32.7832 44.7774" stroke="#2E2E2E" strokeWidth="2.125" strokeMiterlimit="10" strokeLinejoin="round"/>
  </g>, "wz-brush");
}
export function TargetIcon() {
  return box(<g transform="translate(10.42 19.42)">
    <path className="wz-fill bw-ring bw-ring-a" d="M92.5763 56.0788C92.5763 56.1438 92.5763 56.2736 92.5763 56.3385C91.6671 76.4714 74.9763 92.5777 54.5837 92.5777C33.6066 92.5777 16.5261 75.4972 16.5261 54.5201C16.5261 33.543 33.6066 16.4626 54.5837 16.4626C74.9763 16.4626 91.6671 32.5688 92.5763 52.7016" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M92.5763 56.0788C92.5763 56.1438 92.5763 56.2736 92.5763 56.3385C91.6671 76.4714 74.9763 92.5777 54.5837 92.5777C33.6066 92.5777 16.5261 75.4972 16.5261 54.5201C16.5261 33.543 33.6066 16.4626 54.5837 16.4626C74.9763 16.4626 91.6671 32.5688 92.5763 52.7016" stroke="#2E2E2E" strokeWidth="2.14" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <path className="wz-draw" pathLength={1} d="M106.8 66.4043C101.409 90.239 80.0426 108.099 54.5843 108.099C25.0995 108.099 1.07 84.0692 1.07 54.5844C1.07 25.0995 25.0995 1.07 54.5843 1.07C80.0426 1.07 101.409 18.9298 106.8 42.7645" stroke="#2E2E2E" strokeWidth="2.14" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <path className="bw-ring bw-ring-b" d="M54.5198 77.4458C41.9205 77.4458 31.7243 67.2495 31.7243 54.5853C31.7243 41.9211 41.9205 31.7248 54.5198 31.7248C67.119 31.7248 77.3154 41.9211 77.3154 54.5853C77.3154 67.2495 67.184 77.4458 54.5198 77.4458Z" fill="#ffffff"/>
    <path className="wz-draw" pathLength={1} d="M54.5198 77.4458C41.9205 77.4458 31.7243 67.2495 31.7243 54.5853C31.7243 41.9211 41.9205 31.7248 54.5198 31.7248C67.119 31.7248 77.3154 41.9211 77.3154 54.5853C77.3154 67.2495 67.184 77.4458 54.5198 77.4458Z" fill="none" stroke="#2E2E2E" strokeWidth="2.14" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <path className="wz-fill bw-ring bw-ring-c" d="M62.1821 54.5851C62.1821 58.8065 58.7401 62.1836 54.5836 62.1836C50.3622 62.1836 46.9851 58.7415 46.9851 54.5851C46.9851 50.4286 50.3622 46.9866 54.5836 46.9866C58.7401 46.9866 62.1821 50.3637 62.1821 54.5851Z" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M62.1821 54.5851C62.1821 58.8065 58.7401 62.1836 54.5836 62.1836C50.3622 62.1836 46.9851 58.7415 46.9851 54.5851C46.9851 50.4286 50.3622 46.9866 54.5836 46.9866C58.7401 46.9866 62.1821 50.3637 62.1821 54.5851Z" fill="none" stroke="#2E2E2E" strokeWidth="2.14" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <g className="bw-arrow">
      <path className="wz-draw" pathLength={1} d="M106.606 66.014H126.089L118.491 54.5837L126.089 43.1535H103.229L92.5129 52.7653L90.4997 54.5837L103.164 66.014H106.606Z" fill="#ffffff" stroke="#2E2E2E" strokeWidth="2.14" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="wz-draw" pathLength={1} d="M62.1813 54.5846H90.6271" stroke="#2E2E2E" strokeWidth="2.14" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
  </g>, "wz-target");
}

// "ועוד משהו קטן…" — chat bubble with a bell (Figma 3458:230)
export function NotifyIcon() {
  const st = { stroke: '#2E2E2E', strokeWidth: 2.13462, strokeMiterlimit: 22.9256, strokeLinejoin: 'round' as const };
  return box(<g transform="translate(24.68 27)">
    <path className="wz-draw" pathLength={1} d="M81.7558 45.7284V78.2087C81.7558 79.8993 80.3725 81.2826 78.6819 81.2826H29.4491L15.1558 92.9119V81.2826H4.14115C2.45054 81.2826 1.06731 79.8993 1.06731 78.2087V18.1662C1.06731 16.4756 2.45054 15.0924 4.14115 15.0924H53.2714" {...st}/>
    <path className="wz-draw bw-scribble bw-scribble-1" pathLength={1} d="M13.1079 36.1995H39.9015" {...st}/>
    <path className="wz-draw bw-scribble bw-scribble-2" pathLength={1} d="M13.1079 48.1873H53.324" {...st}/>
    <path className="wz-draw bw-scribble bw-scribble-3" pathLength={1} d="M13.1079 60.2264H70.1277" {...st}/>
    <path className="wz-fill" d="M90.928 39.8362C99.7909 30.9733 99.7909 16.5774 90.928 7.7145C82.065 -1.14842 67.6692 -1.14842 58.8063 7.7145C49.9434 16.5774 49.9434 30.9733 58.8063 39.8362C67.6692 48.7504 82.0138 48.7504 90.928 39.8362Z" fill="#8B7CF6"/>
    <path className="wz-draw" pathLength={1} d="M90.928 39.8362C99.7909 30.9733 99.7909 16.5774 90.928 7.7145C82.065 -1.14842 67.6692 -1.14842 58.8063 7.7145C49.9434 16.5774 49.9434 30.9733 58.8063 39.8362C67.6692 48.7504 82.0138 48.7504 90.928 39.8362Z" fill="none" {...st}/>
    <g className="bw-bell">
      <path className="wz-draw" pathLength={1} d="M74.8388 13.5554C77.8615 13.5554 80.3205 15.6558 80.8328 18.6272L82.5747 29.4369H67.1542L68.896 18.6272C69.3571 15.707 71.8162 13.5554 74.8388 13.5554Z" {...st}/>
      <path className="wz-draw" pathLength={1} d="M64.7472 29.4371H84.9834" {...st}/>
      <path className="wz-draw" pathLength={1} d="M74.8394 12.0697V13.5555" {...st}/>
      <path className="wz-draw bw-clapper" pathLength={1} d="M74.8394 30.1028V32.4082" {...st}/>
    </g>
  </g>, "wz-notify");
}

// Leaving mid-way — a running shoe (from the "BRIEF Writting Studio" export)
export function ShoeIcon() {
  const st = { stroke: '#2E2E2E', strokeWidth: 2.38974, strokeMiterlimit: 10, strokeLinejoin: 'round' as const };
  return box(<g transform="translate(-7580 -1117.5)">
    <g className="bw-shoe">
      <path className="wz-fill" d="M7627.56 1144.64C7627.74 1145.84 7628.18 1147.68 7628.95 1149.66C7629.79 1151.8 7631.03 1154.11 7632.78 1155.92C7637.76 1163.1 7637.68 1169.98 7635.57 1175.66C7633.47 1181.3 7629.36 1185.76 7626.18 1188.19L7605.03 1167.03L7627.56 1144.64Z" fill="#8B7CF6"/>
      <path className="wz-draw" pathLength={1} d="M7630.68 1140.77L7602.39 1169.06C7598.54 1172.91 7598.54 1179.15 7602.39 1183.01L7662.62 1243.23H7711.99V1228.8C7711.99 1219.3 7704.29 1211.6 7694.79 1211.6H7693.26C7684.96 1211.6 7677.85 1205.68 7676.36 1197.53L7671.07 1168.94L7670.14 1168.01C7667.04 1164.91 7661.99 1164.91 7658.88 1168.01L7658.13 1168.76C7654.82 1172.08 7649.47 1172.08 7646.16 1168.76L7630.41 1153.02C7627.1 1149.7 7627.1 1144.35 7630.41 1141.04L7630.68 1140.77Z" {...st}/>
      <path className="wz-draw" pathLength={1} d="M7626.2 1188.68L7630.44 1184.44C7639.14 1175.75 7639.14 1161.68 7630.44 1152.99" {...st}/>
      <path className="wz-draw" pathLength={1} d="M7604.49 1166.97L7667.96 1230.45H7711.99" {...st}/>
      <path className="wz-draw" pathLength={1} d="M7673.91 1184.29H7660.46" {...st}/>
      <path className="wz-draw" pathLength={1} d="M7676.45 1198.06H7663.9" {...st}/>
      <path className="wz-draw" pathLength={1} d="M7662.62 1243.23H7630" {...st}/>
    </g>
    <path className="wz-draw bw-speed bw-speed-1" pathLength={1} d="M7629.22 1229.22H7607.65" {...st}/>
    <path className="wz-draw bw-speed bw-speed-2" pathLength={1} d="M7617.57 1215.21H7596" {...st}/>
    <path className="wz-draw bw-speed bw-speed-3" pathLength={1} d="M7630 1243.23H7596" {...st}/>
  </g>, "wz-shoe");
}

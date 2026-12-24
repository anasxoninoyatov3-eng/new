export default function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
  <defs>
    <radialGradient id="peel" cx="36%" cy="30%" r="76%">
      <stop offset="0" stopColor="#FFB42E"/>
      <stop offset=".35" stopColor="#FF9E1B"/>
      <stop offset=".78" stopColor="#FF7200"/>
      <stop offset="1" stopColor="#FF5500"/>
    </radialGradient>
  </defs>
  <symbol id="mandarin" viewBox="0 0 200 200">
    <circle cx="100" cy="111" r="84" fill="url(#peel)"/>
    <ellipse cx="68" cy="64" rx="26" ry="15" transform="rotate(-36 68 64)" fill="#fff" opacity=".2"/>
    <path d="M100 30C92 24 83 24 73 30c9-1 13-4 16-9-7-2-12-7-14-13 10 1 17 5 20 10 0-7 2-12 7-16 4 6 5 11 3 16 5-5 12-9 22-9-3 7-9 11-16 13 3 4 8 7 15 7-10 6-19 5-26 1z" fill="#009E3C"/>
    <path d="M100 32c-1-6 0-12 3-16" fill="none" stroke="#006B29" strokeWidth="3.5" strokeLinecap="round"/>
    <path d="M58 80q9-6 18-3M124 77q9-3 18 3" fill="none" stroke="#D75400" strokeWidth="3.5" strokeLinecap="round" opacity=".55"/>
    <ellipse cx="69" cy="102" rx="10" ry="11.5" fill="#1F1A17"/>
    <ellipse cx="131" cy="102" rx="10" ry="11.5" fill="#1F1A17"/>
    <circle cx="72.5" cy="97.5" r="3.6" fill="#fff"/><circle cx="134.5" cy="97.5" r="3.6" fill="#fff"/>
    <circle cx="66.5" cy="106" r="1.6" fill="#fff"/><circle cx="128.5" cy="106" r="1.6" fill="#fff"/>
    <ellipse cx="50" cy="122" rx="13" ry="7" fill="#FF3D00" opacity=".22"/><ellipse cx="150" cy="122" rx="13" ry="7" fill="#FF3D00" opacity=".22"/>
    <g fill="#B84300" opacity=".65"><circle cx="45" cy="119" r="2"/><circle cx="53" cy="124" r="2"/><circle cx="57" cy="117" r="1.6"/><circle cx="155" cy="119" r="2"/><circle cx="147" cy="124" r="2"/><circle cx="143" cy="117" r="1.6"/></g>
    <path d="M84 118q16 4 32 0c-1 14-8 21-16 21s-15-7-16-21z" fill="#3B1606"/>
    <path d="M91 134q9-8 18 0c-5 5-13 5-18 0z" fill="#FF7A7A"/>
  </symbol>
  <symbol id="i-send" viewBox="0 0 24 24"><path d="M21 4 3 11l6 2.5L11.500 20l3-4.500 4.500 3z"/><path d="M9 13.500 21 4"/></symbol>
  <symbol id="i-gift" viewBox="0 0 24 24"><rect x="3.500" y="9" width="17" height="11.500" rx="2.500"/><path d="M2.500 9h19M12 9v11.500M12 9C9 9 6.500 7.500 7.500 5.200 9 2.800 12 6 12 9zm0 0c3 0 5.500-1.500 4.500-3.800C15 2.800 12 6 12 9z"/></symbol>
  <symbol id="i-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/></symbol>
  <symbol id="i-check" viewBox="0 0 24 24"><path d="M4.500 12.500l5 5 10-11"/></symbol>
  <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 4.500 6v6c0 4.500 3 7.500 7.500 9 4.500-1.500 7.500-4.500 7.500-9V6z"/><path d="M8.500 12l2.500 2.500 4.500-5"/></symbol>
  <symbol id="i-wallet" viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18M16 15h1.500M7 6l8-3 1.500 3"/></symbol>
  <symbol id="i-phone" viewBox="0 0 24 24"><path d="M6.500 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 5.500 5.500l1.500-2 4.500 1.500v3a2.500 2.500 0 0 1-2.700 2.500C10 19.500 4.500 14 4 6.200a2.500 2.500 0 0 1 2.500-2.700z"/></symbol>
  <symbol id="i-insta" viewBox="0 0 24 24"><rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/></symbol>
  <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6-7-11.500a7 7 0 0 1 14 0C19 15 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></symbol>
  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4 12h15M13 6l6 6-6 6"/></symbol>
  <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></symbol>
</svg>
  );
}

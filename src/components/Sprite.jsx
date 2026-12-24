export default function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
  <defs>
    <radialGradient id="peel" cx="40%" cy="30%" r="74%">
      <stop offset="0" stopColor="#FF9D1C"/>
      <stop offset=".45" stopColor="#FF8A06"/>
      <stop offset=".82" stopColor="#FB7300"/>
      <stop offset="1" stopColor="#EE6100"/>
    </radialGradient>
  </defs>
  {/* Мандаринка как на логотипе магазина: хвостик справа сверху, лицо слегка наклонено. */}
  <symbol id="mandarin" viewBox="0 0 200 200">
    <circle cx="100" cy="111" r="85" fill="url(#peel)"/>
    <path d="M103 31l14-4-6-11 12 7 6-13 4 13 14-4-9 10 11 7-16-2-7 7-7-7z" fill="#079A43" stroke="#079A43" strokeWidth="3" strokeLinejoin="round"/>
    <path d="M68 73q7-6 15-4M114 60q8-4 14 1" fill="none" stroke="#C95500" strokeWidth="3.5" strokeLinecap="round" opacity=".7"/>
    <ellipse cx="79" cy="91" rx="7" ry="8" transform="rotate(-16 79 91)" fill="#1F140E"/>
    <ellipse cx="112" cy="81" rx="7" ry="8" transform="rotate(-16 112 81)" fill="#1F140E"/>
    <circle cx="81" cy="87.5" r="2.4" fill="#fff"/><circle cx="114" cy="77.5" r="2.4" fill="#fff"/>
    <path d="M90 99q11 1 21-6c0 9-4 14-9 15s-11-2-12-9z" fill="#3B1606"/>
    <path d="M97 106q5-5 10-2c-3 4-7 4-10 2z" fill="#FF6F61"/>
    <g fill="#D65A00" opacity=".65"><circle cx="61" cy="105" r="1.7"/><circle cx="69" cy="108" r="1.7"/><circle cx="64" cy="112" r="1.5"/><circle cx="127" cy="86" r="1.7"/><circle cx="135" cy="85" r="1.7"/><circle cx="132" cy="92" r="1.5"/></g>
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

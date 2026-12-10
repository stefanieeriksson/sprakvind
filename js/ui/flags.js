// ui/flags.js: Flags for the ticket office, drawn as small SVGs (flag emoji show as letters on Windows).

// Ticket office: destination countries are drawn as simple SVG flags (flag emoji show as letters on Windows).
// A language file lists the countries it sells tickets to ("countries" in the ticket shop) and skips its own (meta.home).
const FLAGS = {
  fr: '<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>',
  it: '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>',
  de: '<rect width="30" height="7" fill="#1a1a1a"/><rect y="6.67" width="30" height="6.67" fill="#dd0000"/><rect y="13.33" width="30" height="6.67" fill="#ffce00"/>',
  es: '<rect width="30" height="20" fill="#c60b1e"/><rect y="5" width="30" height="10" fill="#ffc400"/>',
  pt: '<rect width="30" height="20" fill="#da291c"/><rect width="12" height="20" fill="#046a38"/><circle cx="12" cy="10" r="4.4" fill="none" stroke="#ffe000" stroke-width="1.5"/><rect x="10.3" y="7.9" width="3.4" height="4.2" rx=".8" fill="#fff" stroke="#da291c" stroke-width=".9"/>',
  se: '<rect width="30" height="20" fill="#006aa7"/><rect x="9" width="4" height="20" fill="#fecc00"/><rect y="8" width="30" height="4" fill="#fecc00"/>',
  no: '<rect width="30" height="20" fill="#ba0c2f"/><rect x="8" width="6" height="20" fill="#fff"/><rect y="7" width="30" height="6" fill="#fff"/><rect x="9.5" width="3" height="20" fill="#00205b"/><rect y="8.5" width="30" height="3" fill="#00205b"/>',
  dk: '<rect width="30" height="20" fill="#c8102e"/><rect x="9" width="3.5" height="20" fill="#fff"/><rect y="8.25" width="30" height="3.5" fill="#fff"/>',
  fi: '<rect width="30" height="20" fill="#fff"/><rect x="8.5" width="5" height="20" fill="#002f6c"/><rect y="7.5" width="30" height="5" fill="#002f6c"/>',
  ie: '<rect width="10" height="20" fill="#169b62"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ff883e"/>',
  nl: '<rect width="30" height="7" fill="#ae1c28"/><rect y="6.67" width="30" height="6.67" fill="#fff"/><rect y="13.33" width="30" height="6.67" fill="#21468b"/>',
  be: '<rect width="10" height="20" fill="#1a1a1a"/><rect x="10" width="10" height="20" fill="#fdda24"/><rect x="20" width="10" height="20" fill="#ef3340"/>',
  at: '<rect width="30" height="20" fill="#ed2939"/><rect y="6.67" width="30" height="6.67" fill="#fff"/>',
  gr: '<rect width="30" height="20" fill="#0d5eaf"/><path d="M0 3.33h30M0 10h30M0 16.67h30" stroke="#fff" stroke-width="2.22"/><rect width="11.1" height="11.1" fill="#0d5eaf"/><path d="M5.55 0v11.1M0 5.55h11.1" stroke="#fff" stroke-width="2.22"/>',
  ch: '<rect width="30" height="20" fill="#da291c"/><rect x="13.2" y="4" width="3.6" height="12" fill="#fff"/><rect x="9" y="8.2" width="12" height="3.6" fill="#fff"/>',
  jp: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
  cn: '<rect width="30" height="20" fill="#de2910"/><path d="M5 2.2l1.06 3.26h3.43l-2.78 2.02 1.06 3.26L5 8.72l-2.77 2.02 1.06-3.26L.5 5.46h3.43z" fill="#ffde00"/><g fill="#ffde00"><circle cx="10.2" cy="2.4" r=".9"/><circle cx="12" cy="4.4" r=".9"/><circle cx="12" cy="7.2" r=".9"/><circle cx="10.2" cy="9.2" r=".9"/></g>',
  in: '<rect width="30" height="20" fill="#fff"/><rect width="30" height="6.67" fill="#ff9933"/><rect y="13.33" width="30" height="6.67" fill="#138808"/><circle cx="15" cy="10" r="2.9" fill="none" stroke="#000080" stroke-width=".6"/><g stroke="#000080" stroke-width=".25"><path d="M12.1 10h5.8M15 7.1v5.8M12.95 7.95l4.1 4.1M17.05 7.95l-4.1 4.1"/><path d="M12.2 9.25l5.6 1.5M12.2 10.75l5.6-1.5M14.25 7.2l1.5 5.6M15.75 7.2l-1.5 5.6"/><path d="M12.5 8.55l5 2.9M12.5 11.45l5-2.9M13.55 7.5l2.9 5M16.45 7.5l-2.9 5"/></g><circle cx="15" cy="10" r=".6" fill="#000080"/>',
  ma: '<rect width="30" height="20" fill="#c1272d"/><path d="M15 5.2l1.41 4.34h4.56l-3.69 2.68 1.41 4.34L15 13.88l-3.69 2.68 1.41-4.34-3.69-2.68h4.56z" fill="none" stroke="#006233" stroke-width=".9" stroke-linejoin="round"/>',
  gb: '<rect width="30" height="20" fill="#012169"/><path d="M0 0l30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.4"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/>'
};
const CNAMES = {
  fr: 'France',
  it: 'Italy',
  de: 'Germany',
  es: 'Spain',
  pt: 'Portugal',
  se: 'Sweden',
  no: 'Norway',
  dk: 'Denmark',
  fi: 'Finland',
  ie: 'Ireland',
  nl: 'Netherlands',
  be: 'Belgium',
  at: 'Austria',
  gr: 'Greece',
  ch: 'Switzerland',
  jp: 'Japan',
  cn: 'China',
  in: 'India',
  ma: 'Morocco',
  gb: 'United Kingdom'
};
const flagSvg = k =>
  FLAGS[k] ? `<svg class="flag" viewBox="0 0 30 20" aria-hidden="true">${FLAGS[k]}</svg>` : '';

(() => {
  const paths = {
    radio: '<circle cx="12" cy="10" r="2" fill="currentColor"/><path d="m8 22 4-12 4 12M9 19h6M7.5 5.5a6.4 6.4 0 0 0 0 9M16.5 5.5a6.4 6.4 0 0 1 0 9M5 3a10 10 0 0 0 0 14M19 3a10 10 0 0 1 0 14"/>',
    speaker: '<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
    muted: '<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6M22 9l-6 6"/>',
    expand: '<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
    shrink: '<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>',
    arrow: '<path d="M2 12h19m-8-8 8 8-8 8"/>',
    back: '<path d="M22 12H3m8-8-8 8 8 8"/>',
    play: '<path fill="currentColor" stroke="none" d="M5 2v20l16-10z"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 17v-6h-2m2-4v1"/>',
    book: '<path d="M5 3h15v18H5zM2 7h5m-5 5h5m-5 5h5m4-10h6m-6 4h6"/>',
    tape: '<rect x="2" y="5" width="20" height="14" rx="1"/><circle cx="8" cy="11" r="2"/><circle cx="16" cy="11" r="2"/><path d="m6 19 2-3h8l2 3"/>',
    map: '<path d="m2 6 6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15M16 6v15"/>',
    settings: '<path d="M2 6h4m4 0h12M2 12h12m4 0h4M2 18h6m4 0h10"/><circle cx="8" cy="6" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="18" r="2"/>',
    close: '<path d="M4 4l16 16M20 4 4 20"/>',
    phone: '<path d="M3 4 8 2l3 6-3 3q2 4 6 5l2-3 6 3-1 5C13 24 0 11 3 4Z"/>',
    bolt: '<path d="m14 2-10 12h7l-1 8 10-13h-7z" fill="currentColor"/>',
    talk: '<path d="M3 4h18v13H9l-6 4zM7 9h10M7 13h6"/>',
    inspect: '<circle cx="10" cy="10" r="7"/><path d="m15 15 7 7"/>',
    lock: '<path d="M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3M12 14v3"/>',
    check: '<path d="m3 12 6 6L21 5"/>',
    clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 5v8l4 2"/>',
    menu: '<path d="M2 5h20M2 12h20M2 19h20"/>'
  };
  window.icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${paths[name]}</svg>`;

  // Les deux lignes de la manchette sont dessinées sur une grille de 307 × 204.
  window.masthead = `<svg viewBox="0 0 307 204" role="img" aria-label="DystoGuill" fill="currentColor" fill-rule="evenodd">
    <path d="M1 1h32q26 0 26 27v45q0 26-26 26H1zm25 19v60h3q5 0 5-6V26q0-6-5-6z"/>
    <path d="M59 1h26l6 35 6-35h25l-19 62v36H78V63z"/>
    <path d="M178 37h-24V25q0-8-5-8t-5 8q0 5 5 9l17 12q13 9 13 24 0 30-30 30-29 0-29-26V62h24v13q0 8 5 8t5-8q0-7-6-11l-17-12q-11-8-11-24 0-28 29-28t29 25z"/>
    <path d="M181 1h60v21h-17v77h-26V22h-17z"/>
    <path d="M244 30q0-30 31-30t31 30v40q0 30-31 30t-31-30zm26-5v50q0 8 5 8t5-8V25q0-8-5-8t-5 8z"/>
    <path d="M68 142H40v-13q0-7-6-7t-6 7v50q0 7 6 7t6-7v-14h-7v-16h35v54H51l-3-7q-6 8-20 8-27 0-27-29v-41q0-30 33-30 34 0 34 30z"/>
    <path d="M74 105h28v73q0 8 6 8t6-8v-73h28v69q0 30-34 30t-34-30z"/>
    <path d="M149 105h30v98h-30zM186 105h29v77h28v21h-57zM248 105h29v77h29v21h-58z"/>
  </svg>`;
})();

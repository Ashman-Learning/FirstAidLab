/* First Aid Lab — stripped-down diagrams (Principle 17).
   Fixed conventions used in every diagram:
   grey-blue = casualty · orange = your hands / your action · red = hazard or error
   green = correct · arrows = movement · labels are real text so they can be audited. */
(function () {
  const K = { body: '#d3dee6', line: '#46616f', hand: '#e07b39', haz: '#c8402f', ok: '#2e8b57', ink: '#1d3640', air: '#3d8fd1', tongue: '#e59aa6' };
  const defs = `<defs>
    <marker id="ah-o" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${K.hand}"/></marker>
    <marker id="ah-k" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${K.ink}"/></marker>
    <marker id="ah-b" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${K.air}"/></marker>
  </defs>`;
  const svg = (inner, label, h = 220) => `<svg class="dg" viewBox="0 0 360 ${h}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${defs}${inner}</svg>`;
  const T = (x, y, s, a = 'start', cls = '') => `<text x="${x}" y="${y}" text-anchor="${a}"${cls ? ` class="${cls}"` : ''}>${s}</text>`;
  const lead = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${K.ink}" stroke-width="1" stroke-dasharray="3 2"/>`;
  const arrow = (x1, y1, x2, y2, c = 'o', w = 3) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c === 'o' ? K.hand : c === 'b' ? K.air : K.ink}" stroke-width="${w}" marker-end="url(#ah-${c})"/>`;
  const tick = (x, y) => `<g transform="translate(${x} ${y})"><circle r="11" fill="${K.ok}"/><path d="M-5 0l3.5 4 6.5-8" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>`;
  const cross = (x, y) => `<g transform="translate(${x} ${y})"><circle r="11" fill="${K.haz}"/><path d="M-4.5-4.5l9 9M4.5-4.5l-9 9" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></g>`;
  // Casualty seen from above, lying on back, head at top (before rotation)
  const personTop = (x, y, s = 1, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})" fill="${K.body}" stroke="${K.line}" stroke-width="2">
    <rect x="-37" y="-42" width="11" height="60" rx="5"/><rect x="26" y="-42" width="11" height="60" rx="5"/>
    <rect x="-20" y="22" width="17" height="64" rx="7"/><rect x="3" y="22" width="17" height="64" rx="7"/>
    <rect x="-25" y="-46" width="50" height="72" rx="12"/><circle cx="0" cy="-62" r="14"/></g>`;
  const box = (x, y, w, h, fill = '#fff', stroke = K.line) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const handO = (x, y, rx = 13, ry = 9, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${K.hand}" opacity=".92"/>`;
  // Side-view profile of a person lying on their back: feet to the LEFT, face UP.
  // Drawn as an upright left-facing profile, then rotated 90°. tilt > 0 = head tilted back (chin up).
  const headSide = (x, y, s, tilt, state, hands, len = 220) => {
    const blocked = state === 'blocked';
    const tongue = blocked
      ? `<ellipse cx="-3" cy="22" rx="11" ry="7" transform="rotate(70 -3 22)" fill="${K.tongue}" stroke="${K.haz}" stroke-width="2"/>`
      : `<ellipse cx="-17" cy="19" rx="10" ry="6" transform="rotate(20 -17 19)" fill="${K.tongue}" stroke="${K.line}" stroke-width="1.5"/>`;
    const hand = hands ? `<rect x="-49" y="-29.5" width="30" height="11" rx="5.5" transform="rotate(-72 -34 -24)" fill="${K.hand}"/>
        <circle cx="-25" cy="38" r="5.5" fill="${K.hand}"/><circle cx="-14" cy="42" r="5.5" fill="${K.hand}"/>` : '';
    return `<g transform="translate(${x} ${y}) scale(${s}) rotate(90)">
      <path d="M-16 40 H30 V${len} H-16z" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
      <path d="M-2 46 V ${len - 20}" stroke="${K.air}" stroke-width="6" stroke-linecap="round" opacity=".6"/>
      <g transform="rotate(${tilt} 6 46)">
        <path d="M0 -40 C 22 -40 36 -24 34 -6 C 33 10 26 20 22 28 L 20 52 L -10 52 L -11 36 Q -20 32 -26 30 Q -32 27 -31 21 L -32 16 L -30 13 L -33 10 L -30 7 L -42 2 L -33 -10 Q -34 -16 -30 -22 Q -24 -38 0 -40 Z" fill="${K.body}" stroke="${K.line}" stroke-width="2" stroke-linejoin="round"/>
        <path d="M-28 12 Q -6 14 -3 30 L -2 52" fill="none" stroke="${K.air}" stroke-width="6" stroke-linecap="round" opacity=".6"/>
        ${tongue}${hand}
      </g>
    </g>`;
  };
  const limb = (pts, w = 12) => { const d = 'M' + pts.map(p => p.join(' ')).join(' L '); return `<path d="${d}" stroke="${K.line}" stroke-width="${w + 4}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${K.body}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };

  const D = {};

  D.legend = () => svg(`
    ${personTop(48, 105, .55)}${T(48, 175, 'Casualty', 'middle')}${T(48, 192, '(grey-blue)', 'middle', 'sm')}
    ${handO(140, 80, 16, 11)}${arrow(140, 108, 140, 140)}${T(140, 175, 'Your hands', 'middle')}${T(140, 192, 'and actions', 'middle', 'sm')}
    <path d="M232 62 l-22 38 h44z" fill="#fde6e2" stroke="${K.haz}" stroke-width="2.5"/>${T(232, 95, '!', 'middle', 'big')}
    ${T(232, 175, 'Danger', 'middle')}${T(232, 192, 'or error', 'middle', 'sm')}
    ${tick(310, 70)}${cross(310, 110)}${T(310, 175, 'Correct /', 'middle')}${T(310, 192, 'incorrect', 'middle', 'sm')}`,
    'Diagram key: grey-blue casualty, orange hands and actions, red danger, green tick correct, red cross incorrect');

  D.chain = () => {
    const L = [['D', 'Danger'], ['R', 'Response'], ['S', 'Send for help'], ['A', 'Airway'], ['B', 'Breathing'], ['C', 'CPR'], ['D', 'Defibrillation']];
    let s = '';
    L.forEach((l, i) => {
      const row = i < 4 ? 0 : 1, col = row ? i - 4 : i, w = 80, gap = 8;
      const x0 = row ? 50 + col * (w + 22) : 8 + col * (w + gap), y0 = 18 + row * 98;
      s += box(x0, y0, w, 78, '#f3f8fa') + T(x0 + w / 2, y0 + 38, l[0], 'middle', 'big') + T(x0 + w / 2, y0 + 62, l[1], 'middle', 'sm');
      if (i < 6 && i !== 3) s += arrow(x0 + w + 1, y0 + 39, x0 + w + (row ? 19 : 7), y0 + 39, 'k', 2);
    });
    s += `<path d="M330 96 V106 H90 V112" fill="none" stroke="${K.ink}" stroke-width="2" marker-end="url(#ah-k)"/>`;
    return svg(s, 'DRSABCD in order: Danger, Response, Send for help, Airway, Breathing, CPR, Defibrillation');
  };

  D.scene = () => svg(`
    <rect x="0" y="150" width="360" height="52" fill="#e3e6e8"/><line x1="0" y1="176" x2="360" y2="176" stroke="#fff" stroke-width="3" stroke-dasharray="14 10"/>
    <rect x="262" y="158" width="62" height="28" rx="7" fill="#fde6e2" stroke="${K.haz}" stroke-width="2.5"/>${arrow(258, 172, 222, 172, 'k', 2)}
    ${personTop(150, 118, .42, -90)}
    <line x1="30" y1="30" x2="30" y2="140" stroke="${K.line}" stroke-width="5"/><path d="M30 34 C 60 60, 80 90, 104 112" fill="none" stroke="${K.haz}" stroke-width="3"/>
    <circle cx="300" cy="62" r="13" fill="${K.hand}"/>${T(300, 37, 'You: STOP', 'middle')}
    ${T(42, 24, 'Fallen power line')}${T(214, 214, 'Moving traffic')}${lead(262, 204, 280, 188)}
    ${T(200, 112, 'Casualty')}`, 'A casualty near a fallen power line and moving traffic; you stop before approaching');

  D.talkTouch = () => svg(`
    ${personTop(110, 120, .95)}
    ${handO(78, 70, 14, 9, 20)}${handO(142, 70, 14, 9, -20)}
    <path d="M196 30 h150 a10 10 0 0 1 10 10 v44 a10 10 0 0 1 -10 10 h-118 l-18 16 v-16 h-14 a10 10 0 0 1 -10 -10 v-44 a10 10 0 0 1 10 -10z" fill="#fff" stroke="${K.ink}" stroke-width="1.5"/>
    ${T(206, 52, '“Can you hear me?')}${T(206, 70, 'Open your eyes.')}${T(206, 88, 'Squeeze my hand.”', 'start')}
    ${T(210, 150, 'Squeeze both')}${T(210, 168, 'shoulders firmly')}${lead(206, 150, 152, 74)}
    ${T(210, 198, 'Do not shake', 'start', 'warn')}`, 'Talk loudly and squeeze both shoulders to check for a response');

  D.responseDecision = () => svg(`
    ${box(100, 8, 160, 38, '#f3f8fa')}${T(180, 32, 'Talk and touch', 'middle')}
    ${arrow(150, 48, 90, 80, 'k', 2)}${arrow(210, 48, 270, 80, 'k', 2)}
    ${box(8, 84, 164, 128, '#eaf6ee', K.ok)}${T(90, 106, 'Opens eyes,', 'middle')}${T(90, 124, 'answers sensibly', 'middle')}
    ${T(90, 154, 'RESPONSIVE', 'middle', 'b')}${T(90, 176, 'Find out what is', 'middle', 'sm')}${T(90, 194, 'wrong; get help', 'middle', 'sm')}
    ${box(188, 84, 164, 128, '#fff2ea', K.hand)}${T(270, 106, 'No response', 'middle')}${T(270, 124, 'to talk and touch', 'middle')}
    ${T(270, 154, 'UNRESPONSIVE', 'middle', 'b')}${T(270, 176, 'Continue', 'middle', 'sm')}${T(270, 194, 'S → A → B …', 'middle', 'sm')}`,
    'If the person opens their eyes and answers, they are responsive; if there is no response, treat as unresponsive and continue DRSABCD');

  D.call = () => svg(`
    <rect x="22" y="14" width="96" height="176" rx="14" fill="#fff" stroke="${K.ink}" stroke-width="2.5"/>
    <rect x="32" y="34" width="76" height="112" rx="4" fill="#eaf5f2"/>${T(70, 92, '000', 'middle', 'big')}
    <path d="M58 160 h8 l10 -8 v24 l-10 -8 h-8z" fill="${K.hand}"/><path d="M82 157 q6 7 0 14" stroke="${K.hand}" stroke-width="2" fill="none"/>
    ${T(70, 206, 'Speaker on', 'middle', 'sm')}
    ${T(142, 30, 'Tell the call-taker:', 'start', 'b')}
    ${[['Exact location', 62], ['What happened', 96], ['Responding?', 130], ['Breathing normally?', 164]].map(([s, y]) => `<circle cx="152" cy="${y - 5}" r="5" fill="${K.hand}"/>` + T(166, y, s)).join('')}
    ${T(142, 204, 'Stay on the line', 'start', 'warn')}`, 'Call 000 on speaker and tell the call-taker the location, what happened, and whether the person responds and breathes normally');

  D.delegate = () => svg(`
    <circle cx="60" cy="110" r="16" fill="${K.hand}"/>${T(60, 148, 'You', 'middle')}
    ${arrow(82, 100, 196, 52, 'o', 3)}${arrow(82, 120, 196, 170, 'o', 3)}
    <circle cx="220" cy="48" r="15" fill="#fff" stroke="${K.ink}" stroke-width="2"/>${T(244, 40, '“You in the red')}${T(244, 58, 'shirt: call 000.”')}
    <circle cx="220" cy="172" r="15" fill="#fff" stroke="${K.ink}" stroke-width="2"/>${T(244, 164, '“You: get the')}${T(244, 182, 'AED now.”')}
    ${T(10, 210, 'One named person, one clear job', 'start', 'sm')}`, 'Point to specific bystanders: one calls 000, another fetches the AED');

  D.aedSign = () => svg(`
    <rect x="40" y="30" width="130" height="130" rx="14" fill="${K.ok}"/>
    <path d="M105 128 C 60 98, 58 62, 84 58 C 96 56, 103 66, 105 72 C 107 66, 114 56, 126 58 C 152 62, 150 98, 105 128z" fill="#fff"/>
    <path d="M110 66 l-14 26 h11 l-6 22 l20 -30 h-11 l7 -18z" fill="${K.ok}"/>
    ${T(105, 186, 'AED sign', 'middle', 'b')}
    ${T(196, 66, 'Look for this sign in')}${T(196, 86, 'schools, gyms, shops,')}${T(196, 106, 'stations and offices.')}
    ${T(196, 140, 'Send someone to')}${T(196, 160, 'fetch it straight away.', 'start', 'b')}`, 'Green AED sign showing a heart with a lightning bolt');

  D.airwayBlocked = () => svg(`
    <line x1="0" y1="190" x2="360" y2="190" stroke="${K.line}" stroke-width="2"/>
    ${headSide(250, 140, 1.25, 0, 'blocked', false)}
    ${T(12, 24, 'Head flat: the relaxed tongue', 'start', 'b')}${T(12, 42, 'falls back and blocks the airway', 'start', 'b')}
    ${lead(150, 66, 214, 128)}${T(150, 62, 'Tongue', 'end')}
    ${T(12, 112, 'Airway (blue)')}${lead(62, 118, 120, 150)}${cross(336, 74)}
    ${T(180, 212, 'Side view: lying on back, feet to the left', 'middle', 'sm')}`, 'Side view of an unconscious person lying flat: the tongue has fallen back and blocks the airway');

  D.airwayOpen = (lab = true) => svg(`
    <line x1="0" y1="190" x2="360" y2="190" stroke="${K.line}" stroke-width="2"/>
    ${headSide(250, 140, 1.25, 24, 'open', lab)}
    ${lab ? `${arrow(316, 92, 330, 112, 'o', 3)}${arrow(214, 86, 206, 62, 'o', 3)}
    ${T(214, 24, 'Hand on forehead:')}${T(214, 42, 'tilt the head back')}${lead(270, 46, 296, 100)}
    ${T(12, 24, 'Fingertips under the')}${T(12, 42, 'bony chin: lift')}${lead(110, 46, 210, 96)}
    ${T(12, 90, 'Tongue lifts clear:')}${T(12, 108, 'air can flow')}` : ''}
    ${tick(340, 160)}`, lab ? 'Head tilt with a hand on the forehead and chin lift with fingertips under the bony chin; the tongue lifts and the airway opens' : 'Side view of a head with the airway open');

  D.chinHot = () => svg(`
    <line x1="0" y1="190" x2="360" y2="190" stroke="${K.line}" stroke-width="2"/>
    ${headSide(250, 140, 1.25, 24, 'open', false)}
    ${T(180, 212, 'Side view: lying on back, feet to the left', 'middle', 'sm')}`, 'Side view of a head for choosing the chin-lift position');

  D.infant = () => svg(`
    <line x1="10" y1="170" x2="170" y2="170" stroke="${K.line}" stroke-width="2"/><line x1="190" y1="170" x2="350" y2="170" stroke="${K.line}" stroke-width="2"/>
    ${headSide(110, 128, .9, 0, 'open', false, 120)}${tick(150, 40)}
    ${headSide(290, 128, .9, 50, 'open', false, 120)}${cross(330, 40)}
    ${T(90, 196, 'Neutral: face up,', 'middle')}${T(90, 214, 'support the jaw', 'middle')}
    ${T(270, 196, 'Tilted far back:', 'middle')}${T(270, 214, 'can block the airway', 'middle')}
    ${T(10, 22, 'Infant under 1 year', 'start', 'b')}`, 'Infant airway: neutral head position is correct; tilting the head far back is incorrect');

  D.drain = () => svg(`
    <line x1="0" y1="176" x2="360" y2="176" stroke="${K.line}" stroke-width="2"/>
    <rect x="30" y="112" width="160" height="56" rx="20" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    <circle cx="226" cy="140" r="34" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    <path d="M238 168 q6 4 12 0" stroke="${K.line}" stroke-width="2" fill="none"/>
    ${arrow(250, 176, 262, 200, 'b', 3)}${arrow(236, 178, 238, 204, 'b', 3)}
    ${T(16, 30, 'Rolled onto side, mouth', 'start', 'b')}${T(16, 48, 'turned slightly downwards', 'start', 'b')}
    ${T(272, 120, 'Mouth open:')}${T(272, 138, 'material')}${T(272, 156, 'drains out')}
    ${T(16, 90, 'Remove anything you can see')}`, 'Person rolled onto their side with the mouth turned slightly downwards so material can drain');

  D.llf = () => svg(`
    <line x1="0" y1="186" x2="360" y2="186" stroke="${K.line}" stroke-width="2"/>
    <rect x="20" y="140" width="200" height="44" rx="16" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    <circle cx="252" cy="158" r="27" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    <circle cx="262" cy="104" r="18" fill="${K.hand}"/>
    ${arrow(246, 104, 150, 136, 'o', 2)}${arrow(110, 132, 110, 112, 'k', 2)}${arrow(140, 132, 140, 112, 'k', 2)}
    ${T(14, 26, 'LOOK: lower chest and upper', 'start')}${T(14, 44, 'abdomen rising and falling')}
    ${T(14, 78, 'Up to 10 seconds', 'start', 'b')}
    ${T(286, 74, 'LISTEN')}${T(286, 92, 'and FEEL')}${T(286, 110, 'at the')}${T(286, 128, 'mouth')}`, 'Keep the airway open; look at the chest and abdomen, and listen and feel at the mouth for up to 10 seconds');

  D.wave = () => svg(`
    ${T(10, 26, 'Normal breathing: regular', 'start', 'b')}${tick(338, 22)}
    <path d="M10 76 ${Array.from({ length: 6 }, (_, i) => `q 14 -40 28 0 q 14 40 28 0`).join(' ')}" fill="none" stroke="${K.ok}" stroke-width="3"/>
    ${T(10, 136, 'Gasping: occasional, noisy, irregular', 'start', 'b')}${cross(338, 132)}
    <path d="M10 186 H90 l8 -36 l8 36 H240 l8 -30 l8 30 H350" fill="none" stroke="${K.haz}" stroke-width="3"/>
    ${T(10, 214, 'Gasping is NOT normal breathing', 'start', 'warn')}`, 'Normal breathing is a regular wave; gasping is a flat line with occasional irregular spikes and is not normal breathing');

  D.decision = () => svg(`
    ${box(80, 6, 200, 46, '#f3f8fa')}${T(180, 26, 'Unresponsive.', 'middle')}${T(180, 44, 'Breathing normally?', 'middle', 'b')}
    ${arrow(140, 54, 90, 92, 'k', 2)}${arrow(220, 54, 270, 92, 'k', 2)}${T(98, 74, 'YES', 'end', 'b')}${T(262, 74, 'NO / UNSURE', 'start', 'b')}
    ${box(8, 96, 164, 116, '#eaf6ee', K.ok)}${T(90, 124, 'Recovery position', 'middle', 'b')}${T(90, 150, 'on their side.', 'middle', 'sm')}${T(90, 172, 'Keep checking', 'middle', 'sm')}${T(90, 192, 'breathing.', 'middle', 'sm')}
    ${box(188, 96, 164, 116, '#fff2ea', K.hand)}${T(270, 124, 'Start CPR', 'middle', 'b')}${T(270, 150, 'on their back.', 'middle', 'sm')}${T(270, 172, 'Gasping counts', 'middle', 'sm')}${T(270, 192, 'as NOT normal.', 'middle', 'sm')}`,
    'Decision: unresponsive and breathing normally means recovery position; not breathing normally or unsure means start CPR');

  D.recovery = (lab = true) => svg(`
    ${limb([[230, 100], [344, 100]], 14)}
    ${limb([[226, 108], [262, 164], [330, 168]], 14)}
    ${limb([[118, 112], [118, 184]])}
    <rect x="96" y="80" width="140" height="38" rx="14" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    <circle cx="70" cy="98" r="25" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    ${limb([[132, 98], [156, 146], [88, 124]])}
    <path d="M50 114 q 6 6 13 3" stroke="${K.line}" stroke-width="2.5" fill="none"/>
    ${lab ? `${T(6, 30, 'Mouth turned')}${T(6, 48, 'slightly down')}${lead(40, 52, 54, 112)}
    ${T(118, 30, 'Top hand')}${T(118, 48, 'under cheek')}${lead(130, 52, 92, 122)}
    ${T(226, 30, 'Top knee bent:')}${T(226, 48, 'stops rolling forward')}${lead(286, 52, 262, 160)}
    ${T(140, 204, 'Bottom arm out')}${lead(170, 192, 126, 176)}` : ''}
    ${T(350, 214, 'Seen from above', 'end', 'sm')}`,
    lab ? 'Recovery position from above: on the side, mouth turned slightly down, top hand under the cheek, top knee bent to stop rolling forward' : 'Recovery position from above');

  D.chest = (lab = true) => svg(`
    <path d="M110 20 Q 180 4 250 20 L 268 130 Q 262 200 250 214 H110 Q 98 200 92 130z" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    ${[44, 66, 88, 110].map(y => `<path d="M128 ${y} Q 150 ${y + 8} 170 ${y}" fill="none" stroke="#9fb3bf" stroke-width="2"/><path d="M190 ${y} Q 210 ${y + 8} 232 ${y}" fill="none" stroke="#9fb3bf" stroke-width="2"/>`).join('')}
    <rect x="171" y="28" width="18" height="104" rx="6" fill="#eef3f6" stroke="${K.line}" stroke-width="2"/>
    <path d="M114 140 Q 180 170 246 140" fill="none" stroke="#9fb3bf" stroke-width="2"/>
    ${lab ? `<line x1="168" y1="80" x2="192" y2="80" stroke="${K.ink}" stroke-width="1.5" stroke-dasharray="3 2"/>
    ${handO(180, 106, 15, 11)}
    ${T(6, 50, 'Breastbone')}${T(6, 68, '(sternum)')}${lead(72, 56, 170, 56)}
    ${T(282, 92, 'Lower half')}${T(282, 110, 'of the')}${T(282, 128, 'breastbone')}${lead(280, 106, 196, 106)}
    ${T(6, 190, 'Heel of hand,')}${T(6, 208, 'centre of chest')}` : ''}`,
    lab ? 'Chest from the front: heel of the hand on the lower half of the breastbone in the centre of the chest' : 'Chest from the front, for choosing the hand position');

  const kneeler = (ok) => ok
    ? `<path d="M0 0 L 0 -34 L 22 -82" stroke="${K.hand}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
       <circle cx="34" cy="-96" r="12" fill="${K.hand}"/>
       <path d="M22 -78 L 22 -16" stroke="${K.hand}" stroke-width="5" stroke-linecap="round"/>
       <line x1="22" y1="-86" x2="22" y2="-12" stroke="${K.ink}" stroke-width="1" stroke-dasharray="3 3"/>`
    : `<path d="M0 0 L 0 -34 L -4 -82" stroke="${K.hand}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
       <circle cx="-2" cy="-98" r="12" fill="${K.hand}"/>
       <path d="M-4 -76 L 18 -50 L 22 -16" stroke="${K.hand}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  D.posture = () => svg(`
    <line x1="4" y1="186" x2="174" y2="186" stroke="${K.line}" stroke-width="2"/><line x1="186" y1="186" x2="356" y2="186" stroke="${K.line}" stroke-width="2"/>
    <rect x="72" y="160" width="90" height="24" rx="10" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    <rect x="254" y="160" width="90" height="24" rx="10" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    <g transform="translate(70 184)">${kneeler(true)}</g><g transform="translate(252 184)">${kneeler(false)}</g>
    ${tick(150, 40)}${cross(332, 40)}
    ${T(90, 206, 'Arms straight, shoulders', 'middle', 'sm')}${T(90, 220, 'over hands', 'middle', 'sm')}
    ${T(272, 206, 'Elbows bent, pushing', 'middle', 'sm')}${T(272, 220, 'at an angle', 'middle', 'sm')}`,
    'Correct: arms straight with shoulders over hands. Incorrect: elbows bent, pushing at an angle', 224);

  D.depth = () => svg(`
    ${T(75, 22, 'Push down', 'middle', 'b')}${T(281, 22, 'Release fully', 'middle', 'b')}
    <rect x="20" y="40" width="110" height="164" rx="8" fill="#eef3f6" stroke="${K.line}" stroke-width="2" stroke-dasharray="4 3"/>
    <rect x="20" y="95" width="110" height="109" rx="8" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    ${arrow(75, 44, 75, 88, 'o', 4)}
    <path d="M136 40 h8 v55 h-8" fill="none" stroke="${K.ink}" stroke-width="1.5"/>${T(150, 64, '≈ 1/3')}${T(150, 82, 'of depth')}
    <rect x="226" y="40" width="110" height="164" rx="8" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    ${arrow(281, 100, 281, 52, 'k', 2)}${T(281, 132, 'Chest comes', 'middle', 'sm')}${T(281, 150, 'all the way', 'middle', 'sm')}${T(281, 168, 'back up', 'middle', 'sm')}`,
    'Compress about one-third of the chest depth, then release fully so the chest recoils');

  D.rate = () => {
    let ticks = '';
    for (let i = 0; i <= 10; i++) ticks += `<line x1="${30 + i * 30}" y1="96" x2="${30 + i * 30}" y2="${i % 2 ? 108 : 116}" stroke="${K.ink}" stroke-width="2"/>`;
    let beats = '';
    for (let i = 0; i < 10; i++) beats += `<circle cx="${45 + i * 30}" cy="80" r="7" fill="${K.hand}"/>`;
    return svg(`${T(180, 34, '100–120 compressions per minute', 'middle', 'b')}${T(180, 58, '≈ 2 every second', 'middle')}
      <line x1="30" y1="96" x2="330" y2="96" stroke="${K.ink}" stroke-width="2"/>${ticks}${beats}
      ${T(30, 140, '0 s', 'middle', 'sm')}${T(330, 140, '5 s', 'middle', 'sm')}
      ${T(180, 178, 'Steady pace. Keep pauses short.', 'middle')}`, 'About two compressions every second: 100 to 120 per minute');
  };

  D.cycle = () => svg(`
    ${box(20, 60, 140, 90, '#fff2ea', K.hand)}${T(90, 102, '30', 'middle', 'big')}${T(90, 130, 'compressions', 'middle', 'sm')}
    ${box(200, 60, 140, 90, '#eaf3fb', K.air)}${T(270, 102, '2', 'middle', 'big')}${T(270, 130, 'rescue breaths', 'middle', 'sm')}
    <path d="M162 84 H 196" stroke="${K.ink}" stroke-width="2" marker-end="url(#ah-k)"/>
    <path d="M270 152 V 186 H 90 V 156" fill="none" stroke="${K.ink}" stroke-width="2" marker-end="url(#ah-k)"/>
    ${T(180, 208, 'Repeat. Same ratio for all ages.', 'middle')}${T(180, 34, '30 : 2', 'middle', 'b')}`, 'CPR cycle: 30 compressions then 2 rescue breaths, repeated; the same ratio for all ages');

  D.breath = () => svg(`
    <line x1="0" y1="190" x2="360" y2="190" stroke="${K.line}" stroke-width="2"/>
    ${headSide(250, 140, 1.25, 24, 'open', false)}
    <circle cx="224" cy="56" r="17" fill="${K.hand}"/>${arrow(226, 76, 228, 88, 'b', 3)}
    ${arrow(70, 118, 70, 92, 'k', 2)}${arrow(110, 118, 110, 92, 'k', 2)}
    ${T(12, 24, 'Seal your mouth over theirs;')}${T(12, 42, 'pinch the nose closed')}
    ${T(12, 70, 'Blow steadily ≈ 1 second')}
    ${T(40, 214, 'Watch the chest rise')}${lead(90, 202, 90, 172)}${T(250, 24, 'Head tilted,')}${T(250, 42, 'chin lifted')}`, 'Rescue breath: airway open, seal mouth, pinch nose, blow about one second and watch the chest rise');

  D.aed = () => svg(`
    <rect x="16" y="40" width="132" height="120" rx="14" fill="#f3f8fa" stroke="${K.ink}" stroke-width="2.5"/>
    <circle cx="52" cy="80" r="16" fill="${K.ok}"/>${T(52, 85, 'ON', 'middle', 'w')}
    <path d="M100 66 l-12 22 h9 l-5 18 l17 -26 h-9 l6 -14z" fill="${K.hand}"/>
    <path d="M40 120 h10 l12 -9 v26 l-12 -9 h-10z" fill="${K.line}"/><path d="M70 118 q7 6 0 14" stroke="${K.line}" stroke-width="2" fill="none"/>
    <path d="M148 120 C 170 120, 170 176, 196 176" stroke="${K.line}" stroke-width="2" fill="none"/>
    <rect x="196" y="164" width="30" height="24" rx="4" fill="${K.hand}"/><rect x="232" y="164" width="30" height="24" rx="4" fill="${K.hand}"/>
    ${T(180, 34, '1  Turn it on', 'start', 'b')}${T(180, 64, '2  Attach the pads')}${T(180, 94, '3  Follow the')}${T(198, 112, 'voice prompts')}
    ${T(16, 206, 'It decides whether a shock is needed — not you', 'start', 'sm')}`, 'AED: turn it on, attach the pads, follow the voice prompts; it decides whether a shock is needed');

  const torso = (x0) => `<path d="M${x0 + 70} 30 Q ${x0 + 110} 18 ${x0 + 150} 30 L ${x0 + 168} 50 L ${x0 + 172} 190 H ${x0 + 48} L ${x0 + 52} 50z" fill="${K.body}" stroke="${K.line}" stroke-width="2"/>
    <circle cx="${x0 + 110}" cy="12" r="0"/>
    <path d="M${x0 + 52} 50 L ${x0 + 30} 150" stroke="${K.line}" stroke-width="10" stroke-linecap="round"/><path d="M${x0 + 168} 50 L ${x0 + 190} 150" stroke="${K.line}" stroke-width="10" stroke-linecap="round"/>
    <path d="M${x0 + 70} 46 Q ${x0 + 90} 52 ${x0 + 106} 48 M ${x0 + 114} 48 Q ${x0 + 130} 52 ${x0 + 150} 46" stroke="#9fb3bf" stroke-width="2" fill="none"/>`;
  D.pads = (lab = true) => svg(`
    ${torso(70)}
    ${T(60, 22, 'Their RIGHT', 'middle', 'b')}${T(300, 22, 'Their LEFT', 'middle', 'b')}
    ${lab ? `<path d="M208 118 c-6 -10 -20 -6 -16 6 c 3 8 16 14 16 14 c0 0 13 -6 16 -14 c 4 -12 -10 -16 -16 -6z" fill="${K.haz}" opacity=".75"/>
    <rect x="140" y="58" width="34" height="26" rx="5" fill="${K.hand}"/><rect x="224" y="128" width="26" height="36" rx="5" fill="${K.hand}"/>
    <line x1="160" y1="80" x2="234" y2="140" stroke="${K.haz}" stroke-width="1.5" stroke-dasharray="4 3"/>
    ${T(8, 66, 'Pad 1: below')}${T(8, 84, 'right collarbone')}${lead(110, 76, 140, 72)}
    ${T(262, 172, 'Pad 2: left')}${T(262, 190, 'side, below')}${T(262, 208, 'armpit')}${lead(266, 168, 250, 154)}` : ''}`,
    lab ? 'Adult AED pads: pad 1 below the right collarbone; pad 2 on the left side below the armpit. Their right is on your left.' : 'Front view of a chest for choosing AED pad positions; their right is on your left');

  D.padsChild = () => svg(`
    <g transform="translate(0 0)">
      <path d="M50 50 Q 90 40 130 50 L 140 170 H 40z" fill="${K.body}" stroke="${K.line}" stroke-width="2"/><rect x="76" y="86" width="26" height="24" rx="4" fill="${K.hand}"/>
      ${T(90, 34, 'FRONT', 'middle', 'b')}${T(90, 192, 'Centre of chest', 'middle', 'sm')}</g>
    <g><path d="M230 50 Q 270 40 310 50 L 320 170 H 220z" fill="${K.body}" stroke="${K.line}" stroke-width="2"/><rect x="257" y="76" width="26" height="24" rx="4" fill="${K.hand}"/>
      ${T(270, 34, 'BACK', 'middle', 'b')}${T(270, 192, 'Between shoulder blades', 'middle', 'sm')}</g>
    ${T(180, 214, 'Use if pads would touch on a small chest', 'middle', 'sm')}`, 'Small child: if pads would touch, place one on the centre of the chest and one on the back between the shoulder blades');

  D.clear = () => svg(`
    ${personTop(130, 118, .78, -90)}
    <rect x="200" y="148" width="42" height="34" rx="6" fill="#f3f8fa" stroke="${K.ink}" stroke-width="2"/><path d="M224 152 l-8 14 h6 l-3 12 l11 -17 h-6 l4 -9z" fill="${K.hand}"/>
    ${[[40, 40], [290, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="${K.ink}" stroke-width="2"/><path d="M${x - 14} ${y - 8} l-6 -14 M${x + 14} ${y - 8} l6 -14" stroke="${K.ink}" stroke-width="3" stroke-linecap="round"/>`).join('')}
    ${T(180, 26, '“Stand clear!”', 'middle', 'b')}${T(256, 112, 'Nobody')}${T(256, 130, 'touching')}
    ${T(14, 210, 'During analysis and shock: hands off', 'start', 'warn')}`, 'Stand clear during AED analysis and shock: nobody touches the person');

  D.setup = () => svg(`
    <rect x="10" y="40" width="250" height="150" rx="6" fill="#f1f1ee" stroke="#b9b9b0" stroke-width="2"/>
    ${personTop(130, 118, .8, -90)}<circle cx="148" cy="178" r="15" fill="${K.hand}"/>${T(170, 210, 'You: kneel beside the chest', 'middle', 'sm')}
    ${T(272, 66, 'On their')}${T(272, 84, 'back, on a')}${T(272, 102, 'firm, flat')}${T(272, 120, 'surface')}
    ${T(10, 28, 'A floor is ideal', 'start', 'sm')}`, 'Casualty on their back on a firm, flat surface; you kneel beside the chest');

  window.DIAGRAMS = D;
})();

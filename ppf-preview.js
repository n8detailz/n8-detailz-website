(() => {
  'use strict';

  const form = document.querySelector('form[name="ppf-quote"]');
  const section = form.closest('section');
  const field = name => form.elements.namedItem(name);
  const find = selector => form.querySelector(selector);
  const money = new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0});
  const windshieldPackage = 'Windshield Protection Film';
  const packages = new Map(Array.from(section.querySelectorAll('[data-ppf-package]'), card => [
    card.dataset.ppfPackage, {
      price: Number(card.dataset.startPrice),
      panels: card.dataset.panels.split(' '),
      review: card.dataset.review
    }
  ]));
  const panelNames = {
    bumper: 'Front bumper', hood: 'Full hood', fenders: 'Full front fenders',
    mirrors: 'Mirror caps', headlights: 'Headlights', fog: 'Fog lights (where equipped)',
    rockers: 'Rocker panels', doors: 'Doors', roof: 'Painted roof', quarters: 'Rear quarter panels',
    rear: 'Rear deck or hatch', rearBumper: 'Rear bumper', windshield: 'Front windshield',
    windows: 'Side and rear glass', wheels: 'Wheels', trim: 'Unpainted trim'
  };
  const bodyNames = {sedan: 'Sedan', coupe: 'Sports car / coupe', suv: 'SUV / crossover', pickup: 'Pickup truck'};
  const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

  const vehicleTypes = {
    pickup: [
      'Colorado', 'Silverado', 'El Camino', 'Dakota', 'Ram 1500', 'Ram 2500', 'Ram 3500',
      'Frontier', 'Titan', 'F-150', 'F150', 'F-250', 'F-350', 'F-450', 'Maverick', 'Ranger',
      'Canyon', 'Sierra', 'Gladiator', 'Ridgeline', 'Santa Cruz', 'Cybertruck', 'R1T',
      'Tacoma', 'Tundra', 'Hummer EV Pickup'
    ],
    suv: [
      'MDX', 'RDX', 'ZDX', 'Q3', 'Q5', 'Q7', 'Q8', 'Enclave', 'Encore', 'Envision', 'Envista',
      'X1', 'X2', 'X3', 'X4', 'X5', 'X6', 'X7', 'iX', 'Escalade', 'Lyriq', 'XT4', 'XT5', 'XT6',
      'Blazer', 'Equinox', 'Suburban', 'Tahoe', 'Trailblazer', 'Traverse', 'Trax', 'Durango', 'Hornet',
      'Bronco', 'Bronco Sport', 'Edge', 'Escape', 'Expedition', 'Explorer', 'Mustang Mach-E',
      'GV60', 'GV70', 'GV80', 'Acadia', 'Terrain', 'Yukon', 'CR-V', 'HR-V', 'Pilot', 'Passport',
      'Prologue', 'Odyssey', 'Ioniq 5', 'Kona', 'Palisade', 'Santa Fe', 'Tucson', 'Venue',
      'QX50', 'QX55', 'QX60', 'QX80', 'Cherokee', 'Compass', 'Grand Cherokee', 'Trackhawk', 'Renegade',
      'Wagoneer', 'Wrangler', 'Carnival', 'EV6', 'EV9', 'Niro', 'Seltos', 'Sorento', 'Soul',
      'Sportage', 'Telluride', 'GX', 'LX', 'NX', 'RX', 'TX', 'UX', 'Aviator', 'Corsair',
      'Nautilus', 'Navigator', 'CX-3', 'CX-30', 'CX-5', 'CX-50', 'CX-70', 'CX-9', 'CX-90',
      'G-Class', 'GLA', 'GLB', 'GLC', 'GLE', 'GLS', 'Ariya', 'Armada', 'Kicks', 'Murano',
      'Pathfinder', 'Rogue', 'Cayenne', 'Macan', 'R1S', 'Ascent', 'Crosstrek', 'Forester',
      'Outback', 'Model X', 'Model Y', '4Runner', 'Corolla Cross', 'Grand Highlander', 'Highlander',
      'Land Cruiser', 'RAV4', 'Sequoia', 'Sienna', 'Venza', 'Atlas', 'ID.4', 'Taos', 'Tiguan',
      'EX30', 'EX90', 'XC40', 'XC60', 'XC90'
    ],
    coupe: [
      '911', '718', 'Camaro', 'Corvette', 'Challenger', 'Mustang', 'G35', 'G37', 'Q60',
      'GT-R', 'Z', 'NSX', 'BRZ', 'GR86', 'Supra', 'MX-5', 'F-Type', 'LC', 'RC', 'TT',
      '570S', '600LT', '650S', '675LT', '720S', '750S', 'Artura'
    ],
    sedan: [
      'Integra', 'TLX', 'A3', 'A4', 'A5', 'A6', 'CT4', 'CT5', 'Malibu', '2 Series',
      '3 Series', '4 Series', '5 Series', '7 Series', 'i4', 'Charger', 'G70', 'G80', 'G90',
      'Accord', 'Civic', 'Fit', 'Elantra', 'Ioniq 6', 'Sonata', 'Q50', 'Forte', 'K4', 'K5',
      'ES', 'GS', 'IS', 'LS', 'Mazda3', 'Mazda6', 'A-Class', 'C-Class', 'CLA', 'E-Class',
      'S-Class', 'Altima', 'Leaf', 'Maxima', 'Sentra', 'Versa', 'Panamera', 'Taycan',
      'Impreza', 'Legacy', 'WRX', 'Model 3', 'Model S', 'Avalon', 'Camry', 'Corolla', 'Crown',
      'Prius', 'Golf', 'GTI', 'Jetta', 'Passat', 'S60', 'S90', 'V60', 'V90'
    ]
  };
  const modelIndex = Object.entries(vehicleTypes).flatMap(([style, names]) =>
    names.map(name => ({style, model: normalize(name)}))
  ).sort((a, b) => b.model.length - a.model.length);
  const sportsMakes = new Set(['mclaren', 'ferrari', 'lamborghini', 'lotus', 'bugatti', 'pagani', 'koenigsegg']);

  function matchBody(make, model, trim) {
    if (normalize(trim).split(' ').includes('trackhawk')) return 'suv';
    const key = normalize(model);
    if (normalize(make) === 'ram' && /^(1500|2500|3500)( |$)/.test(key)) return 'pickup';
    const entry = modelIndex.find(({model}) => key === model || key.startsWith(model + ' '));
    if (entry) return entry.style;
    return key && sportsMakes.has(normalize(make)) ? 'coupe' : undefined;
  }

  // Model measurements are illustrative. Each visible mesh surface carries a panel name used by the coverage map.
  const shapes = {
    sedan: {w: .94, nose: 2.29, tail: 2.28, base: .34, shoulder: 1.01, hood: .91, deck: .98, height: 1.58, roofWidth: .74,
      frontAxle: 1.43, rearAxle: -1.48, tire: .40, glassFront: .94, glassBack: -1.57, roofFront: .25, roofBack: -.83, doorBack: -1.08},
    coupe: {w: 1.02, nose: 2.21, tail: 2.15, base: .29, shoulder: .85, hood: .78, deck: .88, height: 1.28, roofWidth: .69,
      frontAxle: 1.39, rearAxle: -1.39, tire: .37, glassFront: .78, glassBack: -1.66, roofFront: .2, roofBack: -.70, doorBack: -1.00},
    suv: {w: 1.02, nose: 2.37, tail: 2.28, base: .42, shoulder: 1.25, hood: 1.15, deck: 1.31, height: 1.95, roofWidth: .82,
      frontAxle: 1.46, rearAxle: -1.47, tire: .46, glassFront: .97, glassBack: -2.12, roofFront: .39, roofBack: -1.85, doorBack: -1.00},
    pickup: {w: 1.06, nose: 2.57, tail: 2.65, base: .46, shoulder: 1.27, hood: 1.19, deck: 1.28, height: 2.01, roofWidth: .83,
      frontAxle: 1.70, rearAxle: -1.66, tire: .49, glassFront: 1.15, glassBack: -.83, roofFront: .56, roofBack: -.73, doorBack: -.90}
  };
  const materials = {
    paint: [110, 128, 150], glass: [42, 62, 78], tire: [30, 36, 43],
    plastic: [40, 47, 56], wheel: [132, 148, 164], lamp: [193, 220, 230],
    tailLamp: [154, 53, 65], covered: [237, 77, 99], review: [239, 177, 75]
  };
  const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
  const sub = (a, b) => a.map((value, index) => value - b[index]);
  const cross = (a, b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
  const normalizeVector = v => {
    const length = Math.hypot(...v);
    return v.map(value => value / (length || 1));
  };
  const light = normalizeVector([-.45, .89, .56]);

  function buildVehicle(style) {
    const shape = shapes[style];
    const {w, nose, tail, base, shoulder, hood, deck, height, roofWidth, frontAxle, rearAxle, tire,
      glassFront, glassBack, roofFront, roofBack, doorBack} = shape;
    const pickup = style === 'pickup';
    const faces = [];

    function face(points, panel, material, outward, shade = 1) {
      let normal = normalizeVector(cross(sub(points[1], points[0]), sub(points[2], points[0])));
      if (Math.hypot(...normal) < .5) normal = outward;
      if (dot(normal, outward) < 0) normal = normal.map(value => -value);
      const center = points[0].map((_, i) => points.reduce((sum, p) => sum + p[i], 0) / points.length);
      faces.push({points, panel, material, normal, center, shade});
    }

    const up = [0, 1, 0];
    const front = [0, 0, 1];
    const back = [0, 0, -1];
    const hoodFront = nose - .24;
    const hoodBack = glassFront + .06;
    const rearEnd = -tail + .16;
    const frontEnd = nose - .15;
    const rockerTop = base + .15;
    const bodyWidth = z => w * (1 - .15 * Math.max(0, (Math.abs(z) - 1.32) / (Math.max(nose, tail) - 1.32)));
    const belt = z => {
      if (z > hoodBack) return shoulder + (hood - shoulder) * (z - hoodBack) / (frontEnd - hoodBack);
      if (z < doorBack) return shoulder + (deck - shoulder) * (doorBack - z) / (doorBack - rearEnd);
      return shoulder;
    };
    const hoodPoint = (x, rear) => [x, rear ? shoulder + .035 : hood + .015, rear ? hoodBack : hoodFront];
    const atRoof = (side, rear) => [side * roofWidth, height - .055, rear ? roofBack : roofFront];
    const atGlass = (side, rear) => [side * (rear ? w * .84 : w * .79), rear ? deck : shoulder + .035, rear ? glassBack : hoodBack];

    face([hoodPoint(-w*.58, false), hoodPoint(w*.58, false), hoodPoint(w*.62, true), hoodPoint(-w*.62, true)],
      'hood', 'paint', up, 1.11);
    face([[ -.68*w, hood - .08, nose-.09], [.68*w, hood - .08, nose-.09],
      hoodPoint(w*.78,false), hoodPoint(-w*.78,false)], 'hood', 'paint', up);

    for (const side of [-1, 1]) {
      const outside = [side, 0, 0];
      const atSide = (z, y) => [side * (bodyWidth(z) - .10 * Math.max(0, (belt(z) - y) / (belt(z) - base))), y, z];
      const arch = (axle, low, high, panel) => {
        const arc = [];
        for (let step = 0; step <= 12; step++) {
          const a = step * Math.PI / 12;
          arc.push(atSide(axle + (tire+.045) * Math.cos(a), tire+.015+(tire+.045)*Math.sin(a)));
        }
        const [near, far] = [arc[0][2], arc.at(-1)[2]];
        face([atSide(low, base), atSide(low, belt(low)), atSide(axle, belt(axle)),
          atSide(high, belt(high)), atSide(high, base), atSide(near, base),
          ...arc, atSide(far, base)], panel, 'paint', outside);
      };
      const doorFront = hoodBack;
      arch(frontAxle, doorFront, frontEnd, 'fenders');
      arch(rearAxle, rearEnd, doorBack, 'quarters');
      const doorEdges = style === 'coupe' ? [doorBack, doorFront] : [doorBack, -.04, doorFront];
      for (let index = 1; index < doorEdges.length; index++) {
        const a = doorEdges[index-1];
        const b = doorEdges[index];
        face([atSide(a+.014, rockerTop), atSide(a+.014, belt(a)-.012), atSide(b-.014, belt(b)-.012),
          atSide(b-.014, rockerTop)], 'doors', 'paint', outside, 1.04);
      }
      face([atSide(doorBack, base), atSide(doorBack, rockerTop), atSide(doorFront, rockerTop),
        atSide(doorFront, base)], 'rockers', 'paint', outside, .85);
      face([hoodPoint(side*w*.58,false), hoodPoint(side*w*.78,false), hoodPoint(side*w*.79,true),
        hoodPoint(side*w*.62,true)], 'hood', 'paint', up, .90);
      face([atSide(frontEnd, belt(frontEnd)), atSide(hoodBack,belt(hoodBack)),
        hoodPoint(side*w*.79,true), hoodPoint(side*w*.78,false)], 'fenders', 'paint', up, .89);
      face([atSide(rearEnd, belt(rearEnd)), atSide(doorBack, belt(doorBack)),
        atGlass(side,true), [side*w*.69, deck, rearEnd]], 'quarters', 'paint', up, .98);

      const frontBase = atGlass(side,false);
      const rearBase = atGlass(side,true);
      const frontTop = atRoof(side,false);
      const rearTop = atRoof(side,true);
      const rearSideZ = pickup ? glassBack+.025 : glassBack+.06;
      face([frontBase, frontTop, rearTop, [side*w*.84, deck, rearSideZ]], 'windows', 'glass', outside);
      const pillarZ = (roofFront + roofBack)/2-.04;
      face([[side*(w*.84+.015), shoulder+.01, pillarZ-.18],
        [side*(roofWidth+.012), height-.055, pillarZ-.14],
        [side*(roofWidth+.012), height-.055, pillarZ-.06],
        [side*(w*.84+.015), shoulder+.01, pillarZ-.10]], 'trim', 'plastic', outside);
      face([frontTop, frontBase, [side*(w*.83), shoulder+.02, hoodBack-.10],
        [side*(roofWidth+.015), height-.067, roofFront-.08]], 'roof', 'paint', outside, 1.13);
      face([rearTop, rearBase, [side*w*.86, deck-.015, glassBack+.14],
        [side*(roofWidth+.022), height-.075, roofBack+.15]], 'roof', 'paint', outside);

      const mz = hoodBack-.18;
      const my = shoulder+.105;
      face([[side*w*.80, my-.08,mz-.11],[side*w*.89,my+.055,mz-.17],
        [side*w*1.14,my+.04,mz-.12],[side*w*1.15,my-.035,mz+.04],[side*w*.87,my-.04,mz+.06]],
      'mirrors', 'paint', [side, 1, 0], 1.11);
      face([[side*w*.91,my-.065,mz-.145],[side*w*1.14,my-.04,mz-.121],
        [side*w*1.14,my+.025,mz-.16]], 'mirrors', 'paint', [side, 0, -1]);

      for (const axle of [frontAxle, rearAxle]) {
        const rim = bodyWidth(axle) + .011;
        const center = tire+.015;
        const ring = (radius, x) => Array.from({length: 20}, (_, i) => {
          const a = 2 * Math.PI * i / 20;
          return [side*x, center + radius*Math.sin(a), axle + radius*Math.cos(a)];
        });
        const outer = ring(tire, rim);
        const inner = ring(tire, rim-.22);
        for (let i = 0; i < outer.length; i++) {
          const j = (i+1)%outer.length;
          face([outer[i], outer[j], inner[j], inner[i]], 'wheels', 'tire',
            [0, outer[i][1]-center, outer[i][2]-axle], .85);
        }
        face(outer, 'wheels', 'tire', outside);
        face(ring(tire*.72, rim+.013), 'wheels', 'wheel', outside, .72);
        face(ring(tire*.62, rim+.02), 'wheels', 'plastic', outside, .78);
        for (let i = 0; i < 7; i++) {
          const a = 2*Math.PI*i/7;
          const spoke = (angle, radius) => [side*(rim+.028), center+tire*radius*Math.sin(angle), axle+tire*radius*Math.cos(angle)];
          face([spoke(a-.14,.19),spoke(a-.09,.62),spoke(a+.065,.62),spoke(a+.19,.19)], 'wheels','wheel',outside);
        }
        face(ring(tire*.23,rim+.035), 'wheels', 'wheel', outside, .93);
      }

      const lampPoint = (x,y,z) => [side*w*x,y,z];
      face([lampPoint(.50,hood-.13,nose-.035),lampPoint(.83,hood-.115,nose-.12),
        lampPoint(.78,hood+.013,nose-.22),lampPoint(.59,hood-.025,nose-.18)], 'headlights','lamp',[0,1,1]);
      face([lampPoint(.58,base+.17,nose-.014),lampPoint(.73,base+.17,nose-.073),
        lampPoint(.72,base+.29,nose-.075),lampPoint(.59,base+.265,nose-.016)], 'fog','lamp',front,.82);
      face([lampPoint(.49,deck-.23,-tail+.026),lampPoint(.84,deck-.22,-tail+.108),
        lampPoint(.83,deck-.10,-tail+.127),lampPoint(.50,deck-.12,-tail+.036)], 'trim','tailLamp',back,1.15);
    }

    face([atGlass(-1,false),atGlass(1,false),atRoof(1,false),atRoof(-1,false)], 'windshield','glass',[0,1,1],1.16);
    face([atRoof(-1,true),atRoof(1,true),atRoof(1,false),atRoof(-1,false)], 'roof','paint',up,1.15);
    face([atRoof(-1,true),atRoof(1,true),atGlass(1,true),atGlass(-1,true)], 'windows','glass',back);

    if (pickup) {
      face([[-w*.75,shoulder,-.91],[w*.75,shoulder,-.91],[w*.75,deck,rearEnd],[-w*.75,deck,rearEnd]],
        'trim','plastic',up,.72);
      for (const side of [-1,1]) {
        face([[side*w*.75,shoulder,-.91],[side*w,shoulder,-.91],
          [side*w*.87,deck,rearEnd],[side*w*.75,deck,rearEnd]], 'quarters','paint',up,1.13);
      }
    } else {
      face([atGlass(-1,true),atGlass(1,true),[w*.70,deck,rearEnd],[-w*.70,deck,rearEnd]], 'rear','paint',up);
    }

    face([[-w*.84,base+.02,frontEnd],[-w*.89,hood-.055,frontEnd],[-w*.60,hood-.09,nose-.028],[-w*.61,base+.02,nose-.028]],
      'bumper','paint',[-1,0,1],.89);
    face([[w*.84,base+.02,frontEnd],[w*.89,hood-.055,frontEnd],[w*.60,hood-.09,nose-.028],[w*.61,base+.02,nose-.028]],
      'bumper','paint',[1,0,1],.89);
    face([[-w*.62,base+.02,nose-.028],[w*.62,base+.02,nose-.028],[w*.61,hood-.09,nose-.028],[-w*.61,hood-.09,nose-.028]],
      'bumper','paint',front);
    face([[-w*.48,base+.08,nose-.018],[w*.48,base+.08,nose-.018],[w*.51,base+(style==='coupe'?.23:.32),nose-.016],
      [-w*.51,base+(style==='coupe'?.23:.32),nose-.016]],'trim','plastic',front,.74);
    face([[-w*.82,base+.01,frontEnd],[w*.82,base+.01,frontEnd],[w*.65,base-.035,nose+.013],[-w*.65,base-.035,nose+.013]],
      'trim','plastic',up,.9);

    face([[-w*.84,belt(rearEnd),rearEnd],[w*.84,belt(rearEnd),rearEnd],[w*.83,base+.24,-tail+.04],
      [-w*.83,base+.24,-tail+.04]], 'rear','paint',back);
    face([[-w*.83,base+.24,-tail+.04],[w*.83,base+.24,-tail+.04],[w*.77,base+.015,-tail+.02],
      [-w*.77,base+.015,-tail+.02]], 'rearBumper','paint',back,.9);
    face([[-w*.65,base+.015,-tail+.02],[w*.65,base+.015,-tail+.02],[w*.64,base-.04,-tail-.026],
      [-w*.64,base-.04,-tail-.026]], 'trim','plastic',back,.80);

    return faces;
  }

  const packageField = field('coverage');
  const windshield = field('windshield-protection');
  const viewer = find('[data-ppf-viewer]');
  const canvas = find('.ppf-canvas');
  const context = canvas.getContext('2d');
  const stageStatus = find('[data-ppf-panel]');
  const angles = {front: [.66,.31], side: [Math.PI/2,.14], rear: [Math.PI-.58,.31], top: [.04,1.50]};
  let [azimuth, elevation] = angles.front;
  let covered = new Set();
  let needsReview;
  let body;
  let vehicleMesh;
  let drawn = [];
  let selectedPanel;
  let pointer;
  let redrawId;

  function panelLabel(panel) {
    if (body === 'pickup' && panel === 'quarters') return 'Bedsides';
    if (body === 'pickup' && panel === 'rear') return 'Tailgate';
    return panelNames[panel];
  }

  function statusFor(panel) {
    if (covered.has(panel)) return 'Covered';
    if (panel === needsReview) return 'Confirm with quote';
    return 'Uncovered';
  }

  function updatePanelStatus(panel) {
    stageStatus.hidden = !panel;
    stageStatus.textContent = panel ? panelLabel(panel) + ' · ' + statusFor(panel) : '';
  }

  function displayCoverage() {
    const entry = packages.get(packageField.value);
    const glassOnly = packageField.value === windshieldPackage;
    windshield.disabled = glassOnly;
    find('[data-ppf-windshield]').hidden = glassOnly;
    const withWindshield = windshield.checked && !windshield.disabled;
    covered = new Set(entry?.panels ?? []);
    if (withWindshield) covered.add('windshield');
    needsReview = entry?.review;

    const year = field('vehicle-year').value.trim();
    const make = field('vehicle-make').value.trim();
    const model = field('vehicle-model').value.trim();
    const trim = field('vehicle-trim').value.trim();
    const choice = field('vehicle-body-style').value;
    const identified = matchBody(make,model,trim);
    const hasVehicle = Boolean(make && model);
    const style = choice !== 'auto' ? choice : identified || (hasVehicle ? 'sedan' : 'coupe');
    if (body !== style) {
      body = style;
      vehicleMesh = buildVehicle(body);
      selectedPanel = undefined;
    }
    find('[data-ppf-vehicle]').textContent = hasVehicle ? [year,make,model,trim].filter(Boolean).join(' ') : bodyNames[body] + ' preview';
    find('[data-ppf-model]').textContent = choice === 'auto' && hasVehicle && !identified
      ? 'Showing a sedan example. Change the body style to match your vehicle.'
      : bodyNames[body] + ' · Illustrative body-style model';

    const extras = withWindshield ? packages.get(windshieldPackage).price : 0;
    const amount = entry && entry.price + extras;
    find('[data-ppf-price]').textContent = amount ? 'Estimated from ' + money.format(amount) : 'Custom quote';
    find('[data-ppf-price-note]').textContent = !entry && withWindshield
      ? 'Windshield protection starts at ' + money.format(extras) + '. We’ll quote your other panels separately.'
      : 'Final pricing depends on the vehicle, paint condition, and film fit.';
    field('estimated-starting-price').value = amount ? 'From ' + money.format(amount) : 'Custom quote';

    const details = find('[data-ppf-included]');
    if (covered.size) {
      const heading = document.createElement('strong');
      heading.textContent = 'Covered Panels';
      const list = document.createElement('ul');
      for (const panel of covered) {
        const item = document.createElement('li');
        item.textContent = panelLabel(panel);
        list.append(item);
      }
      details.replaceChildren(heading,list);
    } else {
      details.textContent = 'Use the quote notes to tell us which panels you want to protect.';
    }
    const reviewNote = find('[data-ppf-review]');
    reviewNote.hidden = !needsReview;
    reviewNote.textContent = needsReview ? panelLabel(needsReview) + ' coverage is confirmed with your quote.' : '';
    find('[data-ppf-review-key]').hidden = !needsReview;

    const exclusions = Object.keys(panelNames).filter(panel => !covered.has(panel) && panel !== needsReview);
    find('[data-ppf-exclusions]').textContent = entry
      ? exclusions.map(panelLabel).join(', ') + '.'
      : 'Coverage for your other panels will be confirmed with the quote.';
    find('[data-ppf-coverage]').hidden = false;
    updatePanelStatus(selectedPanel);
    scheduleDraw();
  }

  function scheduleDraw() {
    if (context && !redrawId) redrawId = requestAnimationFrame(draw);
  }

  function draw() {
    redrawId = undefined;
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const density = Math.min(window.devicePixelRatio || 1, 2);
    const width = box.width;
    const height = box.height;
    const pixelWidth = Math.round(width*density);
    const pixelHeight = Math.round(height*density);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    context.setTransform(density,0,0,density,0,0);
    const sceneCenter = [0, body === 'suv' || body === 'pickup' ? .91 : .70, 0];
    const camera = [Math.sin(azimuth)*Math.cos(elevation),Math.sin(elevation),Math.cos(azimuth)*Math.cos(elevation)];
    const right = [Math.cos(azimuth),0,-Math.sin(azimuth)];
    const up = cross(camera,right);
    const cameraPosition = camera.map((v,i) => 8.3*v + sceneCenter[i]);
    const topFactor = Math.max(0, Math.min(1,(elevation-.48)/.82));
    const scale = Math.min(width/5.85, height/(3.00 + topFactor*2.55)) * (body==='pickup' ? .94 : 1);
    const project = p => {
      const position = sub(p,sceneCenter);
      const magnification = scale * 8.3 / (8.3 - dot(position,camera));
      return [width/2 + dot(position,right)*magnification, height*.50 - dot(position,up)*magnification];
    };

    const background = context.createRadialGradient(width*.54,height*.35,0,width*.51,height*.54,width*.66);
    background.addColorStop(0,'#2e3845');
    background.addColorStop(1,'#0e1015');
    context.fillStyle = background;
    context.fillRect(0,0,width,height);

    context.strokeStyle = '#b5c2d114';
    context.lineWidth = .65;
    context.beginPath();
    for (let index = -5; index <= 5; index++) {
      const v = index*.62;
      context.moveTo(...project([v,0,-3.2]));
      context.lineTo(...project([v,0,3.2]));
      context.moveTo(...project([-3.2,0,v]));
      context.lineTo(...project([3.2,0,v]));
    }
    context.stroke();
    context.save();
    context.translate(...project([0,0,0]));
    context.rotate(Math.atan2(-dot([0,0,1],up),dot([0,0,1],right)));
    context.scale(scale*2.22,scale*(.32 + Math.sin(elevation)*.47));
    const shade = context.createRadialGradient(0,0,0,0,0,1.2);
    shade.addColorStop(0,'#05060ad9');
    shade.addColorStop(1,'#05060a00');
    context.fillStyle = shade;
    context.fillRect(-1.2,-1.2,2.4,2.4);
    context.restore();

    const surfaces = vehicleMesh.filter(f => dot(f.normal,sub(cameraPosition,f.center)) > -.13)
      .sort((a,b) => dot(a.center,camera) - dot(b.center,camera));
    drawn = [];
    for (const surface of surfaces) {
      const polygon = surface.points.map(project);
      const path = new Path2D();
      path.moveTo(...polygon[0]);
      for (const point of polygon.slice(1)) path.lineTo(...point);
      path.closePath();
      const paint = covered.has(surface.panel) ? 'covered' : surface.panel === needsReview ? 'review' : surface.material;
      const luminance = (.68 + Math.max(0,dot(surface.normal,light))*.45) * surface.shade;
      const rgb = materials[paint].map(channel => Math.min(255,Math.round(channel*luminance)));
      const near = polygon.reduce((sum,p) => sum+p[1],0)/polygon.length;
      const fill = context.createLinearGradient(0,near-36,0,near+45);
      fill.addColorStop(0,'rgb('+rgb.map(channel=>Math.min(255,Math.round(channel*1.16))).join(',')+')');
      fill.addColorStop(1,'rgb('+rgb.map(channel=>Math.round(channel*.83)).join(',')+')');
      context.fillStyle = fill;
      context.fill(path);
      context.strokeStyle = surface.panel === selectedPanel ? '#faf9f8' : '#10141bae';
      context.lineWidth = surface.panel === selectedPanel ? 1.28 : .67;
      context.stroke(path);
      drawn.push({polygon,panel:surface.panel});
    }
  }

  function selectPanel(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const hit = drawn.findLast(({polygon}) => {
      let inside = false;
      for (let i=0,j=polygon.length-1; i<polygon.length; j=i++) {
        const [ax,ay] = polygon[i];
        const [bx,by] = polygon[j];
        if ((ay>y)!==(by>y) && x<(bx-ax)*(y-ay)/(by-ay)+ax) inside=!inside;
      }
      return inside;
    });
    selectedPanel = hit?.panel;
    updatePanelStatus(selectedPanel);
    scheduleDraw();
  }

  const viewButtons = Array.from(form.querySelectorAll('[data-ppf-angle]'));
  function markAngle(angle) {
    for (const button of viewButtons) button.setAttribute('aria-pressed',String(button.dataset.ppfAngle===angle));
  }

  if (context) {
    viewer.hidden = false;
    for (const button of viewButtons) {
      button.addEventListener('click',() => {
        [azimuth,elevation] = angles[button.dataset.ppfAngle];
        markAngle(button.dataset.ppfAngle);
        scheduleDraw();
      });
    }
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = {id:event.pointerId,startX:event.clientX,startY:event.clientY,x:event.clientX,y:event.clientY,dragged:false};
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove',event => {
      if (!pointer || pointer.id!==event.pointerId) return;
      if (!pointer.dragged) pointer.dragged = Math.hypot(event.clientX-pointer.startX,event.clientY-pointer.startY)>5;
      if (!pointer.dragged) return;
      azimuth += (event.clientX-pointer.x)*.011;
      elevation = Math.max(.07,Math.min(1.5,elevation + (event.clientY-pointer.y)*.009));
      pointer.x=event.clientX;
      pointer.y=event.clientY;
      markAngle(null);
      scheduleDraw();
    });
    canvas.addEventListener('pointerup',event => {
      if (!pointer || pointer.id!==event.pointerId) return;
      if (!pointer.dragged) selectPanel(event);
      pointer = undefined;
    });
    canvas.addEventListener('lostpointercapture',() => { pointer=undefined; });
    new ResizeObserver(scheduleDraw).observe(canvas);
  }

  for (const card of section.querySelectorAll('[data-ppf-package]')) {
    card.querySelector('a').addEventListener('click', () => {
      packageField.value = card.dataset.ppfPackage;
      displayCoverage();
    });
  }
  for (const name of ['vehicle-year','vehicle-make','vehicle-model','vehicle-trim']) {
    field(name).addEventListener('input',displayCoverage);
    field(name).addEventListener('change',displayCoverage);
  }
  for (const name of ['coverage','vehicle-body-style','windshield-protection']) {
    field(name).addEventListener('change',displayCoverage);
  }
  window.addEventListener('pageshow',displayCoverage);
  form.addEventListener('submit',displayCoverage);
  displayCoverage();
})();

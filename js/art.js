(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var CONFIG = YigYik.CONFIG;
  var P = CONFIG.palette;

  function svgWrap(w, h, body) {
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      w +
      ' ' +
      h +
      '" width="' +
      w +
      '" height="' +
      h +
      '">' +
      body +
      '</svg>'
    );
  }

  function svgToDataUri(svgStr) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
  }

  function hexToRgb(hex) {
    var clean = hex.replace('#', '');
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function lerpColor(hexA, hexB, t) {
    var clamped = Math.max(0, Math.min(1, t));
    var a = hexToRgb(hexA);
    var b = hexToRgb(hexB);
    var r = Math.round(a.r + (b.r - a.r) * clamped);
    var g = Math.round(a.g + (b.g - a.g) * clamped);
    var bl = Math.round(a.b + (b.b - a.b) * clamped);
    return 'rgb(' + r + ',' + g + ',' + bl + ')';
  }

  // ---------------------------------------------------------------------------
  // 1. ALL SVG ARTWORK STRINGS (Zero external images, zero emojis)
  // ---------------------------------------------------------------------------
  var SVGS = {
    // --- 16 ITEMS (No baked-in eyes; eyes rendered dynamically on Canvas) ---

    duck: svgWrap(
      72,
      68,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Cute crest feather & head + plump body contour
        '<path d="M 40,6 C 36,2 30,5 34,10 C 27,13 25,22 27,31 C 21,32 14,31 9,27 C 6,36 7,49 16,57 C 24,63 44,63 53,58 C 61,54 63,43 58,36 C 63,31 65,24 63,16 C 60,8 50,4 40,6 Z" fill="#FFD23F" />' +
        // Lower body shading
        '<path d="M 14,49 C 22,58 45,59 55,52 C 58,48 59,43 58,40 C 48,49 23,51 12,42 Z" fill="#E0A800" stroke="none" />' +
        // Re-stroke body outline cleanly over shading
        '<path d="M 40,6 C 36,2 30,5 34,10 C 27,13 25,22 27,31 C 21,32 14,31 9,27 C 6,36 7,49 16,57 C 24,63 44,63 53,58 C 61,54 63,43 58,36 C 63,31 65,24 63,16 C 60,8 50,4 40,6 Z" fill="none" />' +
        // Top highlight
        '<path d="M 38,12 C 44,9 51,10 55,14" fill="none" stroke="#FFF8E7" stroke-width="3" />' +
        // Tucked wing
        '<path d="M 20,39 C 29,36 42,39 44,47 C 45,53 34,55 24,52 C 18,50 16,42 20,39 Z" fill="#FFE68A" />' +
        // Coral-pink duck bill
        '<path d="M 56,24 C 63,22 69,24 69,28 C 69,32 62,33 55,31 Z" fill="#EE4266" />' +
      '</g>'
    ),

    watermelon: svgWrap(
      78,
      78,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Curly stem
        '<path d="M 39,9 C 39,4 44,3 46,6" fill="none" stroke="#A66E14" stroke-width="4" />' +
        // Main round melon body
        '<circle cx="39" cy="41" r="32" fill="#0EAD69" />' +
        // Wavy dark stripes inside melon
        '<path d="M 27,12 C 21,28 21,54 27,70" fill="none" stroke="#087A48" stroke-width="6" />' +
        '<path d="M 39,10 C 37,28 37,54 39,72" fill="none" stroke="#087A48" stroke-width="6" />' +
        '<path d="M 51,12 C 57,28 57,54 51,70" fill="none" stroke="#087A48" stroke-width="6" />' +
        // Gloss highlight & lower shade
        '<path d="M 20,24 C 24,18 30,15 36,14" fill="none" stroke="#4CD696" stroke-width="4" />' +
        '<path d="M 18,22 C 21,18 25,16 29,15" fill="none" stroke="#FFF8E7" stroke-width="2.5" />' +
        // Crisp outer circle outline
        '<circle cx="39" cy="41" r="32" fill="none" />' +
      '</g>'
    ),

    piano: svgWrap(
      144,
      92,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Upper cabinet
        '<rect x="10" y="6" width="124" height="46" rx="6" fill="#540D6E" />' +
        // Top decorative panel highlight
        '<rect x="18" y="13" width="108" height="30" rx="4" fill="#7E2CA0" stroke-width="3" />' +
        // Gold top trim strip
        '<rect x="52" y="10" width="40" height="6" rx="3" fill="#FFD23F" stroke-width="2.5" />' +
        // Lower base body
        '<rect x="4" y="48" width="136" height="39" rx="4" fill="#360747" />' +
        // Cheek support blocks
        '<rect x="4" y="48" width="12" height="39" rx="3" fill="#540D6E" />' +
        '<rect x="128" y="48" width="12" height="39" rx="3" fill="#540D6E" />' +
        // Ivory keyboard bed
        '<rect x="16" y="48" width="112" height="17" rx="2" fill="#FFF8E7" />' +
        // Key divider lines
        '<path d="M 32,48 L 32,65 M 48,48 L 48,65 M 64,48 L 64,65 M 80,48 L 80,65 M 96,48 L 96,65 M 112,48 L 112,65" stroke="#1B1B2F" stroke-width="2.5" />' +
        // Black sharp/flat keys
        '<rect x="27" y="48" width="9" height="10" rx="1.5" fill="#1B1B2F" stroke="none" />' +
        '<rect x="43" y="48" width="9" height="10" rx="1.5" fill="#1B1B2F" stroke="none" />' +
        '<rect x="75" y="48" width="9" height="10" rx="1.5" fill="#1B1B2F" stroke="none" />' +
        '<rect x="91" y="48" width="9" height="10" rx="1.5" fill="#1B1B2F" stroke="none" />' +
        '<rect x="107" y="48" width="9" height="10" rx="1.5" fill="#1B1B2F" stroke="none" />' +
        // Gold pedals
        '<rect x="56" y="75" width="10" height="8" rx="2" fill="#FFD23F" stroke-width="3" />' +
        '<rect x="78" y="75" width="10" height="8" rx="2" fill="#FFD23F" stroke-width="3" />' +
      '</g>'
    ),

    fridge: svgWrap(
      76,
      128,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Little feet
        '<rect x="14" y="118" width="10" height="6" rx="2" fill="#3D3D5C" />' +
        '<rect x="52" y="118" width="10" height="6" rx="2" fill="#3D3D5C" />' +
        // Retro rounded fridge cabinet
        '<rect x="6" y="6" width="64" height="114" rx="10" fill="#3BCEAC" />' +
        // Right/bottom depth shading
        '<path d="M 58,10 L 66,10 C 68,10 70,12 70,16 L 70,110 C 70,116 66,120 60,120 L 16,120 C 12,120 9,117 8,113 L 58,113 Z" fill="#239B80" stroke="none" />' +
        // Top-left glossy highlight
        '<path d="M 14,16 L 14,36" stroke="#7CEAD0" stroke-width="4" />' +
        '<path d="M 14,54 L 14,96" stroke="#7CEAD0" stroke-width="4" />' +
        // Outer outline crisp
        '<rect x="6" y="6" width="64" height="114" rx="10" fill="none" />' +
        // Freezer / fridge door split
        '<line x1="8" y1="46" x2="68" y2="46" stroke="#1B1B2F" stroke-width="4" />' +
        // Chrome handles
        '<rect x="56" y="16" width="6" height="20" rx="3" fill="#FFF8E7" stroke-width="3" />' +
        '<rect x="56" y="56" width="6" height="32" rx="3" fill="#FFF8E7" stroke-width="3" />' +
        // Cute magnets & note on lower door
        '<rect x="18" y="60" width="20" height="18" rx="2" fill="#FFD23F" stroke-width="3" />' +
        '<circle cx="28" cy="59" r="4" fill="#EE4266" stroke-width="2.5" />' +
        '<circle cx="30" cy="94" r="6" fill="#EE4266" stroke-width="3" />' +
      '</g>'
    ),

    cat: svgWrap(
      94,
      60,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Tail curled gently on the right
        '<path d="M 80,44 C 91,44 92,29 84,26 C 78,24 76,30 81,34" fill="#D99B26" />' +
        // Cat ears behind head
        '<polygon points="13,22 15,6 28,15" fill="#D99B26" />' +
        '<polygon points="34,15 45,5 48,21" fill="#FFF8E7" />' +
        '<polygon points="17,17 18,10 24,15" fill="#FF7591" stroke="none" />' +
        '<polygon points="37,15 43,9 44,18" fill="#FF7591" stroke="none" />' +
        // Capsule loaf body
        '<rect x="6" y="14" width="82" height="40" rx="20" fill="#FFF8E7" />' +
        // Calico patches
        '<path d="M 52,15 C 62,15 68,21 66,30 C 63,36 53,34 49,26 C 47,21 49,15 52,15 Z" fill="#FFD23F" stroke="none" />' +
        '<path d="M 67,38 C 75,35 84,39 83,46 C 79,51 71,52 65,48 C 62,45 64,40 67,38 Z" fill="#EE4266" stroke="none" />' +
        // Lower belly shade
        '<path d="M 14,47 L 78,47 C 75,51 69,53 62,53 L 26,53 C 20,53 16,50 14,47 Z" fill="#E6D8BC" stroke="none" />' +
        // Re-stroke capsule body
        '<rect x="6" y="14" width="82" height="40" rx="20" fill="none" />' +
        // Cute paws tucked under chest
        '<ellipse cx="24" cy="53" rx="6" ry="3.5" fill="#FFF8E7" stroke-width="3" />' +
        '<ellipse cx="40" cy="53" rx="6" ry="3.5" fill="#FFF8E7" stroke-width="3" />' +
        // Tiny pink nose & smile & whiskers
        '<polygon points="28,39 33,39 30.5,42.5" fill="#EE4266" stroke-width="2" />' +
        '<path d="M 26,44 Q 28.5,47 30.5,44 Q 32.5,47 35,44" fill="none" stroke-width="2.5" />' +
        '<path d="M 11,34 L 4,32 M 11,39 L 4,40 M 49,34 L 56,32 M 49,39 L 56,40" stroke-width="2.5" />' +
      '</g>'
    ),

    anchor: svgWrap(
      88,
      96,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Top mooring ring
        '<circle cx="44" cy="11" r="7" fill="none" stroke="#1B1B2F" stroke-width="5" />' +
        '<circle cx="44" cy="11" r="7" fill="none" stroke="#B8B8CE" stroke-width="2.5" />' +
        // Crossbar (stock)
        '<rect x="18" y="21" width="52" height="10" rx="5" fill="#6E6E8F" />' +
        '<circle cx="18" cy="26" r="5" fill="#B8B8CE" />' +
        '<circle cx="70" cy="26" r="5" fill="#B8B8CE" />' +
        // Vertical iron shaft
        '<rect x="37" y="15" width="14" height="63" rx="4" fill="#6E6E8F" />' +
        '<line x1="41" y1="20" x2="41" y2="72" stroke="#B8B8CE" stroke-width="3" />' +
        // Heavy curved bottom flukes with arrow tips
        '<path d="M 44,72 C 26,72 19,61 17,53 L 22,52 L 12,42 L 7,56 L 12,55 C 14,72 26,87 44,87 C 62,87 74,72 76,55 L 81,56 L 76,42 L 66,52 L 71,53 C 69,61 62,72 44,72 Z" fill="#3D3D5C" />' +
        // Center shaft highlight & bottom rivet
        '<circle cx="44" cy="79" r="5" fill="#B8B8CE" stroke-width="3" />' +
      '</g>'
    ),

    balloon: svgWrap(
      64,
      86,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Wavy string (visual detail below knot)
        '<path d="M 32,64 C 25,69 38,74 30,82" fill="none" stroke="#1B1B2F" stroke-width="3.5" />' +
        // Knot triangle
        '<polygon points="27,63 37,63 32,57" fill="#C22549" />' +
        // Plump balloon body
        '<ellipse cx="32" cy="33" rx="26" ry="27" fill="#EE4266" />' +
        // Bottom shading arc
        '<path d="M 14,48 C 22,58 42,58 50,48 C 44,53 20,53 14,48 Z" fill="#C22549" stroke="none" />' +
        // Glossy highlights
        '<path d="M 15,21 C 17,14 23,11 28,11" fill="none" stroke="#FFF8E7" stroke-width="4" />' +
        '<circle cx="14" cy="28" r="2.5" fill="#FFF8E7" stroke="none" />' +
        // Crisp outline
        '<ellipse cx="32" cy="33" rx="26" ry="27" fill="none" />' +
      '</g>'
    ),

    pizza_box: svgWrap(
      114,
      34,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Flat cardboard box
        '<rect x="5" y="6" width="104" height="22" rx="4" fill="#FFF8E7" />' +
        // Lower side shade
        '<rect x="7" y="16" width="100" height="10" rx="2" fill="#E6D8BC" stroke="none" />' +
        // Decorative Italian-stripe corner ribbons
        '<polygon points="8,6 24,6 15,28 5,28" fill="#0EAD69" stroke="none" />' +
        '<polygon points="94,6 108,6 108,28 86,28" fill="#EE4266" stroke="none" />' +
        // Outer stroke + lid seam line
        '<rect x="5" y="6" width="104" height="22" rx="4" fill="none" />' +
        '<line x1="6" y1="15" x2="108" y2="15" stroke="#1B1B2F" stroke-width="3" />' +
        // Tiny pizza badge on left
        '<circle cx="24" cy="17" r="6" fill="#FFD23F" stroke-width="2.5" />' +
        '<circle cx="23" cy="16" r="1.5" fill="#EE4266" stroke="none" />' +
      '</g>'
    ),

    banana: svgWrap(
      98,
      50,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Crescent banana body
        '<path d="M 10,16 C 14,12 18,14 21,18 C 34,28 64,28 77,18 C 80,14 84,12 88,16 C 85,34 69,44 49,44 C 29,44 13,34 10,16 Z" fill="#FFD23F" />' +
        // Underside shading
        '<path d="M 17,29 C 28,39 70,39 81,29 C 74,40 62,43 49,43 C 36,43 24,40 17,29 Z" fill="#E0A800" stroke="none" />' +
        // Glossy top ridge
        '<path d="M 27,24 C 39,30 59,30 71,24" fill="none" stroke="#FFE68A" stroke-width="3.5" />' +
        // Re-stroke body cleanly
        '<path d="M 10,16 C 14,12 18,14 21,18 C 34,28 64,28 77,18 C 80,14 84,12 88,16 C 85,34 69,44 49,44 C 29,44 13,34 10,16 Z" fill="none" />' +
        // Brown stem nubs on tips
        '<rect x="7" y="11" width="7" height="7" rx="2" transform="rotate(-25 10 14)" fill="#A66E14" stroke-width="3" />' +
        '<rect x="84" y="11" width="7" height="7" rx="2" transform="rotate(25 87 14)" fill="#A66E14" stroke-width="3" />' +
      '</g>'
    ),

    brick: svgWrap(
      66,
      40,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="4" y="5" width="58" height="30" rx="4" fill="#EE4266" />' +
        // Top bevel highlight
        '<rect x="7" y="7" width="52" height="7" rx="2" fill="#FF7591" stroke="none" />' +
        // Bottom bevel shade
        '<rect x="7" y="27" width="52" height="6" rx="2" fill="#C22549" stroke="none" />' +
        // Outline
        '<rect x="4" y="5" width="58" height="30" rx="4" fill="none" />' +
        // Little mortar speckles & corner chip detail
        '<circle cx="12" cy="14" r="1.8" fill="#FFF8E7" stroke="none" />' +
        '<circle cx="53" cy="29" r="1.8" fill="#FFF8E7" stroke="none" />' +
        '<path d="M 48,6 L 51,11 L 55,6" fill="#C22549" stroke-width="2.5" />' +
      '</g>'
    ),

    rubber_ball: svgWrap(
      58,
      58,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="29" cy="29" r="24" fill="#FFD23F" />' +
        // Colorful curved ball segments clipped manually via inner arcs
        '<path d="M 29,5 A 24,24 0 0,1 52,22 C 42,20 35,23 29,29 C 23,23 19,12 29,5 Z" fill="#EE4266" stroke="none" />' +
        '<path d="M 6,24 A 24,24 0 0,1 29,5 C 21,13 22,22 29,29 C 19,31 11,29 6,24 Z" fill="#3BCEAC" stroke="none" />' +
        '<path d="M 29,53 A 24,24 0 0,1 6,33 C 14,34 22,33 29,29 C 34,37 35,46 29,53 Z" fill="#540D6E" stroke="none" />' +
        // Gloss highlight
        '<path d="M 14,17 C 17,12 23,10 27,10" fill="none" stroke="#FFF8E7" stroke-width="3.5" />' +
        // Outer outline
        '<circle cx="29" cy="29" r="24" fill="none" />' +
      '</g>'
    ),

    teapot: svgWrap(
      84,
      108,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Bottom handle (right)
        '<path d="M 64,61 C 80,60 80,88 64,89" fill="none" stroke="#1B1B2F" stroke-width="8" />' +
        '<path d="M 64,61 C 80,60 80,88 64,89" fill="none" stroke="#FFF8E7" stroke-width="3" />' +
        // Bottom spout (left)
        '<path d="M 16,69 C 8,69 5,58 7,52 L 15,54 C 14,59 16,62 20,62 Z" fill="#EE4266" />' +
        // Upper handle (right)
        '<path d="M 59,23 C 73,23 73,44 59,45" fill="none" stroke="#1B1B2F" stroke-width="7" />' +
        '<path d="M 59,23 C 73,23 73,44 59,45" fill="none" stroke="#FFF8E7" stroke-width="2.5" />' +
        // Upper spout (left)
        '<path d="M 23,33 C 15,33 12,24 14,19 L 21,21 C 20,25 22,27 25,27 Z" fill="#EE4266" />' +
        // Lower big pot (suluk)
        '<rect x="12" y="54" width="60" height="48" rx="18" fill="#EE4266" />' +
        '<path d="M 16,86 C 24,98 60,98 68,86 L 64,96 C 55,101 29,101 20,96 Z" fill="#C22549" stroke="none" />' +
        '<rect x="12" y="54" width="60" height="48" rx="18" fill="none" />' +
        // Gold rim collar between pots
        '<rect x="24" y="50" width="36" height="7" rx="3" fill="#FFD23F" />' +
        // Upper pot (demlik)
        '<rect x="21" y="18" width="42" height="35" rx="14" fill="#EE4266" />' +
        // Domed lid & golden knob
        '<path d="M 26,20 C 31,10 53,10 58,20 Z" fill="#FFD23F" />' +
        '<circle cx="42" cy="10" r="5" fill="#FFD23F" />' +
        // Gloss & decorative cream dot
        '<path d="M 28,26 L 28,39" stroke="#FF7591" stroke-width="3.5" />' +
        '<circle cx="42" cy="36" r="4" fill="#FFF8E7" stroke-width="2.5" />' +
        '<path d="M 19,65 L 19,83" stroke="#FF7591" stroke-width="4" />' +
      '</g>'
    ),

    simit: svgWrap(
      76,
      76,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Donut ring with genuine transparent center using evenodd
        '<path fill-rule="evenodd" d="M 38,5 A 33,33 0 1,0 38,71 A 33,33 0 1,0 38,5 Z M 38,25 A 13,13 0 1,1 38,51 A 13,13 0 1,1 38,25 Z" fill="#D99B26" />' +
        // Golden twisted bread ridges around the ring
        '<path d="M 20,17 L 26,26 M 56,17 L 50,26 M 66,38 L 54,38 M 57,57 L 49,49 M 38,67 L 38,55 M 19,57 L 27,49 M 10,38 L 22,38" stroke="#A66E14" stroke-width="3.5" />' +
        // Bright crust shine arc
        '<path d="M 14,26 A 27,27 0 0,1 26,13" fill="none" stroke="#FFD23F" stroke-width="4" />' +
        // Re-stroke both outer and inner ring edges cleanly
        '<circle cx="38" cy="38" r="33" fill="none" />' +
        '<circle cx="38" cy="38" r="13" fill="none" />' +
        // Sesame seeds scattered nicely on lower/side crust (leaving top open for eyes)
        '<ellipse cx="15" cy="32" rx="2.5" ry="1.4" transform="rotate(-30 15 32)" fill="#FFF8E7" stroke="none" />' +
        '<ellipse cx="61" cy="31" rx="2.5" ry="1.4" transform="rotate(35 61 31)" fill="#FFF8E7" stroke="none" />' +
        '<ellipse cx="18" cy="51" rx="2.5" ry="1.4" transform="rotate(40 18 51)" fill="#FFF8E7" stroke="none" />' +
        '<ellipse cx="58" cy="51" rx="2.5" ry="1.4" transform="rotate(-40 58 51)" fill="#FFF8E7" stroke="none" />' +
        '<ellipse cx="30" cy="61" rx="2.5" ry="1.4" transform="rotate(15 30 61)" fill="#FFF8E7" stroke="none" />' +
        '<ellipse cx="47" cy="60" rx="2.5" ry="1.4" transform="rotate(-15 47 60)" fill="#FFF8E7" stroke="none" />' +
      '</g>'
    ),

    suitcase: svgWrap(
      96,
      74,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Top handle arch
        '<path d="M 33,19 L 33,10 C 33,7 36,6 39,6 L 57,6 C 60,6 63,7 63,10 L 63,19" fill="none" stroke="#1B1B2F" stroke-width="10" />' +
        '<path d="M 33,19 L 33,10 C 33,7 36,6 39,6 L 57,6 C 60,6 63,7 63,10 L 63,19" fill="none" stroke="#D99B26" stroke-width="4" />' +
        // Main purple case
        '<rect x="6" y="18" width="84" height="50" rx="9" fill="#540D6E" />' +
        '<rect x="13" y="24" width="70" height="36" rx="5" fill="#7E2CA0" stroke="none" />' +
        // Luggage straps
        '<rect x="19" y="18" width="10" height="50" fill="#EE4266" stroke-width="3" />' +
        '<rect x="67" y="18" width="10" height="50" fill="#EE4266" stroke-width="3" />' +
        // Gold buckles
        '<rect x="18" y="34" width="12" height="8" rx="2" fill="#FFD23F" stroke-width="2.5" />' +
        '<rect x="66" y="34" width="12" height="8" rx="2" fill="#FFD23F" stroke-width="2.5" />' +
        // Corner gold protectors
        '<path d="M 6,27 C 6,21 10,18 15,18 L 15,27 Z" fill="#FFD23F" stroke-width="3" />' +
        '<path d="M 90,27 C 90,21 86,18 81,18 L 81,27 Z" fill="#FFD23F" stroke-width="3" />' +
        // Travel sticker
        '<polygon points="48,55 58,63 44,63" fill="#3BCEAC" stroke-width="2.5" />' +
        // Outer outline
        '<rect x="6" y="18" width="84" height="50" rx="9" fill="none" />' +
      '</g>'
    ),

    chair: svgWrap(
      74,
      98,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Back & front wooden legs
        '<rect x="10" y="61" width="12" height="32" rx="3" fill="#A66E14" />' +
        '<rect x="52" y="61" width="12" height="32" rx="3" fill="#D99B26" />' +
        // Crossbar brace between legs
        '<rect x="20" y="75" width="34" height="7" rx="2" fill="#A66E14" stroke-width="3" />' +
        // Chunky wooden backrest
        '<rect x="6" y="6" width="24" height="48" rx="5" fill="#D99B26" />' +
        '<rect x="11" y="12" width="14" height="6" rx="2" fill="#FFE68A" stroke="none" />' +
        '<rect x="6" y="6" width="24" height="48" rx="5" fill="none" />' +
        // Cushion + wooden seat frame
        '<path d="M 32,50 C 32,45 36,44 48,44 C 60,44 65,46 65,50 Z" fill="#3BCEAC" stroke-width="3" />' +
        '<rect x="6" y="50" width="62" height="13" rx="4" fill="#FFD23F" />' +
      '</g>'
    ),

    cactus: svgWrap(
      74,
      98,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Left & right cactus arms (asymmetric!)
        '<rect x="6" y="28" width="21" height="19" rx="8" fill="#0EAD69" />' +
        '<rect x="47" y="36" width="21" height="17" rx="8" fill="#0EAD69" />' +
        // Center trunk
        '<rect x="25" y="16" width="24" height="50" rx="11" fill="#0EAD69" />' +
        // Rib shading line
        '<line x1="37" y1="22" x2="37" y2="60" stroke="#087A48" stroke-width="3" />' +
        // Cute top yellow flower
        '<circle cx="37" cy="12" r="7" fill="#FFD23F" stroke-width="3" />' +
        '<circle cx="37" cy="12" r="2.5" fill="#EE4266" stroke="none" />' +
        // Prickle spines
        '<path d="M 9,31 L 4,28 M 11,42 L 5,45 M 64,39 L 69,36 M 63,48 L 69,50 M 25,24 L 20,21 M 49,25 L 54,22" stroke="#1B1B2F" stroke-width="2.5" />' +
        // Terracotta-pink flower pot (tapered inside 18..56 x 62..93)
        '<polygon points="20,68 54,68 50,93 24,93" fill="#EE4266" />' +
        '<polygon points="46,70 53,70 50,91 43,91" fill="#C22549" stroke="none" />' +
        '<polygon points="20,68 54,68 50,93 24,93" fill="none" />' +
        // Pot lip rim
        '<rect x="18" y="61" width="38" height="10" rx="4" fill="#FF7591" />' +
      '</g>'
    ),

    // --- PLATFORM (2 separate SVGs for swaying plank + base spring) ---

    platform_plank: svgWrap(
      340,
      44,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Main golden wooden plank
        '<rect x="6" y="6" width="328" height="28" rx="9" fill="#D99B26" />' +
        // Top wood highlight strip
        '<rect x="12" y="9" width="316" height="7" rx="3" fill="#FFD23F" stroke="none" />' +
        // Bottom edge shadow
        '<rect x="12" y="25" width="316" height="7" rx="3" fill="#A66E14" stroke="none" />' +
        // Wood grain curves
        '<path d="M 60,18 Q 92,14 126,19 M 204,17 Q 238,22 276,16" fill="none" stroke="#A66E14" stroke-width="3" />' +
        // Re-stroke plank border
        '<rect x="6" y="6" width="328" height="28" rx="9" fill="none" />' +
        // Left & right iron end brackets with rivets
        '<rect x="6" y="6" width="22" height="28" rx="5" fill="#6E6E8F" />' +
        '<rect x="312" y="6" width="22" height="28" rx="5" fill="#6E6E8F" />' +
        '<circle cx="17" cy="20" r="3" fill="#FFF8E7" stroke-width="2" />' +
        '<circle cx="323" cy="20" r="3" fill="#FFF8E7" stroke-width="2" />' +
        // Center underside pivot cleat
        '<rect x="150" y="30" width="40" height="10" rx="4" fill="#3D3D5C" />' +
      '</g>'
    ),

    platform_base: svgWrap(
      140,
      96,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Coiled heavy spring shaft
        '<path d="M 46,24 L 94,32 L 46,42 L 94,50 L 46,60 L 94,68" fill="none" stroke="#1B1B2F" stroke-width="14" />' +
        '<path d="M 46,24 L 94,32 L 46,42 L 94,50 L 46,60 L 94,68" fill="none" stroke="#B8B8CE" stroke-width="6" />' +
        // Top pivot saddle
        '<path d="M 42,10 L 98,10 L 90,26 L 50,26 Z" fill="#FFD23F" />' +
        '<circle cx="70" cy="18" r="5" fill="#1B1B2F" stroke="none" />' +
        // Ground bolted pedestal
        '<rect x="20" y="66" width="100" height="24" rx="8" fill="#3BCEAC" />' +
        '<rect x="28" y="71" width="84" height="6" rx="3" fill="#7CEAD0" stroke="none" />' +
        '<rect x="20" y="66" width="100" height="24" rx="8" fill="none" />' +
        '<circle cx="34" cy="78" r="3.5" fill="#FFF8E7" stroke-width="2" />' +
        '<circle cx="106" cy="78" r="3.5" fill="#FFF8E7" stroke-width="2" />' +
      '</g>'
    ),

    // --- CLOUDS & CITY SILHOUETTES ---

    cloud_1: svgWrap(
      160,
      72,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 28,60 C 14,60 6,50 8,39 C 10,30 19,24 29,26 C 34,13 48,7 63,11 C 74,5 91,7 99,18 C 110,12 126,16 131,29 C 143,30 152,40 150,50 C 148,57 140,60 130,60 Z" fill="#FFF8E7" />' +
        '<path d="M 16,52 L 142,52 C 138,57 132,58 124,58 L 30,58 C 22,58 18,55 16,52 Z" fill="#C7EEFF" stroke="none" />' +
        '<path d="M 28,60 C 14,60 6,50 8,39 C 10,30 19,24 29,26 C 34,13 48,7 63,11 C 74,5 91,7 99,18 C 110,12 126,16 131,29 C 143,30 152,40 150,50 C 148,57 140,60 130,60 Z" fill="none" />' +
      '</g>'
    ),

    cloud_2: svgWrap(
      130,
      60,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 24,50 C 12,50 6,42 9,33 C 12,25 20,22 28,24 C 33,12 48,7 62,12 C 72,8 87,13 91,24 C 103,23 116,29 118,39 C 119,46 112,50 102,50 Z" fill="#FFF8E7" />' +
        '<path d="M 15,43 L 111,43 C 108,47 103,48 96,48 L 25,48 C 19,48 16,46 15,43 Z" fill="#E6D8BC" stroke="none" />' +
        '<path d="M 24,50 C 12,50 6,42 9,33 C 12,25 20,22 28,24 C 33,12 48,7 62,12 C 72,8 87,13 91,24 C 103,23 116,29 118,39 C 119,46 112,50 102,50 Z" fill="none" />' +
      '</g>'
    ),

    cloud_3: svgWrap(
      180,
      76,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 28,64 C 14,64 7,54 10,43 C 13,34 23,29 33,31 C 38,16 55,9 72,14 C 84,6 105,8 115,21 C 128,15 144,21 148,34 C 161,35 170,45 167,55 C 165,61 157,64 146,64 Z" fill="#FFF8E7" />' +
        '<path d="M 18,56 L 159,56 C 155,61 148,62 140,62 L 30,62 C 23,62 20,59 18,56 Z" fill="#C7EEFF" stroke="none" />' +
        '<path d="M 28,64 C 14,64 7,54 10,43 C 13,34 23,29 33,31 C 38,16 55,9 72,14 C 84,6 105,8 115,21 C 128,15 144,21 148,34 C 161,35 170,45 167,55 C 165,61 157,64 146,64 Z" fill="none" />' +
      '</g>'
    ),

    city_far: svgWrap(
      960,
      180,
      '<g stroke="#3D3D5C" stroke-width="3" stroke-linejoin="round">' +
        '<path d="M 0,180 L 0,118 L 46,118 L 46,84 L 94,84 L 94,108 L 138,108 L 138,62 L 160,62 L 160,44 L 172,44 L 172,62 L 194,62 L 194,114 L 244,114 L 244,74 L 296,74 L 296,124 L 348,124 L 348,92 L 404,92 L 404,54 L 424,34 L 444,54 L 444,104 L 496,104 L 496,76 L 556,76 L 556,116 L 610,116 L 610,66 L 664,66 L 664,102 L 718,102 L 718,52 L 762,52 L 762,110 L 818,110 L 818,80 L 876,80 L 876,118 L 960,118 L 960,180 Z" fill="#6E6E8F" />' +
      '</g>'
    ),

    city_near: svgWrap(
      960,
      170,
      '<g stroke="#1B1B2F" stroke-width="3.5" stroke-linejoin="round">' +
        '<path d="M 0,170 L 0,104 L 58,104 L 58,72 L 116,72 L 116,116 L 164,116 L 164,58 L 218,58 L 218,102 L 266,102 L 266,84 L 328,84 L 328,120 L 382,120 L 382,66 L 446,66 L 446,108 L 508,108 L 508,48 L 542,48 L 542,32 L 552,32 L 552,48 L 574,48 L 574,100 L 632,100 L 632,70 L 696,70 L 696,114 L 748,114 L 748,62 L 808,62 L 808,96 L 872,96 L 872,76 L 928,76 L 928,104 L 960,104 L 960,170 Z" fill="#3D3D5C" />' +
        // Warm glowing city windows
        '<g fill="#FFD23F" stroke="none">' +
          '<rect x="72" y="88" width="10" height="12" rx="1.5" />' +
          '<rect x="92" y="88" width="10" height="12" rx="1.5" />' +
          '<rect x="178" y="74" width="11" height="13" rx="1.5" />' +
          '<rect x="196" y="74" width="11" height="13" rx="1.5" />' +
          '<rect x="178" y="96" width="11" height="13" rx="1.5" />' +
          '<rect x="282" y="98" width="12" height="10" rx="1.5" />' +
          '<rect x="398" y="82" width="11" height="13" rx="1.5" />' +
          '<rect x="418" y="82" width="11" height="13" rx="1.5" />' +
          '<rect x="524" y="66" width="12" height="14" rx="1.5" />' +
          '<rect x="546" y="66" width="12" height="14" rx="1.5" />' +
          '<rect x="524" y="88" width="12" height="14" rx="1.5" />' +
          '<rect x="648" y="86" width="12" height="12" rx="1.5" />' +
          '<rect x="668" y="86" width="12" height="12" rx="1.5" />' +
          '<rect x="764" y="78" width="11" height="13" rx="1.5" />' +
          '<rect x="784" y="78" width="11" height="13" rx="1.5" />' +
          '<rect x="888" y="92" width="12" height="12" rx="1.5" />' +
        '</g>' +
      '</g>'
    ),

    // --- TARGET FLAG ---

    target_flag: svgWrap(
      56,
      56,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Waving crimson pennant flag
        '<path d="M 12,10 C 24,6 34,15 49,11 L 43,21 L 49,30 C 35,34 24,26 12,30 Z" fill="#EE4266" />' +
        // Yellow star on flag
        '<polygon points="27,15 29,19 33,19 30,22 31,26 27,24 23,26 24,22 21,19 25,19" fill="#FFD23F" stroke="none" />' +
        // Pole + golden finial
        '<line x1="12" y1="8" x2="12" y2="50" stroke="#1B1B2F" stroke-width="5" />' +
        '<circle cx="12" cy="8" r="5" fill="#FFD23F" stroke-width="3.5" />' +
      '</g>'
    ),

    // --- 10 UI ICONS (48x48) ---

    icon_heart: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 24,41 C 14,34 6,26 6,16 C 6,10 11,6 16,6 C 20,6 23,8 24,11 C 25,8 28,6 32,6 C 37,6 42,10 42,16 C 42,26 34,34 24,41 Z" fill="#EE4266" />' +
        '<path d="M 12,15 C 12,12 14,10 17,10" fill="none" stroke="#FFF8E7" stroke-width="3" />' +
      '</g>'
    ),

    icon_heart_empty: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 24,41 C 14,34 6,26 6,16 C 6,10 11,6 16,6 C 20,6 23,8 24,11 C 25,8 28,6 32,6 C 37,6 42,10 42,16 C 42,26 34,34 24,41 Z" fill="#B8B8CE" />' +
        '<path d="M 24,12 L 21,20 L 27,25 L 22,34" fill="none" stroke="#1B1B2F" stroke-width="3.5" />' +
      '</g>'
    ),

    icon_timer: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="19" y="4" width="10" height="6" rx="2" fill="#EE4266" />' +
        '<line x1="36" y1="11" x2="39" y2="8" stroke-width="4" />' +
        '<circle cx="24" cy="26" r="16" fill="#FFD23F" />' +
        '<circle cx="24" cy="26" r="11" fill="#FFF8E7" stroke-width="3" />' +
        '<path d="M 24,19 L 24,26 L 30,29" fill="none" stroke="#1B1B2F" stroke-width="3.5" />' +
      '</g>'
    ),

    icon_chat: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 8,10 L 40,10 C 42,10 43,12 43,14 L 43,31 C 43,33 42,35 40,35 L 22,35 L 12,43 L 13,35 L 8,35 C 6,35 5,33 5,31 L 5,14 C 5,12 6,10 8,10 Z" fill="#540D6E" />' +
        '<circle cx="16" cy="22.5" r="2.8" fill="#FFF8E7" stroke="none" />' +
        '<circle cx="24" cy="22.5" r="2.8" fill="#FFF8E7" stroke="none" />' +
        '<circle cx="32" cy="22.5" r="2.8" fill="#FFF8E7" stroke="none" />' +
      '</g>'
    ),

    icon_trophy: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Handles
        '<path d="M 13,12 C 6,12 6,23 14,24" fill="none" stroke="#1B1B2F" stroke-width="4" />' +
        '<path d="M 35,12 C 42,12 42,23 34,24" fill="none" stroke="#1B1B2F" stroke-width="4" />' +
        // Stem & pedestal
        '<rect x="21" y="29" width="6" height="8" fill="#E0A800" />' +
        '<rect x="13" y="37" width="22" height="7" rx="3" fill="#540D6E" />' +
        // Cup bowl
        '<path d="M 13,7 L 35,7 L 33,24 C 32,29 28,31 24,31 C 20,31 16,29 15,24 Z" fill="#FFD23F" />' +
        '<line x1="18" y1="12" x2="19" y2="21" stroke="#FFF8E7" stroke-width="3" />' +
      '</g>'
    ),

    icon_vote: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Bar chart / poll bars
        '<rect x="6" y="22" width="10" height="20" rx="3" fill="#FFD23F" />' +
        '<rect x="19" y="8" width="10" height="34" rx="3" fill="#3BCEAC" />' +
        '<rect x="32" y="16" width="10" height="26" rx="3" fill="#EE4266" />' +
        // Base line
        '<line x1="4" y1="42" x2="44" y2="42" stroke="#1B1B2F" stroke-width="4" />' +
      '</g>'
    ),

    icon_sound_on: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 7,18 L 15,18 L 26,9 L 26,39 L 15,30 L 7,30 Z" fill="#0EAD69" />' +
        '<path d="M 32,17 C 36,20 36,28 32,31" fill="none" stroke="#1B1B2F" stroke-width="4" />' +
        '<path d="M 37,11 C 44,17 44,31 37,37" fill="none" stroke="#1B1B2F" stroke-width="4" />' +
      '</g>'
    ),

    icon_sound_off: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 7,18 L 15,18 L 26,9 L 26,39 L 15,30 L 7,30 Z" fill="#B8B8CE" />' +
        '<line x1="33" y1="18" x2="43" y2="30" stroke="#EE4266" stroke-width="4.5" />' +
        '<line x1="43" y1="18" x2="33" y2="30" stroke="#EE4266" stroke-width="4.5" />' +
      '</g>'
    ),

    icon_settings: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // 8-tooth gear
        '<path d="M 21,5 L 27,5 L 29,10 L 33,12 L 38,9 L 42,13 L 39,18 L 41,22 L 45,24 L 45,28 L 41,30 L 39,34 L 42,39 L 38,43 L 33,40 L 29,42 L 27,45 L 21,45 L 19,42 L 15,40 L 10,43 L 6,39 L 9,34 L 7,30 L 4,28 L 4,24 L 7,22 L 9,18 L 6,13 L 10,9 L 15,12 L 19,10 Z" fill="#B8B8CE" />' +
        '<circle cx="24" cy="25" r="7" fill="#FFF8E7" />' +
      '</g>'
    ),

    icon_star: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<polygon points="24,5 29.8,16.8 43,18.7 33.4,28 35.7,41 24,34.8 12.3,41 14.6,28 5,18.7 18.2,16.8" fill="#FFD23F" />' +
        '<path d="M 24,11 L 26,16" stroke="#FFF8E7" stroke-width="3" />' +
      '</g>'
    ),

    icon_platform_twitch: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 9,7 L 41,7 L 41,29 L 31,29 L 22,38 L 22,29 L 13,29 L 9,25 Z" fill="#540D6E" />' +
        '<rect x="14" y="12" width="21" height="13" rx="2" fill="#FFF8E7" stroke-width="2.5" />' +
        '<line x1="21" y1="15" x2="21" y2="21" stroke="#1B1B2F" stroke-width="3" />' +
        '<line x1="28" y1="15" x2="28" y2="21" stroke="#1B1B2F" stroke-width="3" />' +
      '</g>'
    ),

    icon_platform_kick: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="6" y="6" width="36" height="36" rx="9" fill="#0EAD69" />' +
        '<polygon points="14,13 21,13 21,21 28,13 35,13 26,24 35,35 28,35 21,27 21,35 14,35" fill="#FFF8E7" stroke="#1B1B2F" stroke-width="2.5" />' +
      '</g>'
    ),

    icon_platform_tiktok: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<rect x="6" y="6" width="36" height="36" rx="9" fill="#1B1B2F" />' +
        // Turquoise & pink offset note accents
        '<path d="M 24,13 L 24,29 A 5.5,5.5 0 1,1 19,23.5" fill="none" stroke="#3BCEAC" stroke-width="4.5" />' +
        '<path d="M 24,13 C 26,18 30,20 34,20" fill="none" stroke="#3BCEAC" stroke-width="4.5" />' +
        '<path d="M 27,15 L 27,31 A 5.5,5.5 0 1,1 22,25.5" fill="none" stroke="#EE4266" stroke-width="4.5" />' +
        '<path d="M 27,15 C 29,20 33,22 36,22" fill="none" stroke="#EE4266" stroke-width="4.5" />' +
        // Crisp cream note center
        '<path d="M 25.5,14 L 25.5,30 A 5.2,5.2 0 1,1 20.5,24.8" fill="none" stroke="#FFF8E7" stroke-width="3.5" />' +
        '<path d="M 25.5,14 C 27.5,19 31.5,21 35,21" fill="none" stroke="#FFF8E7" stroke-width="3.5" />' +
      '</g>'
    ),

    icon_signature: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="24" cy="24" r="19" fill="#FFD23F" />' +
        '<polygon points="31,10 38,17 24,31 16,32 17,24" fill="#EE4266" stroke-width="3.5" />' +
        '<polygon points="16,32 20,28 24,31" fill="#FFF8E7" stroke-width="2.5" />' +
        '<circle cx="26" cy="22" r="2.2" fill="#FFF8E7" stroke-width="2" />' +
        '<path d="M 11,36 Q 18,32 24,36 T 36,34" fill="none" stroke="#540D6E" stroke-width="3.5" />' +
      '</g>'
    ),

    icon_help: svgWrap(
      48,
      48,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<circle cx="24" cy="24" r="19" fill="#FFD23F" />' +
        '<path d="M 12,15 C 14,10 19,8 24,8" fill="none" stroke="#FFF8E7" stroke-width="3" />' +
        '<path d="M 18,17 C 18,12.5 29.5,12.5 29.5,18.5 C 29.5,23 24,23.5 24,28" fill="none" stroke="#540D6E" stroke-width="4.5" />' +
        '<circle cx="24" cy="35.5" r="2.6" fill="#540D6E" stroke="none" />' +
      '</g>'
    ),

    // --- VIEWER NAME TAG ---

    viewer_tag: svgWrap(
      180,
      44,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        // Hard comic shadow
        '<path d="M 12,10 L 170,10 C 174,10 176,12 176,16 L 176,30 C 176,34 174,36 170,36 L 101,36 L 94,43 L 87,36 L 12,36 C 8,36 6,34 6,30 L 6,16 C 6,12 8,10 12,10 Z" fill="#1B1B2F" stroke="none" />' +
        // Main tag pill + pointer
        '<path d="M 9,6 L 167,6 C 171,6 173,8 173,12 L 173,26 C 173,30 171,32 167,32 L 97,32 L 90,39 L 83,32 L 9,32 C 5,32 3,30 3,26 L 3,12 C 3,8 5,6 9,6 Z" fill="#FFF8E7" />' +
        // Left Twitch-purple mini chat badge
        '<circle cx="19" cy="19" r="9" fill="#540D6E" stroke-width="3" />' +
        '<circle cx="16" cy="19" r="1.5" fill="#FFF8E7" stroke="none" />' +
        '<circle cx="19" cy="19" r="1.5" fill="#FFF8E7" stroke="none" />' +
        '<circle cx="22" cy="19" r="1.5" fill="#FFF8E7" stroke="none" />' +
      '</g>'
    ),

    // --- LOGO / TITLE ("YIĞ & YIK") ---

    logo: svgWrap(
      560,
      220,
      '<g stroke-linecap="round" stroke-linejoin="round">' +
        // Decorative teal comic speed burst behind center
        '<polygon points="280,14 316,38 364,20 384,54 434,42 444,78 498,84 480,118 516,144 468,162 478,194 420,188 386,208 340,186 280,204 220,186 174,208 140,188 82,194 92,162 44,144 80,118 62,84 116,78 126,42 176,54 196,20 244,38" fill="#3BCEAC" stroke="#1B1B2F" stroke-width="4" />' +

        // Left stacked mini props: tilted brick + mini duck peeking
        '<g transform="translate(18, 128) rotate(-14)">' +
          '<rect x="0" y="0" width="52" height="28" rx="5" fill="#EE4266" stroke="#1B1B2F" stroke-width="4" />' +
          '<rect x="5" y="4" width="42" height="6" rx="2" fill="#FF7591" />' +
        '</g>' +
        '<g transform="translate(18, 66) rotate(-10)">' +
          '<circle cx="24" cy="24" r="20" fill="#FFD23F" stroke="#1B1B2F" stroke-width="4" />' +
          '<path d="M 38,19 C 48,16 56,20 53,26 C 50,29 41,28 38,25 Z" fill="#EE4266" stroke="#1B1B2F" stroke-width="3.5" />' +
          '<circle cx="23" cy="21" r="5" fill="#FFF8E7" stroke="#1B1B2F" stroke-width="2.5" />' +
          '<circle cx="24" cy="21" r="2.2" fill="#1B1B2F" />' +
          '<circle cx="33" cy="21" r="5" fill="#FFF8E7" stroke="#1B1B2F" stroke-width="2.5" />' +
          '<circle cx="34" cy="21" r="2.2" fill="#1B1B2F" />' +
        '</g>' +

        // Right stacked mini props: floating balloon + mini watermelon slice/orb
        '<g transform="translate(476, 20) rotate(12)">' +
          '<path d="M 24,52 C 18,58 29,63 22,71" fill="none" stroke="#1B1B2F" stroke-width="3.5" />' +
          '<ellipse cx="24" cy="26" rx="21" ry="23" fill="#EE4266" stroke="#1B1B2F" stroke-width="4" />' +
          '<path d="M 12,16 C 14,11 19,9 23,9" fill="none" stroke="#FFF8E7" stroke-width="3.5" />' +
        '</g>' +
        '<g transform="translate(476, 128) rotate(10)">' +
          '<circle cx="26" cy="26" r="22" fill="#0EAD69" stroke="#1B1B2F" stroke-width="4" />' +
          '<path d="M 19,6 C 14,20 14,32 19,46 M 33,6 C 38,20 38,32 33,46" fill="none" stroke="#087A48" stroke-width="4.5" />' +
          '<circle cx="26" cy="26" r="22" fill="none" stroke="#1B1B2F" stroke-width="4" />' +
        '</g>' +

        // Supporting tilted plank under title
        '<g transform="translate(94, 160) rotate(-1.5)">' +
          '<rect x="0" y="0" width="372" height="20" rx="8" fill="#D99B26" stroke="#1B1B2F" stroke-width="4" />' +
          '<rect x="8" y="3" width="356" height="5" rx="2" fill="#FFD23F" />' +
        '</g>' +

        // WORD 1: "YIĞ" (Yellow, tilted -4 deg, custom vector glyphs)
        '<g transform="translate(82, 68) rotate(-4)">' +
          // Solid 3D offset ink shadow
          '<g transform="translate(6, 7)" fill="#1B1B2F" stroke="#1B1B2F" stroke-width="4">' +
            '<polygon points="0,0 18,0 25,24 32,0 50,0 34,42 34,76 16,76 16,42" />' +
            '<rect x="59" y="0" width="22" height="76" rx="5" />' +
            '<path d="M 99,0 L 135,0 L 140,6 L 140,21 L 122,21 L 122,15 L 110,15 L 110,61 L 123,61 L 123,47 L 115,47 L 115,34 L 140,34 L 140,70 L 134,76 L 99,76 L 91,68 L 91,8 Z" />' +
            '<path d="M 98,-17 C 104,-3 126,-3 132,-17 L 125,-21 C 120,-11 110,-11 105,-21 Z" />' +
          '</g>' +
          // Main yellow letters + 4px outline
          '<g fill="#FFD23F" stroke="#1B1B2F" stroke-width="4">' +
            '<polygon points="0,0 18,0 25,24 32,0 50,0 34,42 34,76 16,76 16,42" />' +
            '<rect x="59" y="0" width="22" height="76" rx="5" />' +
            '<path d="M 99,0 L 135,0 L 140,6 L 140,21 L 122,21 L 122,15 L 110,15 L 110,61 L 123,61 L 123,47 L 115,47 L 115,34 L 140,34 L 140,70 L 134,76 L 99,76 L 91,68 L 91,8 Z" />' +
            '<path d="M 98,-17 C 104,-3 126,-3 132,-17 L 125,-21 C 120,-11 110,-11 105,-21 Z" />' +
          '</g>' +
          // Top inner highlights
          '<g stroke="#FFF8E7" stroke-width="3" fill="none">' +
            '<line x1="7" y1="6" x2="15" y2="6" />' +
            '<line x1="65" y1="6" x2="75" y2="6" />' +
            '<line x1="101" y1="7" x2="128" y2="7" />' +
          '</g>' +
        '</g>' +

        // CENTER BADGE: "&" in Purple circle
        '<g transform="translate(242, 76)">' +
          '<circle cx="32" cy="34" r="30" fill="#1B1B2F" />' +
          '<circle cx="29" cy="30" r="30" fill="#540D6E" stroke="#1B1B2F" stroke-width="4" />' +
          '<path d="M 43,45 L 20,21 C 15,15 18,7 27,7 C 35,7 38,14 33,20 L 15,34 C 9,39 12,48 23,48 C 33,48 39,41 44,32" fill="none" stroke="#1B1B2F" stroke-width="15" />' +
          '<path d="M 43,45 L 20,21 C 15,15 18,7 27,7 C 35,7 38,14 33,20 L 15,34 C 9,39 12,48 23,48 C 33,48 39,41 44,32" fill="none" stroke="#FFF8E7" stroke-width="8" />' +
        '</g>' +

        // WORD 2: "YIK" (Pink-Red, tilted +3.5 deg, custom vector glyphs)
        '<g transform="translate(318, 66) rotate(3.5)">' +
          // Solid 3D offset ink shadow
          '<g transform="translate(6, 7)" fill="#1B1B2F" stroke="#1B1B2F" stroke-width="4">' +
            '<polygon points="0,0 18,0 25,24 32,0 50,0 34,42 34,76 16,76 16,42" />' +
            '<rect x="59" y="0" width="22" height="76" rx="5" />' +
            '<polygon points="91,0 109,0 109,28 124,0 142,0 123,37 142,76 124,76 109,47 109,76 91,76" />' +
          '</g>' +
          // Main pink-red letters + 4px outline
          '<g fill="#EE4266" stroke="#1B1B2F" stroke-width="4">' +
            '<polygon points="0,0 18,0 25,24 32,0 50,0 34,42 34,76 16,76 16,42" />' +
            '<rect x="59" y="0" width="22" height="76" rx="5" />' +
            '<polygon points="91,0 109,0 109,28 124,0 142,0 123,37 142,76 124,76 109,47 109,76 91,76" />' +
          '</g>' +
          // Highlights
          '<g stroke="#FFF8E7" stroke-width="3" fill="none">' +
            '<line x1="7" y1="6" x2="15" y2="6" />' +
            '<line x1="65" y1="6" x2="75" y2="6" />' +
            '<line x1="97" y1="6" x2="105" y2="6" />' +
          '</g>' +
        '</g>' +

        // Sparkle stars around logo
        '<polygon points="154,28 158,36 166,38 159,43 160,51 154,47 147,51 149,43 142,38 150,36" fill="#FFD23F" stroke="#1B1B2F" stroke-width="3" />' +
        '<polygon points="418,22 421,29 428,31 422,35 423,42 418,38 412,42 414,35 408,31 415,29" fill="#FFF8E7" stroke="#1B1B2F" stroke-width="3" />' +
      '</g>'
    ),

    // --- FX PARTICLES & "ÇÖKTÜ!" ---

    fx_dust: svgWrap(
      64,
      64,
      '<g stroke="#1B1B2F" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">' +
        '<path d="M 18,46 C 9,46 6,37 11,31 C 9,22 18,15 27,18 C 32,10 46,12 49,22 C 58,24 59,37 51,43 C 50,50 40,52 33,49 C 27,52 21,50 18,46 Z" fill="#FFF8E7" />' +
        '<path d="M 16,42 C 23,47 41,47 48,40" fill="none" stroke="#E6D8BC" stroke-width="3" />' +
      '</g>'
    ),

    fx_starburst: svgWrap(
      72,
      72,
      '<g stroke="#1B1B2F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' +
        '<polygon points="36,4 43,21 62,12 50,29 68,36 50,43 62,60 43,51 36,68 29,51 10,60 22,43 4,36 22,29 10,12 29,21" fill="#FFD23F" />' +
        '<circle cx="36" cy="36" r="10" fill="#FFF8E7" stroke-width="3" />' +
      '</g>'
    ),

    fx_confetti_yellow: svgWrap(
      28,
      28,
      '<rect x="6" y="7" width="16" height="12" rx="3" transform="rotate(-18 14 14)" fill="#FFD23F" stroke="#1B1B2F" stroke-width="3.5" />'
    ),

    fx_confetti_pink: svgWrap(
      28,
      28,
      '<path d="M 7,20 C 7,10 21,18 21,8" fill="none" stroke="#1B1B2F" stroke-width="9" stroke-linecap="round" />' +
        '<path d="M 7,20 C 7,10 21,18 21,8" fill="none" stroke="#EE4266" stroke-width="4.5" stroke-linecap="round" />'
    ),

    fx_confetti_teal: svgWrap(
      28,
      28,
      '<polygon points="14,4 24,14 14,24 4,14" fill="#3BCEAC" stroke="#1B1B2F" stroke-width="3.5" stroke-linejoin="round" />'
    ),

    fx_confetti_green: svgWrap(
      28,
      28,
      '<circle cx="14" cy="14" r="7" fill="#0EAD69" stroke="#1B1B2F" stroke-width="3.5" />'
    ),

    fx_coktu: svgWrap(
      420,
      156,
      '<g stroke-linecap="round" stroke-linejoin="round">' +
        // Dramatic comic explosion cloud behind "ÇÖKTÜ!"
        '<polygon points="210,10 248,30 302,10 318,38 380,26 376,60 412,78 378,100 400,132 342,126 322,148 268,130 210,148 154,130 98,148 78,126 20,132 42,100 8,78 44,60 40,26 102,38 118,10 172,30" fill="#FFD23F" stroke="#1B1B2F" stroke-width="4.5" />' +
        // Inner accent burst
        '<polygon points="210,24 242,40 286,26 300,50 352,42 350,68 382,80 350,96 364,118 318,114 300,132 256,118 210,134 164,118 120,132 102,114 56,118 70,96 38,80 70,68 68,42 120,50 134,26 178,40" fill="#FFF8E7" stroke="#1B1B2F" stroke-width="3" />' +

        // "ÇÖKTÜ!" custom chunky vector glyphs centered cleanly inside burst
        '<g transform="translate(65, 44) rotate(-2)">' +
          // Solid comic drop shadow
          '<g transform="translate(5, 6)" fill="#1B1B2F" stroke="#1B1B2F" stroke-width="4">' +
            // Ç
            '<path d="M 8,0 L 42,0 L 42,17 L 18,17 L 18,53 L 42,53 L 42,70 L 8,70 L 0,62 L 0,8 Z" />' +
            '<polygon points="18,70 29,70 27,79 34,82 23,88 15,82 21,79" />' +
            // Ö
            '<path fill-rule="evenodd" d="M 62,0 L 92,0 L 100,8 L 100,62 L 92,70 L 62,70 L 54,62 L 54,8 Z M 70,17 L 84,17 L 84,53 L 70,53 Z" />' +
            '<circle cx="68" cy="-11" r="6" />' +
            '<circle cx="86" cy="-11" r="6" />' +
            // K
            '<polygon points="111,0 128,0 128,27 142,0 159,0 141,35 159,70 142,70 128,44 128,70 111,70" />' +
            // T
            '<polygon points="167,0 211,0 211,17 198,17 198,70 180,70 180,17 167,17" />' +
            // Ü
            '<path d="M 220,0 L 237,0 L 237,53 L 250,53 L 250,0 L 267,0 L 267,62 L 259,70 L 228,70 L 220,62 Z" />' +
            '<circle cx="234" cy="-11" r="6" />' +
            '<circle cx="253" cy="-11" r="6" />' +
            // !
            '<polygon points="277,0 296,0 293,45 280,45" />' +
            '<circle cx="286.5" cy="61" r="8.5" />' +
          '</g>' +

          // Main bold pink-red lettering
          '<g fill="#EE4266" stroke="#1B1B2F" stroke-width="4">' +
            '<path d="M 8,0 L 42,0 L 42,17 L 18,17 L 18,53 L 42,53 L 42,70 L 8,70 L 0,62 L 0,8 Z" />' +
            '<polygon points="18,70 29,70 27,79 34,82 23,88 15,82 21,79" />' +
            '<path fill-rule="evenodd" d="M 62,0 L 92,0 L 100,8 L 100,62 L 92,70 L 62,70 L 54,62 L 54,8 Z M 70,17 L 84,17 L 84,53 L 70,53 Z" />' +
            '<circle cx="68" cy="-11" r="6" />' +
            '<circle cx="86" cy="-11" r="6" />' +
            '<polygon points="111,0 128,0 128,27 142,0 159,0 141,35 159,70 142,70 128,44 128,70 111,70" />' +
            '<polygon points="167,0 211,0 211,17 198,17 198,70 180,70 180,17 167,17" />' +
            '<path d="M 220,0 L 237,0 L 237,53 L 250,53 L 250,0 L 267,0 L 267,62 L 259,70 L 228,70 L 220,62 Z" />' +
            '<circle cx="234" cy="-11" r="6" />' +
            '<circle cx="253" cy="-11" r="6" />' +
            '<polygon points="277,0 296,0 293,45 280,45" />' +
            '<circle cx="286.5" cy="61" r="8.5" />' +
          '</g>' +

          // Crisp cream highlights on top faces
          '<g stroke="#FFF8E7" stroke-width="2.5" fill="none">' +
            '<line x1="10" y1="6" x2="34" y2="6" />' +
            '<line x1="64" y1="6" x2="88" y2="6" />' +
            '<line x1="116" y1="6" x2="124" y2="6" />' +
            '<line x1="173" y1="6" x2="204" y2="6" />' +
            '<line x1="225" y1="6" x2="233" y2="6" />' +
            '<line x1="282" y1="6" x2="291" y2="6" />' +
          '</g>' +
        '</g>' +
      '</g>'
    )
  };

  // ---------------------------------------------------------------------------
  // 2. DATA URI CONVERSION & IMAGE PRELOADER
  // ---------------------------------------------------------------------------
  var images = {};
  var dataUris = {};
  var loadedCount = 0;
  var totalCount = 0;

  function loadAll() {
    var keys = Object.keys(SVGS);
    totalCount = keys.length;
    loadedCount = 0;

    return Promise.all(
      keys.map(function (key) {
        return new Promise(function (resolve, reject) {
          var uri = svgToDataUri(SVGS[key]);
          dataUris[key] = uri;
          var img = new Image();
          img.onload = function () {
            images[key] = img;
            loadedCount += 1;
            resolve(key);
          };
          img.onerror = function () {
            reject(new Error('SVG yüklenemedi: ' + key));
          };
          img.src = uri;
        });
      })
    );
  }

  // ---------------------------------------------------------------------------
  // 3. CANVAS GOOGLY EYES RENDERER (4 MOODS: normal, falling, dizzy, happy)
  // ---------------------------------------------------------------------------
  function drawStarMini(ctx, x, y, r, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var angle = (Math.PI / 5) * i - Math.PI / 2;
      var rad = i % 2 === 0 ? r : r * 0.45;
      var px = Math.cos(angle) * rad;
      var py = Math.sin(angle) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = P.ink;
    ctx.stroke();
    ctx.restore();
  }

  function drawGooglyEyes(ctx, item, mood, opts) {
    var o = opts || {};
    var time = o.time || 0;
    var lookX = o.lookX !== undefined ? o.lookX : 0.25;
    var lookY = o.lookY !== undefined ? o.lookY : 0.15;
    var blink = !!o.blink;
    var scale = o.scale || 1;

    var left = item.eyes.left;
    var right = item.eyes.right;
    var pair = [left, right];
    var midX = (left.x + right.x) * 0.5;
    var midY = (left.y + right.y) * 0.5;
    var avgR = (left.r + right.r) * 0.5 * scale;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (mood === 'happy') {
      // Rosy cheek blushes
      ctx.fillStyle = P.pinkLight;
      ctx.globalAlpha = 0.72;
      ctx.beginPath();
      ctx.ellipse(left.x - avgR * 0.45, left.y + avgR * 0.85, avgR * 0.55, avgR * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(right.x + avgR * 0.45, right.y + avgR * 0.85, avgR * 0.55, avgR * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Happy upward ^ ^ eye crescents (bright cream stroke backing + dark ink arc)
      for (var h = 0; h < 2; h++) {
        var eh = pair[h];
        var hr = eh.r * scale;
        ctx.beginPath();
        ctx.arc(eh.x, eh.y + hr * 0.25, hr * 0.88, Math.PI * 1.15, Math.PI * 1.85);
        ctx.lineWidth = Math.max(4, hr * 0.65);
        ctx.strokeStyle = P.cream;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(eh.x, eh.y + hr * 0.25, hr * 0.88, Math.PI * 1.15, Math.PI * 1.85);
        ctx.lineWidth = Math.max(2.6, hr * 0.38);
        ctx.strokeStyle = P.ink;
        ctx.stroke();
      }

      // Cheerful open smile (skip if item already has its own sculpted smile)
      if (!item.eyes.hideHappyMouth) {
        var smileY = midY + (item.eyes.mouthOffsetY || avgR * 1.4) * 0.72;
        ctx.beginPath();
        ctx.arc(midX, smileY - avgR * 0.15, avgR * 0.58, 0.15, Math.PI - 0.15);
        ctx.closePath();
        ctx.fillStyle = P.pink;
        ctx.fill();
        ctx.lineWidth = Math.max(2, avgR * 0.26);
        ctx.strokeStyle = P.ink;
        ctx.stroke();
      }

      // Tiny joyful sparkle above
      var bob = Math.sin(time * 5) * 1.5;
      drawStarMini(ctx, midX, midY - avgR * 1.65 + bob, Math.max(3.5, avgR * 0.45), P.yellow);
      ctx.restore();
      return;
    }

    if (mood === 'dizzy') {
      // Asymmetrical wobbling eyes with rotating spiral swirls
      for (var d = 0; d < 2; d++) {
        var ed = pair[d];
        var wob = d === 0 ? 1.12 + Math.sin(time * 8) * 0.08 : 0.92 + Math.cos(time * 8) * 0.08;
        var dr = ed.r * scale * wob;

        ctx.beginPath();
        ctx.arc(ed.x, ed.y, dr, 0, Math.PI * 2);
        ctx.fillStyle = P.cream;
        ctx.fill();
        ctx.lineWidth = Math.max(2.4, dr * 0.32);
        ctx.strokeStyle = P.ink;
        ctx.stroke();

        // Spiral swirl inside eyeball
        ctx.save();
        ctx.translate(ed.x, ed.y);
        ctx.rotate(time * (d === 0 ? 7 : -7));
        ctx.beginPath();
        for (var a = 0; a <= Math.PI * 3.4; a += 0.35) {
          var sr = (a / (Math.PI * 3.4)) * (dr * 0.72);
          var sx = Math.cos(a) * sr;
          var sy = Math.sin(a) * sr;
          if (a === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.lineWidth = Math.max(1.8, dr * 0.24);
        ctx.strokeStyle = P.ink;
        ctx.stroke();
        ctx.restore();
      }

      // Wavy dizzy mouth
      var dmY = midY + (item.eyes.mouthOffsetY || avgR * 1.4) * 0.78;
      ctx.beginPath();
      ctx.moveTo(midX - avgR * 0.55, dmY);
      ctx.quadraticCurveTo(midX - avgR * 0.25, dmY - avgR * 0.3, midX, dmY);
      ctx.quadraticCurveTo(midX + avgR * 0.25, dmY + avgR * 0.3, midX + avgR * 0.55, dmY);
      ctx.lineWidth = Math.max(2, avgR * 0.26);
      ctx.strokeStyle = P.ink;
      ctx.stroke();

      // Orbiting yellow dizzy stars above
      for (var s = 0; s < 2; s++) {
        var ang = time * 4.5 + s * Math.PI;
        var starX = midX + Math.cos(ang) * (avgR * 1.35);
        var starY = midY - avgR * 1.55 + Math.sin(ang) * (avgR * 0.35);
        drawStarMini(ctx, starX, starY, Math.max(3.2, avgR * 0.42), P.yellow);
      }

      ctx.restore();
      return;
    }

    if (mood === 'falling') {
      // Scared inflated eyeballs + tiny jittering pupils + eyebrows + sweat + "O" mouth
      for (var f = 0; f < 2; f++) {
        var ef = pair[f];
        var fr = ef.r * scale * 1.24;

        ctx.beginPath();
        ctx.arc(ef.x, ef.y, fr, 0, Math.PI * 2);
        ctx.fillStyle = P.cream;
        ctx.fill();
        ctx.lineWidth = Math.max(2.6, fr * 0.28);
        ctx.strokeStyle = P.ink;
        ctx.stroke();

        // Jittering scared pinpoint pupil
        var jx = Math.sin(time * 38 + f * 2.1) * (fr * 0.14);
        var jy = Math.cos(time * 43 + f * 1.3) * (fr * 0.14);
        ctx.beginPath();
        ctx.arc(ef.x + jx, ef.y + jy, Math.max(2.1, fr * 0.26), 0, Math.PI * 2);
        ctx.fillStyle = P.ink;
        ctx.fill();

        // Tiny catchlight
        ctx.beginPath();
        ctx.arc(ef.x + jx - fr * 0.08, ef.y + jy - fr * 0.08, Math.max(0.9, fr * 0.09), 0, Math.PI * 2);
        ctx.fillStyle = P.cream;
        ctx.fill();

        // Worried raised arched brow
        var dir = f === 0 ? -1 : 1;
        ctx.beginPath();
        ctx.moveTo(ef.x - fr * 0.65, ef.y - fr * (1.15 - dir * 0.18));
        ctx.quadraticCurveTo(ef.x, ef.y - fr * 1.48, ef.x + fr * 0.65, ef.y - fr * (1.15 + dir * 0.18));
        ctx.lineWidth = Math.max(2.2, fr * 0.24);
        ctx.strokeStyle = P.ink;
        ctx.stroke();
      }

      // Sweat droplet beside right eye
      var dropBob = (Math.sin(time * 7) * 0.5 + 0.5) * 2.5;
      var sx0 = right.x + avgR * 1.45;
      var sy0 = right.y - avgR * 0.3 + dropBob;
      ctx.beginPath();
      ctx.moveTo(sx0, sy0 - avgR * 0.55);
      ctx.quadraticCurveTo(sx0 + avgR * 0.42, sy0 + avgR * 0.15, sx0, sy0 + avgR * 0.35);
      ctx.quadraticCurveTo(sx0 - avgR * 0.42, sy0 + avgR * 0.15, sx0, sy0 - avgR * 0.55);
      ctx.fillStyle = P.skyDayMid;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.strokeStyle = P.ink;
      ctx.stroke();

      // Panicked "O" mouth below eyes
      var omY = midY + (item.eyes.mouthOffsetY || avgR * 1.45) * 0.8;
      ctx.beginPath();
      ctx.ellipse(midX, omY, avgR * 0.42, avgR * 0.56, 0, 0, Math.PI * 2);
      ctx.fillStyle = P.pinkDark;
      ctx.fill();
      ctx.lineWidth = Math.max(2, avgR * 0.25);
      ctx.strokeStyle = P.ink;
      ctx.stroke();

      ctx.restore();
      return;
    }

    // Default: 'normal' (expressive looking googly eyes)
    var normLen = Math.hypot(lookX, lookY);
    var nx = normLen > 1 ? lookX / normLen : lookX;
    var ny = normLen > 1 ? lookY / normLen : lookY;

    for (var n = 0; n < 2; n++) {
      var en = pair[n];
      var nr = en.r * scale;

      if (blink) {
        // Quick blink line
        ctx.beginPath();
        ctx.moveTo(en.x - nr * 0.85, en.y);
        ctx.lineTo(en.x + nr * 0.85, en.y);
        ctx.lineWidth = Math.max(2.6, nr * 0.38);
        ctx.strokeStyle = P.ink;
        ctx.stroke();
        continue;
      }

      // Sclera
      ctx.beginPath();
      ctx.arc(en.x, en.y, nr, 0, Math.PI * 2);
      ctx.fillStyle = P.cream;
      ctx.fill();
      ctx.lineWidth = Math.max(2.4, nr * 0.32);
      ctx.strokeStyle = P.ink;
      ctx.stroke();

      // Pupil clamped safely inside sclera
      var pupilR = nr * 0.46;
      var maxOffset = nr - pupilR - nr * 0.14;
      var px = en.x + nx * maxOffset;
      var py = en.y + ny * maxOffset;

      ctx.beginPath();
      ctx.arc(px, py, pupilR, 0, Math.PI * 2);
      ctx.fillStyle = P.ink;
      ctx.fill();

      // Glint dot
      ctx.beginPath();
      ctx.arc(px - pupilR * 0.32, py - pupilR * 0.32, Math.max(1.2, pupilR * 0.34), 0, Math.PI * 2);
      ctx.fillStyle = P.cream;
      ctx.fill();
    }

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 4. SPRITE & HITBOX DEBUG RENDERERS
  // ---------------------------------------------------------------------------
  function drawItemSprite(ctx, item, x, y, angle, mood, eyeOpts, offsetX, offsetY, spriteScale) {
    var img = images[item.id];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    if (spriteScale && spriteScale !== 1) {
      ctx.scale(spriteScale, spriteScale);
    }
    ctx.translate(-item.width * 0.5 + (offsetX || 0), -item.height * 0.5 + (offsetY || 0));

    if (img) {
      ctx.drawImage(img, 0, 0, item.width, item.height);
    }
    drawGooglyEyes(ctx, item, mood || 'normal', eyeOpts);
    ctx.restore();
  }

  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    var rad = Math.min(r || 0, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function strokeHitboxPart(ctx, part) {
    ctx.save();
    if (part.type === 'circle') {
      ctx.beginPath();
      ctx.arc(part.cx, part.cy, part.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (part.type === 'rect') {
      if (part.angle) {
        var rcx = part.x + part.w * 0.5;
        var rcy = part.y + part.h * 0.5;
        ctx.translate(rcx, rcy);
        ctx.rotate(part.angle);
        drawRoundedRectPath(ctx, -part.w * 0.5, -part.h * 0.5, part.w, part.h, part.chamfer || 0);
      } else {
        drawRoundedRectPath(ctx, part.x, part.y, part.w, part.h, part.chamfer || 0);
      }
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawHitboxDebug(ctx, item, x, y, angle) {
    var hb = item.hitbox;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle || 0);
    ctx.translate(-item.width * 0.5, -item.height * 0.5);

    ctx.fillStyle = 'rgba(59, 206, 172, 0.26)';
    ctx.strokeStyle = P.pink;
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 3]);

    if (hb.type === 'compound') {
      for (var i = 0; i < hb.parts.length; i++) {
        strokeHitboxPart(ctx, hb.parts[i]);
      }
    } else {
      strokeHitboxPart(ctx, hb);
    }

    // Center crosshair
    ctx.setLineDash([]);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.6;
    var cx = item.width * 0.5;
    var cy = item.height * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - 5, cy);
    ctx.lineTo(cx + 5, cy);
    ctx.moveTo(cx, cy - 5);
    ctx.lineTo(cx, cy + 5);
    ctx.stroke();

    ctx.restore();
  }

  // ---------------------------------------------------------------------------
  // 5. BACKGROUND, TARGET LINE, AND VIEWER TAG RENDERERS
  // ---------------------------------------------------------------------------
  function drawBackground(ctx, width, height, progress, time, opts) {
    var t = Math.max(0, Math.min(1, progress || 0));
    var tm = time || 0;
    var lowFx = !!(opts && opts.lowFx);

    // Interpolate sky gradient: Day (0) -> Afternoon (0.5) -> Sunset (1.0)
    var topColor, midColor, botColor;
    if (t < 0.5) {
      var u = t * 2;
      topColor = lerpColor(P.skyDayTop, P.skyAfternoonTop, u);
      midColor = lerpColor(P.skyDayMid, P.pinkLight, u * 0.45);
      botColor = lerpColor(P.skyDayBottom, P.skyAfternoonBottom, u);
    } else {
      var v = (t - 0.5) * 2;
      topColor = lerpColor(P.skyAfternoonTop, P.purple, v);
      midColor = lerpColor(P.pinkLight, P.pink, v);
      botColor = lerpColor(P.skyAfternoonBottom, P.yellow, v);
    }

    var grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, topColor);
    grad.addColorStop(0.55, midColor);
    grad.addColorStop(1, botColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Sun descending as sunset progresses
    var sunX = width * 0.78;
    var sunY = height * (0.19 + t * 0.44);
    var sunR = Math.min(width, height) * 0.085;
    var sunColor = lerpColor(P.yellowLight, P.pinkLight, t * 0.65);

    ctx.save();
    if (!lowFx) {
      ctx.globalAlpha = 0.28 + t * 0.16;
      ctx.fillStyle = sunColor;
      ctx.beginPath();
      ctx.arc(sunX, sunY, sunR * 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }

    ctx.beginPath();
    ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
    ctx.fillStyle = lerpColor(P.yellow, P.pink, t * 0.38);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = P.ink;
    ctx.stroke();
    ctx.restore();

    // Parallax drifting clouds
    var cloudSpecs = [
      { key: 'cloud_1', speed: 12, yFrac: 0.14, scale: 0.9, offset: 40 },
      { key: 'cloud_2', speed: 18, yFrac: 0.28, scale: 0.85, offset: 340 },
      { key: 'cloud_3', speed: 9, yFrac: 0.2, scale: 0.95, offset: 680 }
    ];
    for (var c = 0; c < cloudSpecs.length; c++) {
      var cs = cloudSpecs[c];
      var cImg = images[cs.key];
      if (!cImg) continue;
      var cw = cImg.width * cs.scale * (width / 960);
      var ch = cImg.height * cs.scale * (width / 960);
      var span = width + cw + 60;
      var cx = ((cs.offset * (width / 960) + tm * cs.speed) % span) - cw - 20;
      var cy = height * cs.yFrac;
      ctx.save();
      ctx.globalAlpha = 0.92 - t * 0.1;
      ctx.drawImage(cImg, cx, cy, cw, ch);
      ctx.restore();
    }

    // Far & Near city silhouettes anchored cleanly at the bottom
    var farImg = images.city_far;
    if (farImg) {
      var farH = (farImg.height / 960) * width * 0.95;
      ctx.save();
      ctx.globalAlpha = 0.65 + t * 0.15;
      ctx.drawImage(farImg, 0, height - farH - height * 0.03, width, farH);
      ctx.restore();
    }

    var nearImg = images.city_near;
    if (nearImg) {
      var nearH = (nearImg.height / 960) * width * 0.9;
      ctx.drawImage(nearImg, 0, height - nearH + 2, width, nearH);
    }

    // Warm golden-pink sunset atmospheric glaze
    if (!lowFx && t > 0.2) {
      ctx.save();
      ctx.fillStyle = P.pink;
      ctx.globalAlpha = (t - 0.2) * 0.14;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
  }

  function drawTargetLine(ctx, y, width, holdProgress, time) {
    var hp = Math.max(0, Math.min(1, holdProgress || 0));
    var tm = time || 0;
    var active = hp > 0;
    var lineColor = active ? P.green : P.pink;

    ctx.save();
    // Soft highlight strip when tower is holding inside target zone
    if (active) {
      ctx.fillStyle = 'rgba(14, 173, 105, 0.16)';
      ctx.fillRect(0, y - 10, width, 20);
    }

    // Bold ink backing dashed line + inner colored dashed line
    ctx.lineCap = 'round';
    ctx.setLineDash([14, 10]);
    ctx.lineDashOffset = -tm * 22;

    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(width - 42, y);
    ctx.lineWidth = 7;
    ctx.strokeStyle = P.ink;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(width - 42, y);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = lineColor;
    ctx.stroke();

    ctx.setLineDash([]);

    // Left & right gently waving target flags
    var flagImg = images.target_flag;
    var waveAngle = Math.sin(tm * 4.5) * 0.08;
    if (flagImg) {
      ctx.save();
      ctx.translate(28, y - 22);
      ctx.rotate(waveAngle);
      ctx.drawImage(flagImg, -14, -24, 46, 46);
      ctx.restore();

      ctx.save();
      ctx.translate(width - 28, y - 22);
      ctx.scale(-1, 1);
      ctx.rotate(waveAngle);
      ctx.drawImage(flagImg, -14, -24, 46, 46);
      ctx.restore();
    }

    // Center badge & 3-second hold gauge
    var label = active ? 'SABİT TUT!' : 'HEDEF ÇİZGİSİ';
    ctx.font = '800 12px "Trebuchet MS", "Segoe UI", sans-serif';
    var tw = ctx.measureText(label).width;
    var bw = Math.max(128, tw + 28);
    var bh = active ? 30 : 24;
    var bx = width * 0.5 - bw * 0.5;
    var by = y - bh * 0.5;

    drawRoundedRectPath(ctx, bx + 2, by + 2, bw, bh, 12);
    ctx.fillStyle = P.ink;
    ctx.fill();

    drawRoundedRectPath(ctx, bx, by, bw, bh, 12);
    ctx.fillStyle = active ? P.green : P.cream;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = P.ink;
    ctx.stroke();

    ctx.fillStyle = active ? P.cream : P.ink;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, width * 0.5, by + (active ? 11 : 12.5));

    if (active) {
      var barW = bw - 20;
      var barX = bx + 10;
      var barY = by + 20;
      drawRoundedRectPath(ctx, barX, barY, barW, 5, 2.5);
      ctx.fillStyle = P.ink;
      ctx.fill();
      drawRoundedRectPath(ctx, barX, barY, barW * hp, 5, 2.5);
      ctx.fillStyle = P.yellow;
      ctx.fill();
    }

    ctx.restore();
  }

  function drawViewerTag(ctx, x, y, username, opts) {
    var o = opts || {};
    var streamerMode = !!o.streamerMode;
    var lowFx = !!o.lowFx;
    var platform = o.platform || 'twitch';
    var text = String(username || '@izleyici');
    var fontSize = streamerMode ? 15 : 12;
    var padX = streamerMode ? 12 : 10;
    var badgeR = streamerMode ? 9 : 7.5;
    var pillH = streamerMode ? 32 : 26;

    ctx.save();
    ctx.font = '800 ' + fontSize + 'px "Trebuchet MS", "Segoe UI", sans-serif';
    var textW = ctx.measureText(text).width;
    var pillW = padX + badgeR * 2 + 7 + textW + padX;
    var left = x - pillW * 0.5;
    var top = y - pillH - 7;

    if (!lowFx) {
      // Comic offset shadow
      ctx.fillStyle = P.ink;
      drawRoundedRectPath(ctx, left + 3, top + 3, pillW, pillH, pillH * 0.5);
      ctx.fill();
    }

    // Cream pill + pointer notch
    ctx.beginPath();
    var r = pillH * 0.5;
    ctx.moveTo(left + r, top);
    ctx.lineTo(left + pillW - r, top);
    ctx.arc(left + pillW - r, top + r, r, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.lineTo(x + 6, top + pillH);
    ctx.lineTo(x, top + pillH + 7);
    ctx.lineTo(x - 6, top + pillH);
    ctx.lineTo(left + r, top + pillH);
    ctx.arc(left + r, top + r, r, Math.PI * 0.5, Math.PI * 1.5);
    ctx.closePath();

    ctx.fillStyle = P.cream;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = P.ink;
    ctx.stroke();

    // Platform-colored mini circle badge
    var iconCx = left + padX + badgeR;
    var iconCy = top + pillH * 0.5;
    ctx.beginPath();
    ctx.arc(iconCx, iconCy, badgeR, 0, Math.PI * 2);
    if (platform === 'kick') {
      ctx.fillStyle = P.green;
    } else if (platform === 'tiktok') {
      ctx.fillStyle = P.pink;
    } else {
      ctx.fillStyle = P.purple;
    }
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = P.ink;
    ctx.stroke();

    if (platform === 'kick') {
      // Bold cream "K" inside green badge
      ctx.strokeStyle = P.cream;
      ctx.lineWidth = Math.max(1.8, badgeR * 0.24);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(iconCx - badgeR * 0.3, iconCy - badgeR * 0.42);
      ctx.lineTo(iconCx - badgeR * 0.3, iconCy + badgeR * 0.42);
      ctx.moveTo(iconCx + badgeR * 0.34, iconCy - badgeR * 0.42);
      ctx.lineTo(iconCx - badgeR * 0.16, iconCy);
      ctx.lineTo(iconCx + badgeR * 0.34, iconCy + badgeR * 0.42);
      ctx.stroke();
    } else if (platform === 'tiktok') {
      // Teal accent + cream note dot inside pink badge
      ctx.strokeStyle = P.tealLight;
      ctx.lineWidth = Math.max(1.8, badgeR * 0.24);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(iconCx + badgeR * 0.1, iconCy - badgeR * 0.45);
      ctx.lineTo(iconCx + badgeR * 0.1, iconCy + badgeR * 0.22);
      ctx.moveTo(iconCx + badgeR * 0.1, iconCy - badgeR * 0.45);
      ctx.lineTo(iconCx + badgeR * 0.44, iconCy - badgeR * 0.22);
      ctx.stroke();
      ctx.fillStyle = P.cream;
      ctx.beginPath();
      ctx.arc(iconCx - badgeR * 0.14, iconCy + badgeR * 0.24, Math.max(2, badgeR * 0.25), 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Three cream dots inside Twitch purple badge
      ctx.fillStyle = P.cream;
      for (var i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.arc(iconCx + i * (badgeR * 0.42), iconCy, Math.max(1.2, badgeR * 0.16), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Username text
    ctx.fillStyle = P.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, left + padX + badgeR * 2 + 7, iconCy + 0.5);

    ctx.restore();
  }

  YigYik.Art = {
    SVGS: SVGS,
    images: images,
    dataUris: dataUris,
    svgToDataUri: svgToDataUri,
    loadAll: loadAll,
    getTotalCount: function () {
      return Object.keys(SVGS).length;
    },
    getLoadedCount: function () {
      return loadedCount;
    },
    drawGooglyEyes: drawGooglyEyes,
    drawItemSprite: drawItemSprite,
    drawHitboxDebug: drawHitboxDebug,
    drawBackground: drawBackground,
    drawTargetLine: drawTargetLine,
    drawViewerTag: drawViewerTag
  };
})(window);

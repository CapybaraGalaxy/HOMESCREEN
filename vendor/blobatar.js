/**
 * Blobatar Library v1.0
 * Librería autónoma para generar y animar avatares orgánicos sin boca (Blobs).
 * Diseñada para funcionar en navegadores modernos, PWAs estáticas, iFrames sandbox
 * y proyectos como Homescreen NEO.
 */
(function (global, factory) {
  if (typeof module === "object" && typeof module.exports === "object") {
    module.exports = factory(global);
  } else if (typeof define === "function" && define.amd) {
    define([], function () { return factory(global); });
  } else {
    global.Blobatar = factory(global);
  }
})(typeof window !== "undefined" ? window : this, function (global) {
  "use strict";

  const STYLE_ID = "blobatar-library-styles-v1";

  const PALETTES = {
    darkMono: ["#2A2A2E", "#18181A", "#3A3A40", "#121214", "#4A4A52"],
    vibrant: ["#D13835", "#D97724", "#C79C2E", "#2A9D8F", "#264653", "#7678ED"],
    pastel: ["#3D3A45", "#4A3E3D", "#3B4A3F", "#3B434A", "#4A3B47"],
    neon: ["#00B4D8", "#00F5D4", "#F72585", "#7209B7", "#3F37C9"],
    warm: ["#3D2626", "#4A3228", "#4A4028", "#332821"],
    cool: ["#1D2D44", "#0D1B2A", "#415A77", "#778DA9"]
  };

  /**
   * Mapea nombres exactos a una semilla ya probada y/o rasgos concretos.
   * Ejemplo:
   * "Usuario": { seed: "semilla-elegida", colorOverride: "neon", eyesOverride: "happy" }
   */
const USER_SEED_OVERRIDES = {
    "Usuario": {
      shapeOverride: "round",
      colorOverride: "cool",
      accessoryOverride: "antenna"
    }
  };

  const NAME_AVATAR_MAP = USER_SEED_OVERRIDES;

  const DEFAULT_OPTIONS = {
    seed: "usuario@ejemplo.com",
    shapeOverride: "auto",
    eyesOverride: "auto",
    mouthOverride: "auto",
    colorOverride: "auto",
    accessoryOverride: "auto",
    animated: false,
    idle: true,
    blink: true,
    hover: true,
    gaze: true,
    showShadow: true,
    showRimLight: true,
    showBorder: true,
    eyeScale: 1,
    bodyScale: 1,
    frame: "none",       // 'none' | 'circle' | 'squircle' | 'rounded' | 'card'
    backdrop: "none",    // 'none' | 'subtle' | 'radial' | 'grid' | 'solid'
    backdropColor: "rgba(255, 255, 255, 0.03)",
    size: "100%",
    className: "",
    ariaLabel: "Avatar Blobatar",
    includeMouth: false,
    standalone: false
  };

  let uidCounter = 0;
  function nextUid(prefix) {
    uidCounter += 1;
    return `blobatar-${prefix || "id"}-${uidCounter}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function stringToHash(str) {
    const s = String(str ?? "");
    let hash = 0;
    for (let i = 0; i < s.length; i++) {
      const char = s.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash |= 0;
    }
    return Math.abs(hash);
  }

  function getDeterministicTrait(hash, offset, options) {
    const index = (hash + offset) % options.length;
    return options[index];
  }

  function resolveNameAvatar(name, extraOptions, customMap) {
    const map = customMap || NAME_AVATAR_MAP;
    const baseOpts = Object.assign({}, extraOptions || {});
    const key = name !== undefined && name !== null ? String(name) : "";
    const mapped = map && Object.prototype.hasOwnProperty.call(map, key) ? map[key] : null;

    if (!mapped) {
      return Object.assign({}, baseOpts, { seed: key || baseOpts.seed });
    }

    if (typeof mapped === "string") {
      return Object.assign({}, baseOpts, { seed: mapped });
    }

    return Object.assign(
      {},
      baseOpts,
      mapped,
      { seed: mapped.seed || key || baseOpts.seed }
    );
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function parsePathNumbers(pathStr) {
    const matches = pathStr.match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi);
    return matches ? matches.map(Number) : [];
  }

  function interpolatePath(pathA, pathB, t) {
    if (!pathA || pathA === pathB) return pathB || pathA || "";
    const numsA = parsePathNumbers(pathA);
    const numsB = parsePathNumbers(pathB);
    if (numsA.length === 0 || numsA.length !== numsB.length) {
      return t < 0.5 ? pathA : pathB;
    }
    let idx = 0;
    return pathA.replace(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi, function () {
      const a = numsA[idx];
      const b = numsB[idx];
      idx += 1;
      const val = lerp(a, b, t);
      return Number(val.toFixed(2)).toString();
    });
  }

  function getShapePath(shapeType, hash) {
    const h = stringToHash(hash);
    switch (shapeType) {
      case "round":
        return "M 100 20 C 145 20 180 55 180 100 C 180 145 145 180 100 180 C 55 180 20 145 20 100 C 20 55 55 20 100 20 Z";
      case "boxy":
        return "M 35 35 Q 35 25 45 25 L 155 25 Q 175 25 175 45 L 175 155 Q 175 175 155 175 L 45 175 Q 25 175 25 155 Z";
      case "nub":
        return "M 60 25 C 120 15 175 45 165 95 C 155 145 175 175 110 175 C 50 175 25 145 25 95 C 25 45 25 35 60 25 Z";
      case "cloud":
        return "M 55 65 C 65 35 95 35 105 55 C 125 35 165 45 165 75 C 185 95 175 130 155 145 C 125 175 75 175 45 145 C 15 115 25 80 55 65 Z";
      case "organic":
      default: {
        const v1 = 20 + (h % 10);
        const v2 = 170 + ((h >> 2) % 10);
        const v3 = 170 + ((h >> 4) % 10);
        return `M 100 ${v1} C 155 ${v1} 180 55 175 100 C 170 145 145 ${v3} 100 ${v3} C 55 ${v3} 25 145 25 100 C 25 55 45 ${v1} 100 ${v1} Z`;
      }
    }
  }

  function resolveTraits(rawOptions) {
    const opts = Object.assign({}, DEFAULT_OPTIONS, rawOptions || {});
    const seedText = opts.seed !== undefined && opts.seed !== null && String(opts.seed).length > 0
      ? String(opts.seed)
      : "default";
    const hash = stringToHash(seedText);

    const shapes = ["organic", "round", "boxy", "nub", "cloud"];
    const shapeType = opts.shapeOverride === "auto"
      ? getDeterministicTrait(hash, 1, shapes)
      : opts.shapeOverride;

    const eyesList = ["meh", "happy", "normal", "wink", "surprised", "glasses"];
    const eyeType = opts.eyesOverride === "auto"
      ? getDeterministicTrait(hash, 2, eyesList)
      : opts.eyesOverride;

    const mouthList = ["flat", "smile", "open", "neutral", "cute"];
    const mouthType = opts.mouthOverride === "auto"
      ? getDeterministicTrait(hash, 3, mouthList)
      : opts.mouthOverride;

    const paletteKeys = Object.keys(PALETTES);
    const paletteName = opts.colorOverride === "auto"
      ? getDeterministicTrait(hash, 4, paletteKeys)
      : (PALETTES[opts.colorOverride] ? opts.colorOverride : "darkMono");
    const palette = PALETTES[paletteName] || PALETTES.darkMono;

    const mainColor = palette[hash % palette.length];
    const secondaryColor = palette[(hash + 1) % palette.length];

    const accessories = ["none", "blush", "shine", "antenna"];
    const accessoryType = opts.accessoryOverride === "auto"
      ? getDeterministicTrait(hash, 5, accessories)
      : opts.accessoryOverride;

    const spreadOffset = ((hash >> 6) % 7) - 3;     // -3..+3 px
    const heightOffset = ((hash >> 9) % 5) - 2;     // -2..+2 px
    const tiltDeg = (((hash >> 12) % 9) - 4) * 0.6; // -2.4..+2.4 deg

    return {
      opts,
      seedText,
      hash,
      shapeType,
      eyeType,
      mouthType,
      paletteName,
      mainColor,
      secondaryColor,
      accessoryType,
      spreadOffset,
      heightOffset,
      tiltDeg
    };
  }

  function buildEyesMarkup(traits, ids) {
    const { eyeType, spreadOffset, heightOffset, tiltDeg } = traits;
    const lx = 76 - spreadOffset;
    const rx = 124 + spreadOffset;
    const cy = 86 + heightOffset;

    let leftContent = "";
    let rightContent = "";
    let extraContent = "";

    switch (eyeType) {
      case "meh":
        leftContent = `<line x1="${lx - 10}" y1="${cy + 2}" x2="${lx + 10}" y2="${cy + 2}" stroke="#ECECEC" stroke-width="3.5" stroke-linecap="round"/>`;
        rightContent = `<line x1="${rx - 10}" y1="${cy + 2}" x2="${rx + 10}" y2="${cy + 2}" stroke="#ECECEC" stroke-width="3.5" stroke-linecap="round"/>`;
        break;
      case "happy":
        leftContent = `<path d="M ${lx - 8} ${cy + 2} Q ${lx} ${cy - 10} ${lx + 8} ${cy + 2}" stroke="#ECECEC" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
        rightContent = `<path d="M ${rx - 8} ${cy + 2} Q ${rx} ${cy - 10} ${rx + 8} ${cy + 2}" stroke="#ECECEC" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
        break;
      case "wink":
        leftContent = `<circle cx="${lx}" cy="${cy}" r="5" fill="#ECECEC"/>
          <circle class="blobatar-shine-main" cx="${lx - 1.6}" cy="${cy - 1.8}" r="1.7" fill="#FFFFFF" opacity="0.9"/>
          <circle class="blobatar-shine-sub" cx="${lx + 1.8}" cy="${cy + 1.6}" r="0.9" fill="#FFFFFF" opacity="0.55"/>`;
        rightContent = `<path d="M ${rx - 8} ${cy + 2} Q ${rx} ${cy - 6} ${rx + 8} ${cy + 2}" stroke="#ECECEC" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
        break;
      case "surprised":
        leftContent = `<circle cx="${lx}" cy="${cy}" r="7" fill="#ECECEC"/>
          <circle class="blobatar-shine-main" cx="${lx - 2.2}" cy="${cy - 2.4}" r="2.2" fill="#FFFFFF" opacity="0.92"/>
          <circle class="blobatar-shine-sub" cx="${lx + 2.3}" cy="${cy + 2.1}" r="1.1" fill="#FFFFFF" opacity="0.6"/>`;
        rightContent = `<circle cx="${rx}" cy="${cy}" r="7" fill="#ECECEC"/>
          <circle class="blobatar-shine-main" cx="${rx - 2.2}" cy="${cy - 2.4}" r="2.2" fill="#FFFFFF" opacity="0.92"/>
          <circle class="blobatar-shine-sub" cx="${rx + 2.3}" cy="${cy + 2.1}" r="1.1" fill="#FFFFFF" opacity="0.6"/>`;
        break;
      case "glasses":
        leftContent = `<circle cx="${lx}" cy="${cy}" r="5" fill="#ECECEC"/>
          <circle class="blobatar-shine-main" cx="${lx - 1.5}" cy="${cy - 1.6}" r="1.5" fill="#FFFFFF" opacity="0.88"/>`;
        rightContent = `<circle cx="${rx}" cy="${cy}" r="5" fill="#ECECEC"/>
          <circle class="blobatar-shine-main" cx="${rx - 1.5}" cy="${cy - 1.6}" r="1.5" fill="#FFFFFF" opacity="0.88"/>`;
        extraContent = `<g class="blobatar-glasses" fill="none" stroke="#ECECEC" stroke-width="2.5">
          <circle cx="${lx}" cy="${cy}" r="12"/>
          <circle cx="${rx}" cy="${cy}" r="12"/>
          <line x1="${lx + 12}" y1="${cy}" x2="${rx - 12}" y2="${cy}"/>
        </g>`;
        break;
      case "normal":
      default:
        leftContent = `<circle cx="${lx}" cy="${cy}" r="5" fill="#ECECEC"/>
          <circle class="blobatar-shine-main" cx="${lx - 1.6}" cy="${cy - 1.8}" r="1.7" fill="#FFFFFF" opacity="0.9"/>
          <circle class="blobatar-shine-sub" cx="${lx + 1.8}" cy="${cy + 1.6}" r="0.9" fill="#FFFFFF" opacity="0.55"/>`;
        rightContent = `<circle cx="${rx}" cy="${cy}" r="5" fill="#ECECEC"/>
          <circle class="blobatar-shine-main" cx="${rx - 1.6}" cy="${cy - 1.8}" r="1.7" fill="#FFFFFF" opacity="0.9"/>
          <circle class="blobatar-shine-sub" cx="${rx + 1.8}" cy="${cy + 1.6}" r="0.9" fill="#FFFFFF" opacity="0.55"/>`;
        break;
    }

    const leftGroup = `<g class="blobatar-eye blobatar-eye--left" transform="rotate(${(-tiltDeg).toFixed(2)} ${lx} ${cy})">${leftContent}</g>`;
    const rightGroup = `<g class="blobatar-eye blobatar-eye--right" transform="rotate(${tiltDeg.toFixed(2)} ${rx} ${cy})">${rightContent}</g>`;

    return `<g class="blobatar-eyes-group">${leftGroup}${rightGroup}${extraContent}</g>`;
  }

  function buildMouthMarkup(traits) {
    if (!traits.opts.includeMouth) return "";
    const { mouthType } = traits;
    switch (mouthType) {
      case "flat":
        return `<line x1="90" y1="118" x2="110" y2="118" stroke="#ECECEC" stroke-width="3.5" stroke-linecap="round"/>`;
      case "open":
        return `<path d="M 88 114 Q 100 132 112 114 Z" fill="#ECECEC"/>`;
      case "neutral":
        return `<line x1="92" y1="118" x2="108" y2="118" stroke="#ECECEC" stroke-width="3" stroke-linecap="round"/>`;
      case "cute":
        return `<path d="M 90 116 Q 95 121 100 116 Q 105 121 110 116" stroke="#ECECEC" stroke-width="3" stroke-linecap="round" fill="none"/>`;
      case "smile":
      default:
        return `<path d="M 88 114 Q 100 128 112 114" stroke="#ECECEC" stroke-width="3.5" stroke-linecap="round" fill="none"/>`;
    }
  }

  function buildAccessoryMarkup(traits) {
    const { accessoryType, secondaryColor, spreadOffset, heightOffset } = traits;
    const lx = 64 - spreadOffset;
    const rx = 136 + spreadOffset;
    const by = 96 + heightOffset;

    if (accessoryType === "blush") {
      return `<g class="blobatar-accessory blobatar-accessory--blush">
        <ellipse cx="${lx}" cy="${by}" rx="6" ry="4" fill="#FF453A" opacity="0.25"/>
        <ellipse cx="${rx}" cy="${by}" rx="6" ry="4" fill="#FF453A" opacity="0.25"/>
      </g>`;
    }
    if (accessoryType === "shine") {
      return `<g class="blobatar-accessory blobatar-accessory--shine">
        <path d="M 142 48 L 145 55 L 152 58 L 145 61 L 142 68 L 139 61 L 132 58 L 139 55 Z" fill="#FFF" opacity="0.4"/>
      </g>`;
    }
    if (accessoryType === "antenna") {
      return `<g class="blobatar-accessory blobatar-accessory--antenna">
        <line x1="100" y1="30" x2="100" y2="14" stroke="#ECECEC" stroke-width="2.5" stroke-linecap="round"/>
        <circle cx="100" cy="12" r="4" fill="${secondaryColor}" stroke="#ECECEC" stroke-width="1.5"/>
      </g>`;
    }
    return "";
  }

  function buildBackdropMarkup(traits, ids) {
    const { backdrop, backdropColor, frame } = traits.opts;
    let frameClip = "";
    if (frame === "circle") {
      frameClip = `<clipPath id="${ids.clipId}"><circle cx="100" cy="100" r="94"/></clipPath>`;
    } else if (frame === "squircle" || frame === "rounded") {
      const rx = frame === "squircle" ? 44 : 28;
      frameClip = `<clipPath id="${ids.clipId}"><rect x="6" y="6" width="188" height="188" rx="${rx}"/></clipPath>`;
    } else if (frame === "card") {
      frameClip = `<clipPath id="${ids.clipId}"><rect x="4" y="4" width="192" height="192" rx="22"/></clipPath>`;
    }

    let bgEl = "";
    if (backdrop === "subtle") {
      bgEl = `<rect x="0" y="0" width="200" height="200" fill="${backdropColor}"/>`;
    } else if (backdrop === "radial") {
      bgEl = `<rect x="0" y="0" width="200" height="200" fill="url(#${ids.bgGradId})"/>`;
    } else if (backdrop === "grid") {
      bgEl = `<rect x="0" y="0" width="200" height="200" fill="${backdropColor}"/>
        <rect x="0" y="0" width="200" height="200" fill="url(#${ids.gridPatternId})" opacity="0.45"/>`;
    } else if (backdrop === "solid") {
      bgEl = `<rect x="0" y="0" width="200" height="200" fill="${backdropColor}"/>`;
    }

    let frameBorder = "";
    if (frame === "circle") {
      frameBorder = `<circle cx="100" cy="100" r="94" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>`;
    } else if (frame === "squircle") {
      frameBorder = `<rect x="6" y="6" width="188" height="188" rx="44" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>`;
    } else if (frame === "rounded") {
      frameBorder = `<rect x="6" y="6" width="188" height="188" rx="28" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.5"/>`;
    } else if (frame === "card") {
      frameBorder = `<rect x="4" y="4" width="192" height="192" rx="22" fill="rgba(255,255,255,0.015)" stroke="rgba(255,255,255,0.1)" stroke-width="1.5"/>`;
    }

    return { frameClip, bgEl, frameBorder };
  }

  function getAnimationCSS() {
    return `
      .blobatar-svg {
        display: block;
        overflow: visible;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      .blobatar-shadow {
        transform-box: fill-box;
        transform-origin: center center;
        transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.35s ease;
      }
      .blobatar-body {
        transform-box: fill-box;
        transform-origin: center bottom;
        transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1);
      }
      .blobatar-eyes-group {
        transform-box: fill-box;
        transform-origin: center center;
        transition: transform 0.24s cubic-bezier(0.16, 1, 0.3, 1);
      }
      .blobatar-eye {
        transform-box: fill-box;
        transform-origin: center center;
      }
      .blobatar-shine-main,
      .blobatar-shine-sub {
        transform-box: fill-box;
        transform-origin: center center;
        transition: opacity 0.16s ease;
      }
      .blobatar-svg[data-anim-idle="true"] .blobatar-body {
        animation: blobatar-idle-body 4.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
      }
      .blobatar-svg[data-anim-idle="true"] .blobatar-shadow {
        animation: blobatar-idle-shadow 4.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
      }
      .blobatar-svg[data-anim-idle="true"] .blobatar-eye--left {
        animation: blobatar-idle-eye-l 4.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
      }
      .blobatar-svg[data-anim-idle="true"] .blobatar-eye--right {
        animation: blobatar-idle-eye-r 4.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
      }
      .blobatar-svg[data-anim-blink="true"] .blobatar-eye--left {
        animation: blobatar-blink-cycle 5.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      .blobatar-svg[data-anim-blink="true"] .blobatar-eye--right {
        animation: blobatar-blink-cycle 5.2s cubic-bezier(0.4, 0, 0.2, 1) 0.05s infinite;
      }
      .blobatar-svg[data-anim-idle="true"][data-anim-blink="true"] .blobatar-eye--left {
        animation:
          blobatar-idle-eye-l 4.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite,
          blobatar-blink-cycle 5.2s cubic-bezier(0.4, 0, 0.2, 1) infinite;
      }
      .blobatar-svg[data-anim-idle="true"][data-anim-blink="true"] .blobatar-eye--right {
        animation:
          blobatar-idle-eye-r 4.2s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite,
          blobatar-blink-cycle 5.2s cubic-bezier(0.4, 0, 0.2, 1) 0.05s infinite;
      }
      .blobatar-svg.is-blinking .blobatar-eye {
        transform: scaleY(0.08) !important;
        transition: transform 0.09s cubic-bezier(0.4, 0, 0.2, 1) !important;
      }
      .blobatar-svg.is-blinking .blobatar-shine-main,
      .blobatar-svg.is-blinking .blobatar-shine-sub {
        opacity: 0 !important;
      }
      .blobatar-svg[data-anim-hover="true"]:hover .blobatar-body {
        transform: translateY(-4px) scale(1.045, 0.965);
      }
      .blobatar-svg[data-anim-hover="true"]:hover .blobatar-shadow {
        transform: scale(0.9);
        opacity: 0.45;
      }
      .blobatar-svg[data-anim-hover="true"]:hover .blobatar-eyes-group {
        transform: translateY(-1.5px) scale(1.05);
      }
      @keyframes blobatar-idle-body {
        0%, 100% { transform: translateY(0) scale(1, 1); }
        45% { transform: translateY(-2.5px) scale(0.985, 1.025); }
        78% { transform: translateY(1px) scale(1.015, 0.985); }
      }
      @keyframes blobatar-idle-shadow {
        0%, 100% { transform: scale(1); opacity: 0.65; }
        45% { transform: scale(0.93); opacity: 0.48; }
        78% { transform: scale(1.03); opacity: 0.72; }
      }
      @keyframes blobatar-idle-eye-l {
        0%, 100% { transform: translate(0, 0); }
        45% { transform: translate(-0.4px, -1.6px); }
        78% { transform: translate(0.2px, 0.6px); }
      }
      @keyframes blobatar-idle-eye-r {
        0%, 100% { transform: translate(0, 0); }
        48% { transform: translate(0.4px, -1.8px); }
        78% { transform: translate(-0.2px, 0.6px); }
      }
      @keyframes blobatar-blink-cycle {
        0%, 92%, 100% { transform: scaleY(1); }
        95% { transform: scaleY(0.08); }
      }
      @media (prefers-reduced-motion: reduce) {
        .blobatar-svg .blobatar-body,
        .blobatar-svg .blobatar-shadow,
        .blobatar-svg .blobatar-eye {
          animation: none !important;
          transition: none !important;
        }
      }
    `;
  }

  function injectStyles(doc) {
    const targetDoc = doc || (typeof document !== "undefined" ? document : null);
    if (!targetDoc || !targetDoc.head) return;
    if (targetDoc.getElementById(STYLE_ID)) return;
    const style = targetDoc.createElement("style");
    style.id = STYLE_ID;
    style.textContent = getAnimationCSS();
    targetDoc.head.appendChild(style);
  }

  function renderSVG(rawOptions, overridePathData) {
    const traits = resolveTraits(rawOptions);
    const { opts, mainColor, secondaryColor } = traits;
    const ids = {
      gradId: nextUid("grad"),
      rimId: nextUid("rim"),
      bgGradId: nextUid("bg"),
      gridPatternId: nextUid("grid"),
      clipId: nextUid("clip")
    };

    const pathData = overridePathData || getShapePath(traits.shapeType, traits.hash);
    const eyesSVG = buildEyesMarkup(traits, ids);
    const mouthSVG = buildMouthMarkup(traits);
    const accSVG = buildAccessoryMarkup(traits);
    const { frameClip, bgEl, frameBorder } = buildBackdropMarkup(traits, ids);

    const shadowSVG = opts.showShadow
      ? `<ellipse class="blobatar-shadow" cx="100" cy="183" rx="42" ry="6.5" fill="#000000" opacity="0.65"/>`
      : "";

    const rimOverlaySVG = opts.showRimLight
      ? `<path d="${pathData}" fill="url(#${ids.rimId})" pointer-events="none"/>`
      : "";

    const borderStrokeSVG = opts.showBorder
      ? `<path d="${pathData}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="1.2" pointer-events="none"/>`
      : "";

    const bodyTransformAttr = opts.bodyScale !== 1
      ? `style="transform: scale(${opts.bodyScale}); transform-origin: 100px 100px;"`
      : "";

    const eyesScaleAttr = opts.eyeScale !== 1
      ? `transform="translate(100, 86) scale(${opts.eyeScale}) translate(-100, -86)"`
      : "";

    const isAnimatedAny = Boolean(opts.animated || opts.idle || opts.blink || opts.hover);
    const classes = ["blobatar-svg"];
    if (isAnimatedAny) classes.push("animating-blob");
    if (opts.className) classes.push(opts.className);

    const defsContent = [
      `<linearGradient id="${ids.gradId}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${mainColor}" />
        <stop offset="100%" stop-color="${secondaryColor}" />
      </linearGradient>`,
      opts.showRimLight
        ? `<radialGradient id="${ids.rimId}" cx="50%" cy="16%" r="65%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.16" />
            <stop offset="65%" stop-color="#FFFFFF" stop-opacity="0.03" />
            <stop offset="100%" stop-color="#000000" stop-opacity="0.14" />
          </radialGradient>`
        : "",
      opts.backdrop === "radial"
        ? `<radialGradient id="${ids.bgGradId}" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stop-color="${opts.backdropColor}" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>`
        : "",
      opts.backdrop === "grid"
        ? `<pattern id="${ids.gridPatternId}" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="0.75"/>
          </pattern>`
        : "",
      frameClip
    ].filter(Boolean).join("\n    ");

    const clipWrapperOpen = frameClip ? `<g clip-path="url(#${ids.clipId})">` : "<g>";
    const clipWrapperClose = "</g>";

    const embeddedStyle = opts.standalone
      ? `<style><![CDATA[${getAnimationCSS()}]]></style>`
      : "";

    const sizeVal = typeof opts.size === "number" ? `${opts.size}px` : opts.size;

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="${sizeVal}" height="${sizeVal}" class="${classes.join(" ")}" role="img" aria-label="${String(opts.ariaLabel).replace(/"/g, "&quot;")}" data-anim-idle="${Boolean(opts.idle && opts.animated)}" data-anim-blink="${Boolean(opts.blink && opts.animated)}" data-anim-hover="${Boolean(opts.hover && opts.animated)}">
  ${embeddedStyle}
  <defs>
    ${defsContent}
  </defs>
  ${clipWrapperOpen}
    ${bgEl}
    ${shadowSVG}
    <g class="blobatar-body" ${bodyTransformAttr}>
      <path class="blobatar-shape" d="${pathData}" fill="url(#${ids.gradId})" />
      ${rimOverlaySVG}
      ${borderStrokeSVG}
      ${accSVG}
      <g ${eyesScaleAttr}>
        ${eyesSVG}
      </g>
      ${mouthSVG}
    </g>
  ${clipWrapperClose}
  ${frameBorder}
</svg>`;
  }

  function mount(container, rawOptions, callbacks) {
    const el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el) return null;

    const ownerDoc = el.ownerDocument || document;
    injectStyles(ownerDoc);

    let currentOptions = Object.assign({}, DEFAULT_OPTIONS, rawOptions || {});
    let currentTraits = resolveTraits(currentOptions);
    let currentPath = getShapePath(currentTraits.shapeType, currentTraits.hash);

    let morphRaf = null;
    let blinkTimer = null;
    let blinkResetTimer = null;
    let gazeOffset = { x: 0, y: 0 };
    let targetGaze = { x: 0, y: 0 };
    let gazeRaf = null;

    function applyGazeTransform() {
      const svg = el.querySelector("svg.blobatar-svg");
      if (!svg) return;
      const eyesGroup = svg.querySelector(".blobatar-eyes-group");
      if (!eyesGroup) return;
      const scalePart = currentOptions.eyeScale !== 1
        ? `translate(100, 86) scale(${currentOptions.eyeScale}) translate(-100, -86) `
        : "";
      eyesGroup.setAttribute(
        "transform",
        `${scalePart}translate(${gazeOffset.x.toFixed(2)}, ${gazeOffset.y.toFixed(2)})`
      );
    }

    function stepGaze() {
      gazeOffset.x = lerp(gazeOffset.x, targetGaze.x, 0.16);
      gazeOffset.y = lerp(gazeOffset.y, targetGaze.y, 0.16);
      applyGazeTransform();
      if (
        Math.abs(gazeOffset.x - targetGaze.x) > 0.02 ||
        Math.abs(gazeOffset.y - targetGaze.y) > 0.02
      ) {
        gazeRaf = requestAnimationFrame(stepGaze);
      } else {
        gazeRaf = null;
      }
    }

    function handlePointerMove(e) {
      if (!currentOptions.gaze || !currentOptions.animated) return;
      const svg = el.querySelector("svg.blobatar-svg");
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.43;
      const nx = clamp((e.clientX - cx) / (rect.width * 0.5), -1, 1);
      const ny = clamp((e.clientY - cy) / (rect.height * 0.5), -1, 1);
      targetGaze.x = nx * 3.2;
      targetGaze.y = ny * 2.4;
      if (!gazeRaf) gazeRaf = requestAnimationFrame(stepGaze);
    }

    function handlePointerLeave() {
      targetGaze.x = 0;
      targetGaze.y = 0;
      if (!gazeRaf) gazeRaf = requestAnimationFrame(stepGaze);
    }

    function triggerBlinkOnce() {
      const svg = el.querySelector("svg.blobatar-svg");
      if (!svg) return;
      svg.classList.remove("is-blinking");
      void svg.offsetWidth;
      svg.classList.add("is-blinking");
      if (blinkResetTimer) clearTimeout(blinkResetTimer);
      blinkResetTimer = setTimeout(() => {
        svg.classList.remove("is-blinking");
      }, 170);
    }

    function scheduleOrganicBlink() {
      if (blinkTimer) clearTimeout(blinkTimer);
      if (!currentOptions.animated || !currentOptions.blink) return;
      const delay = 2400 + Math.random() * 3600;
      blinkTimer = setTimeout(() => {
        triggerBlinkOnce();
        scheduleOrganicBlink();
      }, delay);
    }

    function drawFrame(pathStr) {
      el.innerHTML = renderSVG(currentOptions, pathStr);
      if (callbacks && typeof callbacks.onRender === "function") {
        callbacks.onRender(el.innerHTML, currentOptions);
      }
    }

    function update(nextOpts, animateMorph) {
      const prevPath = currentPath;
      currentOptions = Object.assign({}, currentOptions, nextOpts || {});
      currentTraits = resolveTraits(currentOptions);
      const targetPath = getShapePath(currentTraits.shapeType, currentTraits.hash);

      if (morphRaf) {
        cancelAnimationFrame(morphRaf);
        morphRaf = null;
      }

      if (animateMorph && currentOptions.animated && prevPath !== targetPath) {
        const start = performance.now();
        const duration = 360;
        const step = (now) => {
          const rawT = clamp((now - start) / duration, 0, 1);
          const eased = easeInOutCubic(rawT);
          currentPath = interpolatePath(prevPath, targetPath, eased);
          drawFrame(currentPath);
          if (rawT < 1) {
            morphRaf = requestAnimationFrame(step);
          } else {
            currentPath = targetPath;
            drawFrame(currentPath);
            morphRaf = null;
          }
        };
        morphRaf = requestAnimationFrame(step);
      } else {
        currentPath = targetPath;
        drawFrame(currentPath);
      }

      scheduleOrganicBlink();
    }

    function destroy() {
      if (morphRaf) cancelAnimationFrame(morphRaf);
      if (gazeRaf) cancelAnimationFrame(gazeRaf);
      if (blinkTimer) clearTimeout(blinkTimer);
      if (blinkResetTimer) clearTimeout(blinkResetTimer);
      el.removeEventListener("pointermove", handlePointerMove);
      el.removeEventListener("pointerleave", handlePointerLeave);
      el.innerHTML = "";
    }

    drawFrame(currentPath);
    scheduleOrganicBlink();

    el.addEventListener("pointermove", handlePointerMove, { passive: true });
    el.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return {
      update,
      blink: triggerBlinkOnce,
      getSVG: () => renderSVG(currentOptions, currentPath),
      getOptions: () => Object.assign({}, currentOptions),
      destroy
    };
  }

  function renderGrid(container, seeds, options) {
    const el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el) return [];
    const opts = Object.assign({ size: 84, frame: "squircle", backdrop: "subtle", animated: true }, options || {});
    el.innerHTML = "";
    return (seeds || []).map((seed) => {
      const cell = document.createElement("div");
      cell.className = "blobatar-grid-item";
      cell.style.display = "inline-flex";
      cell.style.alignItems = "center";
      cell.style.justifyContent = "center";
      el.appendChild(cell);
      return mount(cell, Object.assign({}, opts, { seed }));
    });
  }

  return {
    version: "1.0.0",
    PALETTES,
    NAME_AVATAR_MAP,
    DEFAULT_OPTIONS,
    stringToHash,
    getDeterministicTrait,
    resolveNameAvatar,
    getShapePath,
    interpolatePath,
    easeInOutCubic,
    easeOutBack,
    getAnimationCSS,
    injectStyles,
    renderSVG,
    svg: renderSVG,
    mount,
    renderGrid
  };
});
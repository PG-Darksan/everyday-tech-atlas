/* ==========================================================================
   身近な技術の仕組み図鑑 (Everyday Tech Atlas) — 6 Real Interactive Tech Labs
   1. JAN-13 Barcode Complete Dissector & Laser Scanner Lab (ISO/IEC 15420)
   2. QR Code 1:1:3:1:1 Finder Slicer, Mask & Reed-Solomon Damage Lab
   3. Credit Card Luhn Mod-10 Instant Validator & Blind-Spot Lab
   4. Active Noise Cancellation (ANC) Waveform & Web Audio Lab
   5. Diffie-Hellman Key Exchange (Alice / Eve / Bob) Lab
   6. GPS Relativistic Clock Drift & Position Error Lab
   ========================================================================== */

window.ETA_LABS = (function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Shared ISO/IEC 15420 JAN / EAN-13 Tables
     ------------------------------------------------------------------------ */
  const EAN_L = [
    "0001101", "0011001", "0010011", "0111101", "0100011",
    "0110001", "0101111", "0111011", "0110111", "0001011"
  ];
  const EAN_G = [
    "0100111", "0110011", "0011011", "0100001", "0011101",
    "0111001", "0000101", "0010001", "0001001", "0010111"
  ];
  const EAN_R = [
    "1110010", "1100110", "1101100", "1000010", "1011100",
    "1001110", "1010000", "1000100", "1001000", "1110100"
  ];
  const PARITY_PATTERNS = [
    "LLLLLL", // 0 (UPC-A compatible!)
    "LLGLGG", // 1
    "LLGGLG", // 2
    "LLGGGL", // 3
    "LGLLGG", // 4 (Japan JAN 45/49)
    "LGGLLG", // 5
    "LGGGLL", // 6
    "LGLGLG", // 7
    "LGLGGL", // 8
    "LGGLGL"  // 9 (ISBN-13 978/979)
  ];

  function computeJanCheckDigit(first12) {
    let oddSum = 0;
    let evenSum = 0;
    for (let i = 0; i < 12; i++) {
      const d = Number(first12[i]);
      if (i % 2 === 0) oddSum += d;
      else evenSum += d;
    }
    const total = oddSum + evenSum * 3;
    const cd = (10 - (total % 10)) % 10;
    return { oddSum, evenSum, total, checkDigit: cd };
  }

  function getRunWidths(bits) {
    const runs = [];
    let cur = bits[0];
    let len = 1;
    for (let i = 1; i < bits.length; i++) {
      if (bits[i] === cur) {
        len++;
      } else {
        runs.push(len);
        cur = bits[i];
        len = 1;
      }
    }
    runs.push(len);
    return runs;
  }

  function encodeJan13(code13) {
    const digits = code13.split("").map(Number);
    const first = digits[0];
    const parity = PARITY_PATTERNS[first];
    const zones = [];

    zones.push({
      id: "guard-left",
      kind: "guard",
      label: "左ガードバー",
      digit: null,
      codeSet: "GUARD",
      bits: "101",
      startMod: 0,
      desc: "バーコードの読み取り開始を知らせる基準バー（黒-白-黒＝101）。左右の基準幅（1モジュール）もここで測ります。"
    });

    let mod = 3;
    for (let i = 0; i < 6; i++) {
      const d = digits[i + 1];
      const p = parity[i];
      const bits = p === "L" ? EAN_L[d] : EAN_G[d];
      const ones = bits.split("").filter((b) => b === "1").length;
      zones.push({
        id: `left-${i}`,
        kind: "digit",
        side: "left",
        pos: i + 2,
        label: `左 ${i + 1} 桁目（全${i + 2}桁目）`,
        digit: d,
        codeSet: p,
        bits,
        ones,
        runs: getRunWidths(bits),
        startMod: mod,
        desc:
          p === "L"
            ? `Lコード（奇数パリティ：黒合計 ${ones} モジュール）。白(0)始まり・黒(1)終わり。`
            : `Gコード（偶数パリティ：黒合計 ${ones} モジュール）。白(0)始まり・黒(1)終わり。`
      });
      mod += 7;
    }

    zones.push({
      id: "guard-center",
      kind: "guard",
      label: "中央ガードバー",
      digit: null,
      codeSet: "GUARD",
      bits: "01010",
      startMod: mod,
      desc: "左6桁（白始まり）と右6桁（黒始まり）を区切る5モジュールの境界（01010）。"
    });
    mod += 5;

    for (let i = 0; i < 6; i++) {
      const d = digits[i + 7];
      const bits = EAN_R[d];
      const ones = bits.split("").filter((b) => b === "1").length;
      const isCd = i === 5;
      zones.push({
        id: `right-${i}`,
        kind: "digit",
        side: "right",
        pos: i + 8,
        label: isCd ? "右 6 桁目（チェックディジット）" : `右 ${i + 1} 桁目（全${i + 8}桁目）`,
        digit: d,
        codeSet: "R",
        bits,
        ones,
        runs: getRunWidths(bits),
        startMod: mod,
        desc: isCd
          ? `Rコード（偶数パリティ：黒合計 ${ones} モジュール）。前の12桁から算出される誤り検出用の末尾桁です。`
          : `Rコード（偶数パリティ：黒合計 ${ones} モジュール）。黒(1)始まり・白(0)終わり。逆から読むとGコードになります。`
      });
      mod += 7;
    }

    zones.push({
      id: "guard-right",
      kind: "guard",
      label: "右ガードバー",
      digit: null,
      codeSet: "GUARD",
      bits: "101",
      startMod: mod,
      desc: "バーコードの終了を示す基準バー（101）。この右側に最低7モジュール以上の白い余白（クワイエットゾーン）が続きます。"
    });

    const fullBits = zones.map((z) => z.bits).join("");
    return { code13, first, parity, zones, fullBits };
  }

  function buildBarcodeSvg(encoded, options) {
    const opts = options || {};
    const qzLeft = 10;
    const qzRight = 8;
    const totalMods = qzLeft + 95 + qzRight; // 113
    const modW = opts.modW || 4;
    const width = totalMods * modW;
    const barTop = 18;
    const barH = opts.barH || 96;
    const guardExtra = 14;
    const height = barTop + barH + 34;

    let svg = `<svg class="barcode-svg-interactive" viewBox="0 0 ${width} ${height}" role="img" aria-label="JAN-13 バーコード ${encoded.code13}">`;
    svg += `<rect width="${width}" height="${height}" fill="#FFFFFF"/>`;

    // Quiet zone subtle ticks if interactive
    if (opts.interactive) {
      svg += `<text x="${(qzLeft * modW) / 2}" y="12" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="#8A94A6">QZ</text>`;
      svg += `<text x="${(qzLeft + 95 + qzRight / 2) * modW}" y="12" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="8.5" fill="#8A94A6">QZ</text>`;
    }

    // First digit (placed outside to the left)
    svg += `<text x="${(qzLeft - 4.5) * modW}" y="${barTop + barH + 22}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="700" fill="#C63D2A">${encoded.first}</text>`;

    encoded.zones.forEach((zone, idx) => {
      const x0 = (qzLeft + zone.startMod) * modW;
      const w0 = zone.bits.length * modW;
      const isSelected = opts.selectedIdx === idx;
      const isGuard = zone.kind === "guard";
      const h = isGuard ? barH + guardExtra : barH;

      let tint = "rgba(27, 73, 101, 0.14)";
      let barColor = "#141A24";
      if (opts.colorizeParity && zone.side === "left") {
        barColor = zone.codeSet === "L" ? "#1B4965" : "#C63D2A";
      }
      if (zone.codeSet === "G") tint = "rgba(198, 61, 42, 0.14)";
      if (zone.codeSet === "R") tint = "rgba(26, 107, 96, 0.14)";
      if (isGuard) tint = "rgba(158, 107, 30, 0.18)";

      svg += `<g class="bc-group${isSelected ? " is-selected" : ""}" data-zone-idx="${idx}">`;
      svg += `<rect class="bc-hit-bg" x="${x0}" y="${barTop - 6}" width="${w0}" height="${barH + 34}" rx="3" fill="${tint}" ${isSelected ? 'style="opacity:1"' : ""}/>`;

      for (let b = 0; b < zone.bits.length; b++) {
        if (zone.bits[b] === "1") {
          svg += `<rect x="${x0 + b * modW}" y="${barTop}" width="${modW + 0.15}" height="${h}" fill="${barColor}"/>`;
        }
      }

      if (zone.digit !== null) {
        svg += `<text x="${x0 + w0 / 2}" y="${barTop + barH + 22}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="15" font-weight="600" fill="#161C26">${zone.digit}</text>`;
        if (opts.showTopBadges) {
          const badgeColor =
            zone.codeSet === "L" ? "#1B4965" : zone.codeSet === "G" ? "#C63D2A" : "#1A6B60";
          svg += `<text x="${x0 + w0 / 2}" y="12" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9.5" font-weight="700" fill="${badgeColor}">${zone.codeSet}</text>`;
        }
      }
      svg += `</g>`;
    });

    svg += `</svg>`;
    return svg;
  }

  /* ------------------------------------------------------------------------
     0. Hero Live Barcode Specimen
     ------------------------------------------------------------------------ */
  function initHeroSpecimen() {
    const stage = document.getElementById("hero-barcode-stage");
    const parityStrip = document.getElementById("hero-parity-strip");
    const captionEl = document.getElementById("hero-specimen-caption");
    const stampEl = document.getElementById("hero-specimen-stamp");
    const presetBtns = document.querySelectorAll("[data-hero-code]");
    if (!stage || !parityStrip) return;

    const DESCRIPTIONS = {
      "4901777018884":
        "先頭の「4」（日本JAN）はバーとして描かれず、左6桁のパリティ配列「LGLLGG」に暗号のように隠されています。",
      "0012345678905":
        "先頭が「0」のときは「LLLLLL」（全部L）。これが米国の旧12桁規格 UPC-A と完全互換になる秘密です！",
      "9784003101018":
        "本の裏表紙にあるISBN-13（978始まり）もJANと同じ構造。先頭「9」は「LGGLGL」の並びで表現されます。"
    };

    function renderHero(code) {
      const encoded = encodeJan13(code);
      stage.innerHTML =
        buildBarcodeSvg(encoded, { colorizeParity: true, showTopBadges: true, barH: 82 }) +
        '<div class="hero-laser-line" aria-hidden="true"></div>';

      parityStrip.innerHTML = encoded.parity
        .split("")
        .map((p, idx) => {
          const d = code[idx + 1];
          return `<div class="parity-cell is-${p}"><div>${d}</div><div>${p === "L" ? "L(奇)" : "G(偶)"}</div></div>`;
        })
        .join("");

      if (stampEl) stampEl.textContent = `先頭「${encoded.first}」= ${encoded.parity}`;
      if (captionEl) captionEl.textContent = DESCRIPTIONS[code] || "";

      presetBtns.forEach((btn) => {
        btn.classList.toggle("is-active", btn.getAttribute("data-hero-code") === code);
      });
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => renderHero(btn.getAttribute("data-hero-code")));
    });

    renderHero("4901777018884");
  }

  /* ------------------------------------------------------------------------
     1. Lab 1: JAN-13 Barcode Dissector & Laser Scanner
     ------------------------------------------------------------------------ */
  function initBarcodeLab() {
    const inputEl = document.getElementById("bc-input");
    const svgBox = document.getElementById("bc-canvas-box");
    const svgHolder = document.getElementById("bc-svg-holder");
    const beamEl = document.getElementById("bc-laser-beam");
    const inspectorEl = document.getElementById("bc-inspector");
    const cdGridEl = document.getElementById("bc-cd-grid");
    const cdSummaryEl = document.getElementById("bc-cd-summary");
    const parityRevealEl = document.getElementById("bc-parity-reveal");
    const flipBannerEl = document.getElementById("bc-flip-banner");
    const waveCanvas = document.getElementById("bc-waveform-canvas");

    const colorizeChk = document.getElementById("bc-colorize-chk");
    const flipBtn = document.getElementById("bc-flip-btn");
    const scanBtn = document.getElementById("bc-scan-btn");
    const breakBtn = document.getElementById("bc-break-btn");
    const fixBtn = document.getElementById("bc-fix-btn");
    const presetBtns = document.querySelectorAll("[data-bc-preset]");

    if (!inputEl || !svgHolder) return;

    let currentCode = "4901777018884";
    let selectedZoneIdx = 1;
    let isFlipped = false;
    let scanAnimId = 0;

    function normalizeCode(raw) {
      const digits = (raw || "").replace(/[^0-9]/g, "");
      if (digits.length >= 13) return digits.slice(0, 13);
      if (digits.length === 12) {
        const cd = computeJanCheckDigit(digits).checkDigit;
        return digits + String(cd);
      }
      const padded = (digits + "490177701888").slice(0, 12);
      const cd = computeJanCheckDigit(padded).checkDigit;
      return padded + String(cd);
    }

    function drawWaveform(bits, progress) {
      if (!waveCanvas) return;
      const ctx = waveCanvas.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = waveCanvas.clientWidth || 500;
      const cssH = 86;
      if (waveCanvas.width !== Math.round(cssW * dpr)) {
        waveCanvas.width = Math.round(cssW * dpr);
        waveCanvas.height = Math.round(cssH * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const paddedBits = "0000" + bits + "0000";
      const n = paddedBits.length;
      const step = cssW / n;
      const maxIdx = Math.floor(n * progress);

      // Reference guide lines
      ctx.strokeStyle = "rgba(154, 167, 188, 0.2)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 18);
      ctx.lineTo(cssW, 18);
      ctx.moveTo(0, 66);
      ctx.lineTo(cssW, 66);
      ctx.stroke();

      ctx.fillStyle = "#9AA7BC";
      ctx.font = "10px 'IBM Plex Mono', monospace";
      ctx.fillText("白反射(0)", 6, 14);
      ctx.fillText("黒吸収(1)", 6, 79);

      // Digital reflectance pulse train
      ctx.strokeStyle = "#4CC9F0";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= maxIdx && i < n; i++) {
        const bit = paddedBits[i];
        const y = bit === "1" ? 64 : 20;
        const x = i * step;
        if (i === 0) ctx.moveTo(x, y);
        else {
          const prevY = paddedBits[i - 1] === "1" ? 64 : 20;
          if (prevY !== y) ctx.lineTo(x, prevY);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(x + step, y);
      }
      ctx.stroke();

      // Current laser head marker
      if (progress > 0 && progress < 1) {
        const lx = progress * cssW;
        ctx.strokeStyle = "#F87171";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx, 4);
        ctx.lineTo(lx, cssH - 4);
        ctx.stroke();
      }
      ctx.restore();
    }

    function renderInspector(encoded) {
      const zone = encoded.zones[selectedZoneIdx] || encoded.zones[1];
      const runsText = zone.runs ? zone.runs.join("-") : getRunWidths(zone.bits).join("-");
      const parityText =
        zone.codeSet === "GUARD"
          ? "境界マーカー"
          : zone.codeSet === "L"
            ? "L（奇数・黒" + zone.ones + "本）"
            : zone.codeSet === "G"
              ? "G（偶数・黒" + zone.ones + "本）"
              : "R（偶数・黒" + zone.ones + "本）";

      inspectorEl.innerHTML = `
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:0.94rem;">選択中：${zone.label}</strong>
          <span class="mono" style="font-size:0.78rem;color:var(--ink-muted);">モジュール位置 ${zone.startMod + 1}〜${zone.startMod + zone.bits.length} / 95</span>
        </div>
        <p style="font-size:0.84rem;color:var(--ink-secondary);margin:6px 0 0;">${zone.desc}</p>
        <div class="bc-inspector-grid">
          <div class="mini-stat">
            <div class="mini-stat-label">表す数字</div>
            <div class="mini-stat-val">${zone.digit !== null ? zone.digit : "—"}</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-label">符号セット</div>
            <div class="mini-stat-val">${parityText}</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-label">ビット列 (1=黒)</div>
            <div class="mini-stat-val">${zone.bits}</div>
          </div>
          <div class="mini-stat">
            <div class="mini-stat-label">白黒幅の比</div>
            <div class="mini-stat-val">${runsText} (計${zone.bits.length})</div>
          </div>
        </div>
      `;
    }

    function renderBarcodeLab() {
      const encoded = encodeJan13(currentCode);
      svgHolder.innerHTML = buildBarcodeSvg(encoded, {
        interactive: true,
        colorizeParity: colorizeChk ? colorizeChk.checked : true,
        showTopBadges: true,
        selectedIdx: selectedZoneIdx
      });

      svgHolder.querySelectorAll(".bc-group").forEach((g) => {
        const idx = Number(g.getAttribute("data-zone-idx"));
        g.addEventListener("click", () => {
          selectedZoneIdx = idx;
          renderBarcodeLab();
        });
      });

      renderInspector(encoded);

      // Hidden 1st digit parity summary
      if (parityRevealEl) {
        parityRevealEl.innerHTML = `
          先頭桁 <strong class="mono" style="color:var(--accent-vermilion);font-size:1.08rem;">${encoded.first}</strong>
          は、左6桁のパリティ並び <strong class="mono">${encoded.parity}</strong> として暗号化されています
          ${encoded.first === 0 ? "（全L＝米国UPC-Aと100%同一！）" : ""}
        `;
      }

      // Check digit breakdown
      const first12 = currentCode.slice(0, 12);
      const actualCd = Number(currentCode[12]);
      const cdInfo = computeJanCheckDigit(first12);
      const isValid = actualCd === cdInfo.checkDigit;

      cdGridEl.innerHTML = currentCode
        .split("")
        .map((ch, i) => {
          if (i === 12) {
            return `<div class="cd-cell is-cd"><div class="cd-cell-w">CD</div><div class="cd-cell-d">${ch}</div></div>`;
          }
          const w = i % 2 === 0 ? 1 : 3;
          return `<div class="cd-cell ${w === 3 ? "is-w3" : ""}"><div class="cd-cell-w">×${w}</div><div class="cd-cell-d">${ch}</div></div>`;
        })
        .join("");

      cdSummaryEl.className = `cd-status ${isValid ? "is-valid" : "is-invalid"}`;
      cdSummaryEl.innerHTML = isValid
        ? `✓ 有効なJAN-13コード：奇数桁和(${cdInfo.oddSum})×1 + 偶数桁和(${cdInfo.evenSum})×3 = ${cdInfo.total} → (10 - ${cdInfo.total % 10}) mod 10 = <strong>${cdInfo.checkDigit}</strong>（末尾と一致）`
        : `✕ チェックディジット不一致！正しい末尾は <strong>${cdInfo.checkDigit}</strong> のはずですが、現在は <strong>${actualCd}</strong> になっています（レジがエラー音を鳴らして弾きます）。`;

      if (flipBannerEl) {
        if (isFlipped) {
          const revBits = encoded.fullBits.split("").reverse().join("");
          flipBannerEl.hidden = false;
          flipBannerEl.innerHTML = `
            <strong>逆さまスキャン検知中（180°回転）:</strong>
            レーザーが左から右へ読むと、右端だった Rコード群が逆読みされすべて偶数パリティの <span class="mono">GGGGGG</span> になります。
            正規の左半分は先頭が必ず <span class="mono">L</span> なので、スキャナは「逆さまだ！」と即座に見抜きビット列を全反転（先頭14bit: <span class="mono">${revBits.slice(0, 14)}...</span>）して正しく <strong>${currentCode}</strong> と復号します。
          `;
        } else {
          flipBannerEl.hidden = true;
        }
      }

      const waveBits = isFlipped ? encoded.fullBits.split("").reverse().join("") : encoded.fullBits;
      drawWaveform(waveBits, 1);
    }

    inputEl.addEventListener("input", () => {
      const clean = inputEl.value.replace(/[^0-9]/g, "");
      if (clean.length === 13) {
        currentCode = clean;
        renderBarcodeLab();
      } else if (clean.length === 12) {
        currentCode = normalizeCode(clean);
        renderBarcodeLab();
      }
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        currentCode = btn.getAttribute("data-bc-preset");
        inputEl.value = currentCode;
        selectedZoneIdx = 1;
        renderBarcodeLab();
      });
    });

    if (colorizeChk) colorizeChk.addEventListener("change", renderBarcodeLab);

    if (flipBtn) {
      flipBtn.addEventListener("click", () => {
        isFlipped = !isFlipped;
        svgBox.classList.toggle("is-flipped", isFlipped);
        flipBtn.textContent = isFlipped ? "元の向きに戻す" : "180° 逆さまスキャン検証";
        renderBarcodeLab();
      });
    }

    if (breakBtn) {
      breakBtn.addEventListener("click", () => {
        const last = (Number(currentCode[12]) + 1) % 10;
        currentCode = currentCode.slice(0, 12) + String(last);
        inputEl.value = currentCode;
        selectedZoneIdx = 13;
        renderBarcodeLab();
      });
    }

    if (fixBtn) {
      fixBtn.addEventListener("click", () => {
        const cd = computeJanCheckDigit(currentCode.slice(0, 12)).checkDigit;
        currentCode = currentCode.slice(0, 12) + String(cd);
        inputEl.value = currentCode;
        renderBarcodeLab();
      });
    }

    if (scanBtn) {
      scanBtn.addEventListener("click", () => {
        if (scanAnimId) cancelAnimationFrame(scanAnimId);
        const encoded = encodeJan13(currentCode);
        const waveBits = isFlipped ? encoded.fullBits.split("").reverse().join("") : encoded.fullBits;
        const duration = 1250;
        const start = performance.now();
        if (beamEl) beamEl.style.opacity = "1";

        function step(now) {
          const t = Math.min(1, (now - start) / duration);
          if (beamEl) {
            const pct = isFlipped ? (1 - t) * 84 + 8 : t * 84 + 8;
            beamEl.style.left = pct + "%";
          }
          drawWaveform(waveBits, t);
          if (t < 1) {
            scanAnimId = requestAnimationFrame(step);
          } else {
            if (beamEl) beamEl.style.opacity = "0";
            scanAnimId = 0;
          }
        }
        scanAnimId = requestAnimationFrame(step);
      });
    }

    inputEl.value = currentCode;
    renderBarcodeLab();
  }

  /* ------------------------------------------------------------------------
     2. Lab 2: QR Code 1:1:3:1:1 Finder Slicer, Mask & Damage Lab
     ------------------------------------------------------------------------ */
  function initQRLab() {
    const canvas = document.getElementById("qr-canvas");
    const angleSlider = document.getElementById("qr-angle-slider");
    const angleValEl = document.getElementById("qr-angle-val");
    const ratioReadoutEl = document.getElementById("qr-ratio-readout");
    const maskSelect = document.getElementById("qr-mask-select");
    const penaltyEl = document.getElementById("qr-penalty-val");
    const layerChk = document.getElementById("qr-layer-chk");
    const logoBtn = document.getElementById("qr-logo-btn");
    const clearBtn = document.getElementById("qr-clear-btn");
    const damagePctEl = document.getElementById("qr-damage-pct");
    const eccGridEl = document.getElementById("qr-ecc-grid");
    if (!canvas) return;

    const SIZE = 21; // Version 1 QR Code (21x21)
    const ctx = canvas.getContext("2d");

    // Precompute module roles: 'finder', 'sep', 'timing', 'format', 'dark', 'data'
    const roles = Array.from({ length: SIZE }, () => Array(SIZE).fill("data"));
    const fixed = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));

    function placeFinder(r0, c0) {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = r0 + dr;
          const c = c0 + dc;
          if (r < 0 || r >= SIZE || c < 0 || c >= SIZE) continue;
          if (dr === -1 || dr === 7 || dc === -1 || dc === 7) {
            roles[r][c] = "sep";
            fixed[r][c] = 0;
          } else {
            roles[r][c] = "finder";
            const onOuter = dr === 0 || dr === 6 || dc === 0 || dc === 6;
            const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
            fixed[r][c] = onOuter || inCenter ? 1 : 0;
          }
        }
      }
    }
    placeFinder(0, 0);
    placeFinder(0, 14);
    placeFinder(14, 0);

    // Timing patterns
    for (let i = 8; i <= 12; i++) {
      roles[6][i] = "timing";
      fixed[6][i] = i % 2 === 0 ? 1 : 0;
      roles[i][6] = "timing";
      fixed[i][6] = i % 2 === 0 ? 1 : 0;
    }

    // Dark module (always black at row 13, col 8 in V1)
    roles[13][8] = "dark";
    fixed[13][8] = 1;

    // Format info reserved cells
    for (let i = 0; i < 9; i++) {
      if (roles[8][i] === "data") roles[8][i] = "format";
      if (roles[i][8] === "data") roles[i][8] = "format";
    }
    for (let i = 13; i < 21; i++) {
      if (roles[8][i] === "data") roles[8][i] = "format";
    }
    for (let i = 14; i < 21; i++) {
      if (roles[i][8] === "data") roles[i][8] = "format";
    }

    // Standard ISO format bits for Level M (00) + Mask 0..7 (15 bits pre-XORed with 101010000010010)
    const FORMAT_BITS_M = [
      "101010000010010", "101000100100101", "101111001111100", "101101101001011",
      "100010111111001", "100000011001110", "100111110010111", "100101010100000"
    ];

    // Real Reed-Solomon GF(256) encoder for Version 1-M (16 data + 10 ECC bytes = 26 bytes = 208 bits)
    function buildRawDataBits() {
      // Byte mode (0100), length 12 ("EVERYDAYTECH")
      const msg = "EVERYDAYTECH";
      let bitStr = "0100" + msg.length.toString(2).padStart(8, "0");
      for (let i = 0; i < msg.length; i++) {
        bitStr += msg.charCodeAt(i).toString(2).padStart(8, "0");
      }
      bitStr += "0000"; // terminator
      while (bitStr.length % 8 !== 0) bitStr += "0";
      const dataBytes = [];
      for (let i = 0; i < bitStr.length; i += 8) {
        dataBytes.push(parseInt(bitStr.slice(i, i + 8), 2));
      }
      const pads = [0xec, 0x11];
      let pi = 0;
      while (dataBytes.length < 16) {
        dataBytes.push(pads[pi++ % 2]);
      }

      // GF(256) with primitive polynomial 0x11D
      const exp = new Uint8Array(512);
      const log = new Uint8Array(256);
      let x = 1;
      for (let i = 0; i < 255; i++) {
        exp[i] = x;
        log[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
      }
      for (let i = 255; i < 512; i++) exp[i] = exp[i - 255];
      const gfMul = (a, b) => (a === 0 || b === 0 ? 0 : exp[log[a] + log[b]]);

      // Generator polynomial of degree 10
      let gen = [1];
      for (let i = 0; i < 10; i++) {
        const next = new Array(gen.length + 1).fill(0);
        for (let j = 0; j < gen.length; j++) {
          next[j] ^= gen[j];
          next[j + 1] ^= gfMul(gen[j], exp[i]);
        }
        gen = next;
      }

      const rem = new Array(10).fill(0);
      for (let i = 0; i < dataBytes.length; i++) {
        const factor = dataBytes[i] ^ rem[0];
        rem.shift();
        rem.push(0);
        for (let j = 0; j < 10; j++) {
          rem[j] ^= gfMul(gen[j + 1], factor);
        }
      }

      const allBytes = dataBytes.concat(rem);
      return allBytes.map((b) => b.toString(2).padStart(8, "0")).join("");
    }

    const rawBits = buildRawDataBits();
    const unmaskedData = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
    let dataModuleCount = 0;
    {
      let bitIdx = 0;
      let upward = true;
      for (let col = SIZE - 1; col >= 1; col -= 2) {
        if (col === 6) col--;
        for (let step = 0; step < SIZE; step++) {
          const r = upward ? SIZE - 1 - step : step;
          for (let dx = 0; dx < 2; dx++) {
            const c = col - dx;
            if (roles[r][c] === "data") {
              unmaskedData[r][c] = bitIdx < rawBits.length ? Number(rawBits[bitIdx++]) : 0;
              dataModuleCount++;
            }
          }
        }
        upward = !upward;
      }
    }

    const MASK_FNS = [
      (r, c) => (r + c) % 2 === 0,
      (r, c) => r % 2 === 0,
      (r, c) => c % 3 === 0,
      (r, c) => (r + c) % 3 === 0,
      (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
      (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
      (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
      (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
    ];

    const damaged = Array.from({ length: SIZE }, () => Array(SIZE).fill(false));
    let maskIdx = 2;
    let scanAngle = 25;
    let isDrawing = false;

    function buildMatrix(mIdx) {
      const m = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
      const fBits = FORMAT_BITS_M[mIdx];
      const maskFn = MASK_FNS[mIdx];

      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          if (fixed[r][c] !== null) {
            m[r][c] = fixed[r][c];
          } else if (roles[r][c] === "data") {
            m[r][c] = unmaskedData[r][c] ^ (maskFn(r, c) ? 1 : 0);
          }
        }
      }

      // Place 15 format bits in both standard copies
      const coords1 = [
        [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
        [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8]
      ];
      const coords2 = [
        [20, 8], [19, 8], [18, 8], [17, 8], [16, 8], [15, 8], [14, 8],
        [8, 13], [8, 14], [8, 15], [8, 16], [8, 17], [8, 18], [8, 19], [8, 20]
      ];
      for (let i = 0; i < 15; i++) {
        const bit = Number(fBits[i]);
        m[coords1[i][0]][coords1[i][1]] = bit;
        m[coords2[i][0]][coords2[i][1]] = bit;
      }
      return m;
    }

    function calcPenalty(m) {
      let score = 0;
      // Rule 1: 5+ consecutive same color in row/col
      for (let r = 0; r < SIZE; r++) {
        let run = 1;
        for (let c = 1; c < SIZE; c++) {
          if (m[r][c] === m[r][c - 1]) run++;
          else {
            if (run >= 5) score += 3 + (run - 5);
            run = 1;
          }
        }
        if (run >= 5) score += 3 + (run - 5);
      }
      for (let c = 0; c < SIZE; c++) {
        let run = 1;
        for (let r = 1; r < SIZE; r++) {
          if (m[r][c] === m[r - 1][c]) run++;
          else {
            if (run >= 5) score += 3 + (run - 5);
            run = 1;
          }
        }
        if (run >= 5) score += 3 + (run - 5);
      }
      // Rule 2: 2x2 blocks
      for (let r = 0; r < SIZE - 1; r++) {
        for (let c = 0; c < SIZE - 1; c++) {
          const v = m[r][c];
          if (v === m[r][c + 1] && v === m[r + 1][c] && v === m[r + 1][c + 1]) score += 3;
        }
      }
      // Rule 4: dark ratio balance
      let dark = 0;
      for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) dark += m[r][c];
      const pct = (dark / (SIZE * SIZE)) * 100;
      score += Math.floor(Math.abs(pct - 50) / 5) * 10;
      return score;
    }

    function measureFinderRatio(angleDeg) {
      const rad = (angleDeg * Math.PI) / 180;
      const dx = Math.cos(rad);
      const dy = Math.sin(rad);
      // Sample finely through center of top-left 7x7 finder (center at 3.5, 3.5)
      const runs = [];
      let prev = -1;
      let count = 0;
      const step = 0.02;
      for (let t = -5.5; t <= 5.5; t += step) {
        const x = 3.5 + t * dx;
        const y = 3.5 + t * dy;
        let val = 0;
        if (x >= 0 && x < 7 && y >= 0 && y < 7) {
          const r = Math.floor(y);
          const c = Math.floor(x);
          val = fixed[r][c] === 1 ? 1 : 0;
        }
        if (val === prev) count++;
        else {
          if (prev !== -1) runs.push({ val: prev, len: count * step });
          prev = val;
          count = 1;
        }
      }
      if (count > 0) runs.push({ val: prev, len: count * step });
      // Extract the 5 segments 1-0-1-0-1
      for (let i = 0; i <= runs.length - 5; i++) {
        if (
          runs[i].val === 1 &&
          runs[i + 1].val === 0 &&
          runs[i + 2].val === 1 &&
          runs[i + 3].val === 0 &&
          runs[i + 4].val === 1
        ) {
          const base = runs[i].len;
          return runs.slice(i, i + 5).map((s) => (s.len / base).toFixed(2));
        }
      }
      return ["1.00", "1.00", "3.00", "1.00", "1.00"];
    }

    function renderQR() {
      const matrix = buildMatrix(maskIdx);
      const showLayers = layerChk ? layerChk.checked : true;
      const W = canvas.width;
      const pad = 16;
      const cell = (W - pad * 2) / SIZE;

      ctx.clearRect(0, 0, W, W);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, W, W);

      let damagedDataCount = 0;

      for (let r = 0; r < SIZE; r++) {
        for (let c = 0; c < SIZE; c++) {
          const x = pad + c * cell;
          const y = pad + r * cell;
          const role = roles[r][c];

          if (damaged[r][c]) {
            if (role === "data") damagedDataCount++;
            ctx.fillStyle = "#E8B931";
            ctx.fillRect(x, y, cell + 0.3, cell + 0.3);
            ctx.strokeStyle = "#9E6B1E";
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(x + 2, y + 2);
            ctx.lineTo(x + cell - 2, y + cell - 2);
            ctx.stroke();
            continue;
          }

          if (matrix[r][c] === 1) {
            if (!showLayers) {
              ctx.fillStyle = "#141A24";
            } else if (role === "finder") {
              ctx.fillStyle = "#C63D2A";
            } else if (role === "timing") {
              ctx.fillStyle = "#1A6B60";
            } else if (role === "format" || role === "dark") {
              ctx.fillStyle = "#9E6B1E";
            } else {
              ctx.fillStyle = "#1B4965";
            }
            ctx.fillRect(x, y, cell + 0.3, cell + 0.3);
          } else if (showLayers && role === "finder") {
            ctx.fillStyle = "rgba(198, 61, 42, 0.08)";
            ctx.fillRect(x, y, cell, cell);
          }
        }
      }

      // Draw interactive laser scanline across top-left finder pattern center
      const cx = pad + 3.5 * cell;
      const cy = pad + 3.5 * cell;
      const rad = (scanAngle * Math.PI) / 180;
      const len = 5.4 * cell;
      ctx.save();
      ctx.strokeStyle = "#C63D2A";
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 3]);
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(rad) * len, cy - Math.sin(rad) * len);
      ctx.lineTo(cx + Math.cos(rad) * len, cy + Math.sin(rad) * len);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#C63D2A";
      ctx.beginPath();
      ctx.arc(cx, cy, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Update readouts
      if (angleValEl) angleValEl.textContent = `${scanAngle}°`;
      if (ratioReadoutEl) {
        const r5 = measureFinderRatio(scanAngle);
        ratioReadoutEl.textContent = `実測比  ${r5.join(" : ")}  （常に 1 : 1 : 3 : 1 : 1！）`;
      }
      if (penaltyEl) {
        penaltyEl.textContent = `${calcPenalty(matrix)} 点（低いほど認識しやすい）`;
      }

      const dmgPct = (damagedDataCount / dataModuleCount) * 100;
      if (damagePctEl) {
        damagePctEl.textContent = `${dmgPct.toFixed(1)}% (${damagedDataCount}/${dataModuleCount})`;
      }
      if (eccGridEl) {
        const levels = [
          { name: "L (7%)", limit: 7 },
          { name: "M (15%)", limit: 15 },
          { name: "Q (25%)", limit: 25 },
          { name: "H (30%)", limit: 30 }
        ];
        eccGridEl.innerHTML = levels
          .map((lv) => {
            const ok = dmgPct <= lv.limit;
            return `<div class="ecc-pill ${ok ? "is-ok" : "is-fail"}"><div><strong>${lv.name}</strong></div><div>${ok ? "✓ 復元可能" : "✕ 限界超過"}</div></div>`;
          })
          .join("");
      }
    }

    function paintAtPointer(e) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleX;
      const pad = 16;
      const cell = (canvas.width - pad * 2) / SIZE;
      const c = Math.floor((x - pad) / cell);
      const r = Math.floor((y - pad) / cell);
      if (r >= 0 && r < SIZE && c >= 0 && c < SIZE && roles[r][c] === "data") {
        damaged[r][c] = true;
        renderQR();
      }
    }

    canvas.addEventListener("pointerdown", (e) => {
      isDrawing = true;
      paintAtPointer(e);
    });
    window.addEventListener("pointerup", () => {
      isDrawing = false;
    });
    canvas.addEventListener("pointermove", (e) => {
      if (isDrawing) paintAtPointer(e);
    });

    if (angleSlider) {
      angleSlider.addEventListener("input", () => {
        scanAngle = Number(angleSlider.value);
        renderQR();
      });
    }
    if (maskSelect) {
      maskSelect.addEventListener("change", () => {
        maskIdx = Number(maskSelect.value);
        renderQR();
      });
    }
    if (layerChk) layerChk.addEventListener("change", renderQR);

    if (logoBtn) {
      logoBtn.addEventListener("click", () => {
        for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) damaged[r][c] = false;
        // Simulate a 6x6 center logo covering ~17% of data modules
        for (let r = 8; r <= 13; r++) {
          for (let c = 8; c <= 13; c++) {
            if (roles[r][c] === "data") damaged[r][c] = true;
          }
        }
        renderQR();
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) damaged[r][c] = false;
        renderQR();
      });
    }

    renderQR();
  }

  /* ------------------------------------------------------------------------
     3. Lab 3: Credit Card Luhn Algorithm Lab
     ------------------------------------------------------------------------ */
  function initLuhnLab() {
    const inputEl = document.getElementById("luhn-input");
    const gridEl = document.getElementById("luhn-digits-grid");
    const statusEl = document.getElementById("luhn-status");
    const brandEl = document.getElementById("luhn-brand");
    const presetBtns = document.querySelectorAll("[data-luhn-preset]");
    const swapBtn = document.getElementById("luhn-swap-btn");
    const blindBtn = document.getElementById("luhn-blind-btn");
    const fixBtn = document.getElementById("luhn-fix-btn");
    if (!inputEl || !gridEl) return;

    // Pure mathematical test numbers (not real accounts)
    let digitsStr = "4532015112830366";

    function detectNetwork(s) {
      if (s.startsWith("4")) return "Visa 形式 (先頭 4)";
      if (/^5[1-5]/.test(s)) return "Mastercard 形式 (先頭 51–55)";
      if (s.startsWith("35")) return "JCB 形式 (先頭 35)";
      if (s.startsWith("34") || s.startsWith("37")) return "Amex 形式 (先頭 34/37)";
      return "その他 ISO/IEC 7812 形式";
    }

    function evaluateLuhn(s) {
      const arr = s.split("").map(Number);
      const len = arr.length;
      const steps = [];
      let sum = 0;

      for (let i = 0; i < len; i++) {
        const fromRight = len - 1 - i;
        const doubled = fromRight % 2 === 1;
        const raw = arr[i];
        let val = raw;
        let op = "×1";
        if (doubled) {
          const d2 = raw * 2;
          val = d2 > 9 ? d2 - 9 : d2;
          op = d2 > 9 ? `×2=${d2}→${val}` : `×2`;
        }
        sum += val;
        steps.push({ raw, doubled, op, val, isCheck: i === len - 1 });
      }
      return { steps, sum, valid: sum % 10 === 0 };
    }

    function renderLuhn() {
      const clean = digitsStr.replace(/[^0-9]/g, "").slice(0, 16);
      if (!clean.length) return;
      digitsStr = clean;
      const res = evaluateLuhn(clean);

      if (brandEl) brandEl.textContent = detectNetwork(clean);

      gridEl.innerHTML = res.steps
        .map(
          (st, idx) => `
          <button type="button" class="luhn-cell ${st.doubled ? "is-doubled" : ""} ${st.isCheck ? "is-check" : ""}" data-luhn-idx="${idx}" title="クリックで1増やして誤り検出を実験">
            <div class="luhn-orig">${st.raw}</div>
            <div class="luhn-op">${st.isCheck ? "CD" : st.op}</div>
            <div class="luhn-val">${st.val}</div>
          </button>
        `
        )
        .join("");

      gridEl.querySelectorAll("[data-luhn-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.getAttribute("data-luhn-idx"));
          const arr = digitsStr.split("");
          arr[i] = String((Number(arr[i]) + 1) % 10);
          digitsStr = arr.join("");
          inputEl.value = digitsStr.replace(/(.{4})/g, "$1 ").trim();
          renderLuhn();
        });
      });

      statusEl.className = `cd-status ${res.valid ? "is-valid" : "is-invalid"}`;
      statusEl.innerHTML = res.valid
        ? `✓ Luhn 検証クリア：合計 <strong>${res.sum}</strong>（${res.sum} mod 10 = <strong>0</strong>）。形式上有効なチェックディジットです。`
        : `✕ Luhn 検証エラー！合計 <strong>${res.sum}</strong>（${res.sum} mod 10 = <strong>${res.sum % 10} ≠ 0</strong>）。決済サーバーへ送信する前にタイプミスを即座に検出しました！`;
    }

    inputEl.addEventListener("input", () => {
      const clean = inputEl.value.replace(/[^0-9]/g, "").slice(0, 16);
      if (clean.length >= 12) {
        digitsStr = clean;
        renderLuhn();
      }
    });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        digitsStr = btn.getAttribute("data-luhn-preset");
        inputEl.value = digitsStr.replace(/(.{4})/g, "$1 ").trim();
        renderLuhn();
      });
    });

    if (swapBtn) {
      swapBtn.addEventListener("click", () => {
        const arr = digitsStr.split("");
        if (arr.length >= 10) {
          const tmp = arr[6];
          arr[6] = arr[7];
          arr[7] = tmp;
          digitsStr = arr.join("");
          inputEl.value = digitsStr.replace(/(.{4})/g, "$1 ").trim();
          renderLuhn();
        }
      });
    }

    if (blindBtn) {
      blindBtn.addEventListener("click", () => {
        // Toggle famous 09 <-> 90 transposition at positions 12-13 in a valid test number
        if (digitsStr.includes("09")) {
          digitsStr = digitsStr.replace("09", "90");
        } else if (digitsStr.includes("90")) {
          digitsStr = digitsStr.replace("90", "09");
        } else {
          // Valid Luhn number containing "09"
          digitsStr = "4532015112090364";
          const base15 = digitsStr.slice(0, 15);
          const partial = evaluateLuhn(base15 + "0").sum;
          const cd = (10 - (partial % 10)) % 10;
          digitsStr = base15 + String(cd);
        }
        inputEl.value = digitsStr.replace(/(.{4})/g, "$1 ").trim();
        renderLuhn();
      });
    }

    if (fixBtn) {
      fixBtn.addEventListener("click", () => {
        const prefix = digitsStr.slice(0, -1);
        const partial = evaluateLuhn(prefix + "0").sum;
        const cd = (10 - (partial % 10)) % 10;
        digitsStr = prefix + String(cd);
        inputEl.value = digitsStr.replace(/(.{4})/g, "$1 ").trim();
        renderLuhn();
      });
    }

    inputEl.value = digitsStr.replace(/(.{4})/g, "$1 ").trim();
    renderLuhn();
  }

  /* ------------------------------------------------------------------------
     4. Lab 4: Active Noise Cancellation (ANC) Oscilloscope + Web Audio
     ------------------------------------------------------------------------ */
  let ancAudioStopper = null;

  function initANCLab() {
    const canvas = document.getElementById("anc-canvas");
    const phaseSlider = document.getElementById("anc-phase-slider");
    const freqSlider = document.getElementById("anc-freq-slider");
    const latencySlider = document.getElementById("anc-latency-slider");
    const phaseLabel = document.getElementById("anc-phase-val");
    const freqLabel = document.getElementById("anc-freq-val");
    const latencyLabel = document.getElementById("anc-latency-val");
    const effPhaseEl = document.getElementById("anc-eff-phase");
    const dbEl = document.getElementById("anc-db-val");
    const remainEl = document.getElementById("anc-remain-val");
    const insightEl = document.getElementById("anc-insight");
    const audioBtn = document.getElementById("anc-audio-btn");
    const presetBtns = document.querySelectorAll("[data-anc-preset]");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    let phaseDeg = 180;
    let freqHz = 120;
    let latencyMs = 0.0;
    let animT = 0;

    // Optional real Web Audio synthesis
    let audioCtx = null;
    let oscNoise = null;
    let oscAnti = null;
    let delayNode = null;
    let invertGain = null;
    let masterGain = null;
    let isPlaying = false;

    function stopAudio() {
      if (!isPlaying) return;
      try {
        if (masterGain && audioCtx) {
          masterGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.03);
        }
        window.setTimeout(() => {
          try {
            if (oscNoise) oscNoise.stop();
            if (oscAnti) oscAnti.stop();
          } catch (_) {}
          oscNoise = null;
          oscAnti = null;
        }, 80);
      } catch (_) {}
      isPlaying = false;
      if (audioBtn) audioBtn.textContent = "🔊 実際の音で打ち消しを体験する";
    }
    ancAudioStopper = stopAudio;

    function updateAudioParams() {
      if (!isPlaying || !audioCtx) return;
      const totalDeg = (phaseDeg + freqHz * (latencyMs / 1000) * 360) % 360;
      const rad = (totalDeg * Math.PI) / 180;
      const effAmp = Math.sqrt(2 + 2 * Math.cos(rad)) / 2; // 0 at 180 deg, 1 at 0 deg
      if (oscNoise) oscNoise.frequency.setTargetAtTime(freqHz, audioCtx.currentTime, 0.02);
      if (masterGain) {
        masterGain.gain.setTargetAtTime(Math.max(0.0001, effAmp * 0.11), audioCtx.currentTime, 0.03);
      }
    }

    if (audioBtn) {
      audioBtn.addEventListener("click", () => {
        if (isPlaying) {
          stopAudio();
          return;
        }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === "suspended") audioCtx.resume();

        oscNoise = audioCtx.createOscillator();
        oscNoise.type = "sine";
        oscNoise.frequency.value = freqHz;

        masterGain = audioCtx.createGain();
        masterGain.gain.value = 0.001;

        oscNoise.connect(masterGain);
        masterGain.connect(audioCtx.destination);
        oscNoise.start();
        isPlaying = true;
        updateAudioParams();
        audioBtn.textContent = "🔇 音を止める";
      });
    }

    function updateReadouts() {
      if (phaseLabel) phaseLabel.textContent = `${phaseDeg}°`;
      if (freqLabel) freqLabel.textContent = `${freqHz} Hz（波長 ${(343 / freqHz).toFixed(2)} m）`;
      if (latencyLabel) latencyLabel.textContent = `${latencyMs.toFixed(2)} ms`;

      const delayPhase = freqHz * (latencyMs / 1000) * 360;
      const effDeg = (((phaseDeg + delayPhase) % 360) + 360) % 360;
      const rad = (effDeg * Math.PI) / 180;
      const resultantAmp = Math.sqrt(2 + 2 * Math.cos(rad)); // relative to single wave amplitude=1
      const remainPct = Math.round(resultantAmp * 100);
      const db = resultantAmp < 0.01 ? -40 : 20 * Math.log10(resultantAmp);

      if (effPhaseEl) effPhaseEl.textContent = `${effDeg.toFixed(1)}°`;
      if (dbEl) {
        dbEl.textContent = db <= -39 ? "-40 dB 以下" : `${db >= 0 ? "+" : ""}${db.toFixed(1)} dB`;
        dbEl.style.color = db < -6 ? "#34D399" : db > 1 ? "#F87171" : "#F2B84B";
      }
      if (remainEl) remainEl.textContent = `${remainPct}%`;

      if (insightEl) {
        if (resultantAmp < 0.15) {
          insightEl.textContent =
            "完全に近い破壊的干渉！騒音の山と逆位相波の谷がピタリと重なり、空気の振動がほぼゼロになっています。";
        } else if (latencyMs > 0 && freqHz >= 500) {
          insightEl.textContent = `高音(${freqHz}Hz)は波長が ${(343 / freqHz * 100).toFixed(1)}cm と短いため、たった ${latencyMs.toFixed(2)}ms の処理遅延でも位相が ${delayPhase.toFixed(0)}° ズレて打ち消しが崩れます！これがANCで低音が消しやすい物理的理由です。`;
        } else if (resultantAmp > 1.2) {
          insightEl.textContent =
            "位相が同位相(0°/360°)に近づいたため、逆に波が強め合って元の騒音より大きくなっています（建設的干渉）！";
        } else {
          insightEl.textContent =
            "位相がわずかにズレているため一部が消し残っています。位相差を180°、遅延を0msに近づけると線が真っ平らになります。";
        }
      }
      updateAudioParams();
    }

    function drawLoop() {
      const panel = document.getElementById("lab-anc");
      if (panel && !panel.hidden) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cssW = canvas.clientWidth || 520;
        const cssH = 280;
        if (canvas.width !== Math.round(cssW * dpr)) {
          canvas.width = Math.round(cssW * dpr);
          canvas.height = Math.round(cssH * dpr);
        }
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cssW, cssH);

        // Background subtle oscilloscope axes
        const lanes = [
          { y: 52, label: "① 周囲の騒音", color: "#F2B84B" },
          { y: 138, label: "② ANC 逆位相波", color: "#4CC9F0" },
          { y: 226, label: "③ 鼓膜に届く合成波 (① + ②)", color: "#34D399" }
        ];

        lanes.forEach((lane) => {
          ctx.strokeStyle = "rgba(154,167,188,0.18)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, lane.y);
          ctx.lineTo(cssW, lane.y);
          ctx.stroke();

          ctx.fillStyle = lane.color;
          ctx.font = "11px 'Noto Sans JP', sans-serif";
          ctx.fillText(lane.label, 10, lane.y - 26);
        });

        const cycles = 2.2 + (freqHz / 1200) * 6.5;
        const delayPhaseRad = ((freqHz * (latencyMs / 1000) * 360) * Math.PI) / 180;
        const userPhaseRad = (phaseDeg * Math.PI) / 180;
        const amp = 24;

        // Draw 3 traces
        for (let mode = 0; mode < 3; mode++) {
          ctx.strokeStyle = lanes[mode].color;
          ctx.lineWidth = mode === 2 ? 2.6 : 1.9;
          ctx.beginPath();
          for (let x = 0; x <= cssW; x += 2) {
            const theta = (x / cssW) * cycles * Math.PI * 2 - animT;
            const y1 = Math.sin(theta);
            const y2 = Math.sin(theta + userPhaseRad + delayPhaseRad);
            let val = y1;
            if (mode === 1) val = y2;
            if (mode === 2) val = (y1 + y2) * 0.65;
            const py = lanes[mode].y - val * amp;
            if (x === 0) ctx.moveTo(x, py);
            else ctx.lineTo(x, py);
          }
          ctx.stroke();
        }
        ctx.restore();
        animT += 0.055;
      }
      requestAnimationFrame(drawLoop);
    }

    if (phaseSlider) phaseSlider.addEventListener("input", () => { phaseDeg = Number(phaseSlider.value); updateReadouts(); });
    if (freqSlider) freqSlider.addEventListener("input", () => { freqHz = Number(freqSlider.value); updateReadouts(); });
    if (latencySlider) latencySlider.addEventListener("input", () => { latencyMs = Number(latencySlider.value); updateReadouts(); });

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        freqHz = Number(btn.getAttribute("data-anc-freq"));
        latencyMs = Number(btn.getAttribute("data-anc-lat"));
        phaseDeg = 180;
        if (freqSlider) freqSlider.value = String(freqHz);
        if (latencySlider) latencySlider.value = String(latencyMs);
        if (phaseSlider) phaseSlider.value = "180";
        updateReadouts();
      });
    });

    updateReadouts();
    requestAnimationFrame(drawLoop);
  }

  /* ------------------------------------------------------------------------
     5. Lab 5: Diffie-Hellman Key Exchange Lab (BigInt Modular Exponentiation)
     ------------------------------------------------------------------------ */
  function modPow(base, exp, mod) {
    let b = BigInt(base) % BigInt(mod);
    let e = BigInt(exp);
    const m = BigInt(mod);
    let r = 1n;
    while (e > 0n) {
      if (e & 1n) r = (r * b) % m;
      b = (b * b) % m;
      e >>= 1n;
    }
    return Number(r);
  }

  function initDHLab() {
    const primeSelect = document.getElementById("dh-prime-select");
    const aliceSlider = document.getElementById("dh-alice-slider");
    const bobSlider = document.getElementById("dh-bob-slider");
    const randomBtn = document.getElementById("dh-random-btn");
    const aliceBox = document.getElementById("dh-alice-box");
    const eveBox = document.getElementById("dh-eve-box");
    const bobBox = document.getElementById("dh-bob-box");
    if (!primeSelect || !aliceBox) return;

    function hslMix(h1, h2) {
      const a1 = (h1 * Math.PI) / 180;
      const a2 = (h2 * Math.PI) / 180;
      const avg = (Math.atan2(Math.sin(a1) + Math.sin(a2), Math.cos(a1) + Math.cos(a2)) * 180) / Math.PI;
      return (avg + 360) % 360;
    }

    function renderDH() {
      const [p, g] = primeSelect.value.split(",").map(Number);
      const a = Number(aliceSlider.value);
      const b = Number(bobSlider.value);

      const A = modPow(g, a, p);
      const B = modPow(g, b, p);
      const sAlice = modPow(B, a, p);
      const sBob = modPow(A, b, p);

      const baseHue = 44; // Public yellow base paint
      const aliceHue = (a * 37) % 360;
      const bobHue = (b * 53 + 140) % 360;
      const mixA = hslMix(baseHue, aliceHue);
      const mixB = hslMix(baseHue, bobHue);
      const sharedHue = (hslMix(mixA, bobHue) + hslMix(mixB, aliceHue)) / 2;

      aliceBox.innerHTML = `
        <div class="dh-card-title"><span>Alice（あなた）</span><span class="mono" style="color:var(--accent-navy);">秘密 a = ${a}</span></div>
        <div style="font-size:0.78rem;color:var(--ink-muted);">① 共通絵の具 + 秘密色 a を混ぜて公開値 A を送信</div>
        <div class="paint-beaker" style="background:hsl(${mixA}, 64%, 44%);">公開送信値 A = ${A}</div>
        <div class="dh-formula">A = ${g}<sup>${a}</sup> mod ${p} = <strong>${A}</strong></div>
        <div style="font-size:0.78rem;color:var(--ink-muted);">② Bobの公開値 B(${B}) に秘密 a を重ねる</div>
        <div class="paint-beaker" style="background:hsl(${sharedHue}, 52%, 34%);">共通秘密鍵 S = ${sAlice}</div>
        <div class="dh-formula">S = B<sup>a</sup> mod p = ${B}<sup>${a}</sup> mod ${p} = <strong style="color:var(--accent-teal);">${sAlice}</strong></div>
      `;

      eveBox.innerHTML = `
        <div class="dh-card-title"><span>Eve（盗聴者）</span><span class="mono" style="color:var(--accent-vermilion);">全通信を傍受中</span></div>
        <div style="font-size:0.8rem;color:var(--ink-secondary);margin-bottom:10px;">
          盗聴している回線から以下の公開情報<strong>すべて</strong>を丸見えで入手します：
        </div>
        <div class="dh-formula">公開素数 p = <strong>${p}</strong>, 底 g = <strong>${g}</strong></div>
        <div class="dh-formula">Alice → Bob: A = <strong>${A}</strong><br/>Bob → Alice: B = <strong>${B}</strong></div>
        <div style="font-size:0.8rem;line-height:1.65;color:var(--accent-vermilion);background:#fff;border:1px dashed rgba(198,61,42,0.4);border-radius:6px;padding:10px;">
          <strong>✕ 秘密鍵 S を作れない！</strong><br/>
          A と B を掛けても g<sup>a+b</sup> になるだけで g<sup>ab</sup> にはなりません。秘密 a を逆算するには「${g}<sup>?</sup> ≡ ${A} (mod ${p})」という離散対数問題を解く必要があり、実際の256bit楕円曲線ではスパコンでも数億年以上かかります。
        </div>
      `;

      bobBox.innerHTML = `
        <div class="dh-card-title"><span>Bob（サーバー）</span><span class="mono" style="color:var(--accent-teal);">秘密 b = ${b}</span></div>
        <div style="font-size:0.78rem;color:var(--ink-muted);">① 共通絵の具 + 秘密色 b を混ぜて公開値 B を送信</div>
        <div class="paint-beaker" style="background:hsl(${mixB}, 64%, 42%);">公開送信値 B = ${B}</div>
        <div class="dh-formula">B = ${g}<sup>${b}</sup> mod ${p} = <strong>${B}</strong></div>
        <div style="font-size:0.78rem;color:var(--ink-muted);">② Aliceの公開値 A(${A}) に秘密 b を重ねる</div>
        <div class="paint-beaker" style="background:hsl(${sharedHue}, 52%, 34%);">共通秘密鍵 S = ${sBob}</div>
        <div class="dh-formula">S = A<sup>b</sup> mod p = ${A}<sup>${b}</sup> mod ${p} = <strong style="color:var(--accent-teal);">${sBob}</strong></div>
      `;
    }

    primeSelect.addEventListener("change", renderDH);
    aliceSlider.addEventListener("input", renderDH);
    bobSlider.addEventListener("input", renderDH);
    if (randomBtn) {
      randomBtn.addEventListener("click", () => {
        aliceSlider.value = String(Math.floor(Math.random() * 19) + 2);
        bobSlider.value = String(Math.floor(Math.random() * 19) + 2);
        renderDH();
      });
    }

    renderDH();
  }

  /* ------------------------------------------------------------------------
     6. Lab 6: GPS Relativistic Clock Drift Simulator
     ------------------------------------------------------------------------ */
  function initGPSLab() {
    const canvas = document.getElementById("gps-canvas");
    const altSlider = document.getElementById("gps-alt-slider");
    const daysSlider = document.getElementById("gps-days-slider");
    const corrToggle = document.getElementById("gps-corr-toggle");
    const altValEl = document.getElementById("gps-alt-val");
    const daysValEl = document.getElementById("gps-days-val");
    const srEl = document.getElementById("gps-sr-val");
    const grEl = document.getElementById("gps-gr-val");
    const netEl = document.getElementById("gps-net-val");
    const errEl = document.getElementById("gps-err-val");
    const noteEl = document.getElementById("gps-note");
    const presetBtns = document.querySelectorAll("[data-gps-alt]");
    if (!canvas || !altSlider) return;

    const GM = 3.986004418e14; // m^3/s^2
    const RE = 6.371e6; // m
    const C = 2.99792458e8; // m/s
    const V_EARTH = 465.1; // m/s at equator
    const DAY_S = 86400;

    function computeRelativity(altKm) {
      const r = RE + altKm * 1000;
      const v = Math.sqrt(GM / r);
      // Fractional offsets relative to Earth surface
      const srFrac = -(v * v - V_EARTH * V_EARTH) / (2 * C * C);
      const grFrac = (GM / (C * C)) * (1 / RE - 1 / r);
      const netFrac = srFrac + grFrac;
      const srUsDay = srFrac * DAY_S * 1e6;
      const grUsDay = grFrac * DAY_S * 1e6;
      const netUsDay = netFrac * DAY_S * 1e6;
      const distKmPerDay = (Math.abs(netUsDay) * 1e-6 * C) / 1000;
      return { vKmS: v / 1000, srUsDay, grUsDay, netUsDay, distKmPerDay };
    }

    function renderGPS() {
      const altKm = Number(altSlider.value);
      const days = Number(daysSlider.value);
      const corrOn = corrToggle ? corrToggle.checked : false;
      const phys = computeRelativity(altKm);
      const totalDriftKm = corrOn ? 0.003 : phys.distKmPerDay * days;

      if (altValEl) altValEl.textContent = `${altKm.toLocaleString("ja-JP")} km（速度 ${phys.vKmS.toFixed(2)} km/s）`;
      if (daysValEl) daysValEl.textContent = `${days} 日経過`;
      if (srEl) srEl.textContent = `${phys.srUsDay >= 0 ? "+" : ""}${phys.srUsDay.toFixed(2)} μs/日`;
      if (grEl) grEl.textContent = `+${phys.grUsDay.toFixed(2)} μs/日`;
      if (netEl) netEl.textContent = `${phys.netUsDay >= 0 ? "+" : ""}${phys.netUsDay.toFixed(2)} μs/日`;
      if (errEl) {
        errEl.textContent = corrOn
          ? "約 3 m（正常測位）"
          : `${totalDriftKm.toFixed(1)} km ズレ！`;
        errEl.style.color = corrOn ? "#34D399" : totalDriftKm > 1 ? "#F87171" : "#F2B84B";
      }

      if (noteEl) {
        if (corrOn) {
          noteEl.textContent =
            "相対論補正ON：衛星の原子時計を打ち上げ前にわずかに遅く設定（10.22999999543 MHz）しているため、軌道上で地上とピタリ一致し数メートル精度を保ちます。";
        } else if (Math.abs(phys.netUsDay) < 1.2) {
          noteEl.textContent =
            "奇跡の相殺ポイント付近（約3,185km）！特殊相対論の遅れと一般相対論の進みがほぼ打ち消し合い、地上と同じ速さで時間が進みます。";
        } else if (phys.netUsDay < 0) {
          noteEl.textContent = `低軌道（ISS等）では高速移動による特殊相対論の「遅れ」が勝ち、地上の時計より1日 ${Math.abs(phys.netUsDay).toFixed(1)}μs ゆっくり進みます。`;
        } else {
          noteEl.textContent = `相対論補正OFF：${days}日で時計が ${(phys.netUsDay * days).toFixed(1)}μs 進み、光速を掛けると現在地が東京駅から約 ${totalDriftKm.toFixed(1)}km もズレてしまいます！`;
        }
      }

      // Draw radar map error visualization
      const ctx = canvas.getContext("2d");
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const cssW = canvas.clientWidth || 500;
      const cssH = 290;
      if (canvas.width !== Math.round(cssW * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cssW, cssH);

      const cx = cssW * 0.5;
      const cy = cssH * 0.52;
      const maxR = Math.min(cssW, cssH) * 0.42;
      const scaleKm = Math.max(30, totalDriftKm * 1.25);

      const rings = [
        { km: 6.5, label: "渋谷 (6.5km)" },
        { km: 14.5, label: "羽田空港 (14.5km)" },
        { km: 27, label: "横浜 (27km)" },
        { km: 98, label: "富士山 (98km)" }
      ];

      // Crosshairs
      ctx.strokeStyle = "rgba(154,167,188,0.16)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - maxR - 12, cy);
      ctx.lineTo(cx + maxR + 12, cy);
      ctx.moveTo(cx, cy - maxR - 12);
      ctx.lineTo(cx, cy + maxR + 12);
      ctx.stroke();

      // Reference landmarks
      rings.forEach((rg) => {
        const px = (rg.km / scaleKm) * maxR;
        if (px < 14 || px > maxR + 6) return;
        ctx.strokeStyle = "rgba(154,167,188,0.28)";
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.arc(cx, cy, px, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#9AA7BC";
        ctx.font = "10.5px 'Noto Sans JP', sans-serif";
        ctx.fillText(rg.label, cx + 6, cy - px + 11);
      });

      // Drift error circle
      const errPx = Math.min(maxR, (totalDriftKm / scaleKm) * maxR);
      if (!corrOn && errPx > 2) {
        ctx.fillStyle = "rgba(248, 113, 113, 0.16)";
        ctx.strokeStyle = "#F87171";
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(cx, cy, errPx, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Drifted GPS pin (upper-left quadrant to avoid overlapping right-side ring labels)
        const px = cx + errPx * Math.cos(-2.35);
        const py = cy + errPx * Math.sin(-2.35);
        ctx.strokeStyle = "#F87171";
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = "#F87171";
        ctx.beginPath();
        ctx.arc(px, py, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = "bold 11px 'IBM Plex Mono', monospace";
        const errLabel = `GPS誤測位 (${totalDriftKm.toFixed(1)}km)`;
        ctx.fillText(errLabel, Math.max(10, px - 125), Math.max(18, py - 10));
      }

      // True position (Tokyo Station)
      ctx.fillStyle = "#34D399";
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#F4F1EA";
      ctx.font = "bold 11px 'Noto Sans JP', sans-serif";
      ctx.fillText("真の現在地 (東京駅)", cx + 8, cy + 14);
      ctx.restore();
    }

    altSlider.addEventListener("input", renderGPS);
    if (daysSlider) daysSlider.addEventListener("input", renderGPS);
    if (corrToggle) corrToggle.addEventListener("change", renderGPS);

    presetBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        altSlider.value = btn.getAttribute("data-gps-alt");
        renderGPS();
      });
    });

    renderGPS();
  }

  function initAllLabs() {
    initHeroSpecimen();
    initBarcodeLab();
    initQRLab();
    initLuhnLab();
    initANCLab();
    initDHLab();
    initGPSLab();
  }

  function onLabSwitch(labId) {
    if (labId !== "lab-anc" && typeof ancAudioStopper === "function") {
      ancAudioStopper();
    }
  }

  return {
    initAllLabs,
    onLabSwitch
  };
})();

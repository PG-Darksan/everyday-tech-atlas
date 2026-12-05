/* ==========================================================================
   身近な技術の仕組み図鑑 (Everyday Tech Atlas) — Main Application Controller
   - 18-Tech Filterable Encyclopedia + Deep-Dive Modal with Technical SVG Diagrams
   - 6-Lab Workbench Tab Controller & Direct Deep-Linking
   - Standards & Mechanisms Comparison Matrix
   - 20-Question Trivia Quiz Engine & 36-Term Searchable Glossary
   - Site-Wide Quick Search Modal (⌘K / /)
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.ETA_DATA;
  if (!DATA) return;

  const LAB_LIST = [
    { id: "lab-barcode", num: "LAB 01", name: "JAN-13 バーコード解剖", keywords: "バーコード JAN EAN パリティ レーザー チェックディジット" },
    { id: "lab-qr", num: "LAB 02", name: "QR 1:1:3:1:1 & 損傷耐性", keywords: "QRコード リードソロモン マスク ファインダ 誤り訂正" },
    { id: "lab-luhn", num: "LAB 03", name: "クレカ Luhn 検証機", keywords: "クレジットカード Luhn ルーン チェックディジット 09 90" },
    { id: "lab-anc", num: "LAB 04", name: "ノイズキャンセリング波形", keywords: "ANC ノイズキャンセリング 逆位相 波の干渉 音" },
    { id: "lab-dh", num: "LAB 05", name: "ディフィー・ヘルマン暗号", keywords: "公開鍵 鍵交換 TLS HTTPS 離散対数 盗聴" },
    { id: "lab-gps", num: "LAB 06", name: "GPS 相対性理論ズレ", keywords: "GPS 相対性理論 アインシュタイン 原子時計 11km" }
  ];

  /* ------------------------------------------------------------------------
     Custom Crisp Technical Blueprint SVGs for Every Technology Detail Modal
     ------------------------------------------------------------------------ */
  function buildDetailDiagramSvg(type) {
    const baseOpen = `<svg viewBox="0 0 680 190" width="680" height="190" role="img" aria-label="技術構造の模式図" style="width:100%;height:auto;">`;
    const baseClose = `</svg>`;

    const map = {
      barcode: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">JAN-13 (ISO/IEC 15420) — TOTAL 95 MODULES</text>
        <!-- Zones -->
        <rect x="44" y="42" width="18" height="92" fill="#9E6B1E" opacity="0.22" rx="3"/>
        <rect x="66" y="42" width="246" height="92" fill="#1B4965" opacity="0.1" rx="4"/>
        <rect x="316" y="42" width="28" height="92" fill="#9E6B1E" opacity="0.22" rx="3"/>
        <rect x="348" y="42" width="246" height="92" fill="#1A6B60" opacity="0.1" rx="4"/>
        <rect x="598" y="42" width="18" height="92" fill="#9E6B1E" opacity="0.22" rx="3"/>
        <!-- Stylized bars -->
        <g fill="#161C26">
          <rect x="48" y="52" width="3" height="76"/><rect x="55" y="52" width="3" height="76"/>
          <rect x="78" y="52" width="8" height="62"/><rect x="94" y="52" width="4" height="62"/>
          <rect x="116" y="52" width="4" height="62" fill="#C63D2A"/><rect x="128" y="52" width="10" height="62" fill="#C63D2A"/>
          <rect x="156" y="52" width="6" height="62"/><rect x="170" y="52" width="6" height="62"/>
          <rect x="196" y="52" width="10" height="62"/><rect x="214" y="52" width="4" height="62"/>
          <rect x="236" y="52" width="6" height="62" fill="#C63D2A"/><rect x="252" y="52" width="8" height="62" fill="#C63D2A"/>
          <rect x="278" y="52" width="4" height="62" fill="#C63D2A"/><rect x="292" y="52" width="10" height="62" fill="#C63D2A"/>
          <rect x="323" y="52" width="3" height="76"/><rect x="333" y="52" width="3" height="76"/>
          <rect x="360" y="52" width="10" height="62"/><rect x="378" y="52" width="4" height="62"/>
          <rect x="402" y="52" width="6" height="62"/><rect x="416" y="52" width="8" height="62"/>
          <rect x="444" y="52" width="8" height="62"/><rect x="460" y="52" width="4" height="62"/>
          <rect x="486" y="52" width="4" height="62"/><rect x="498" y="52" width="10" height="62"/>
          <rect x="526" y="52" width="6" height="62"/><rect x="542" y="52" width="6" height="62"/>
          <rect x="564" y="52" width="10" height="62" fill="#1A6B60"/><rect x="580" y="52" width="4" height="62" fill="#1A6B60"/>
          <rect x="602" y="52" width="3" height="76"/><rect x="609" y="52" width="3" height="76"/>
        </g>
        <text x="24" y="130" font-family="IBM Plex Mono, monospace" font-size="16" font-weight="700" fill="#C63D2A">4</text>
        <text x="184" y="156" text-anchor="middle" font-size="10.2" font-weight="600" fill="#1B4965">左6桁 (42mod): L/Gパリティで先頭「4」を暗号化</text>
        <text x="486" y="156" text-anchor="middle" font-size="10.2" font-weight="600" fill="#1A6B60">右6桁 (42mod): Rコード + チェックディジット</text>
        <text x="330" y="177" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10.5" fill="#9E6B1E">ガードバー: 101 (左) / 01010 (中央) / 101 (右)</text>
      `,
      qr: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">QR FINDER RATIO 1:1:3:1:1 &amp; REED-SOLOMON RECOVERY</text>
        <!-- 7x7 Finder -->
        <g transform="translate(46, 38)">
          <rect width="126" height="126" fill="#C63D2A"/>
          <rect x="18" y="18" width="90" height="90" fill="#FFFFFF"/>
          <rect x="36" y="36" width="54" height="54" fill="#C63D2A"/>
          <line x1="-14" y1="24" x2="140" y2="102" stroke="#1B4965" stroke-width="2.5" stroke-dasharray="5 3"/>
          <circle cx="63" cy="63" r="4" fill="#1B4965"/>
        </g>
        <g transform="translate(220, 44)">
          <text x="0" y="18" font-size="13" font-weight="700" fill="#161C26">360° どの角度で切っても必ず 1 : 1 : 3 : 1 : 1</text>
          <rect x="0" y="34" width="32" height="22" fill="#C63D2A"/><text x="16" y="49" text-anchor="middle" fill="#fff" font-family="IBM Plex Mono, monospace" font-size="11">1</text>
          <rect x="32" y="34" width="32" height="22" fill="#fff" stroke="#CDC3B0"/><text x="48" y="49" text-anchor="middle" fill="#161C26" font-family="IBM Plex Mono, monospace" font-size="11">1</text>
          <rect x="64" y="34" width="96" height="22" fill="#C63D2A"/><text x="112" y="49" text-anchor="middle" fill="#fff" font-family="IBM Plex Mono, monospace" font-size="11">3</text>
          <rect x="160" y="34" width="32" height="22" fill="#fff" stroke="#CDC3B0"/><text x="176" y="49" text-anchor="middle" fill="#161C26" font-family="IBM Plex Mono, monospace" font-size="11">1</text>
          <rect x="192" y="34" width="32" height="22" fill="#C63D2A"/><text x="208" y="49" text-anchor="middle" fill="#fff" font-family="IBM Plex Mono, monospace" font-size="11">1</text>
          <text x="0" y="84" font-size="12" fill="#434D5E">さらにデータ部にはガロア体 GF(2⁸) のリード・ソロモン誤り訂正符号を付加：</text>
          <text x="0" y="106" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="600" fill="#1A6B60">L: 7%   |   M: 15%   |   Q: 25%   |   H: 最大 30% 欠損から完全復元</text>
        </g>
      `,
      luhn: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">ISO/IEC 7812 CARD STRUCTURE + LUHN MOD-10 FLOW</text>
        <rect x="26" y="46" width="84" height="44" rx="6" fill="#1B4965"/><text x="68" y="64" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">BIN / IIN</text><text x="68" y="80" text-anchor="middle" fill="#CFE3EE" font-family="IBM Plex Mono, monospace" font-size="10">頭6–8桁</text>
        <rect x="122" y="46" width="390" height="44" rx="6" fill="#E3EDF3" stroke="#1B4965"/><text x="317" y="72" text-anchor="middle" fill="#161C26" font-size="12" font-weight="600">口座識別番号（右から偶数番目を ×2、10以上なら -9）</text>
        <rect x="524" y="46" width="130" height="44" rx="6" fill="#C63D2A"/><text x="589" y="64" text-anchor="middle" fill="#fff" font-size="11" font-weight="700">チェックディジット</text><text x="589" y="80" text-anchor="middle" fill="#FADBD6" font-family="IBM Plex Mono, monospace" font-size="10">末尾1桁 (合計%10=0)</text>
        <text x="340" y="130" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="13" font-weight="600" fill="#1A6B60">例: 7 × 2 = 14 → 1 + 4 = 5 (≡ 14 - 9)   → 全桁合計 mod 10 === 0 なら有効！</text>
        <text x="340" y="158" text-anchor="middle" font-size="12" fill="#434D5E">サーバー通信なしで 1桁誤りを100%・隣接入れ替えの97.8%を即座に検出（唯一の盲点: 09 ↔ 90）</text>
      `,
      eurion: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">EURION CONSTELLATION — 5-RING GEOMETRIC SIGNATURE</text>
        <rect x="38" y="42" width="230" height="120" rx="8" fill="#F4ECE0" stroke="#9E6B1E" stroke-width="1.5"/>
        <!-- 5 rings in characteristic Orion-like constellation -->
        <g stroke="#C68A1E" stroke-width="2.6" fill="none">
          <circle cx="98" cy="76" r="8"/>
          <circle cx="152" cy="64" r="8"/>
          <circle cx="144" cy="102" r="8"/>
          <circle cx="136" cy="138" r="8"/>
          <circle cx="204" cy="106" r="8"/>
        </g>
        <g stroke="#1B4965" stroke-width="1" stroke-dasharray="3 3" opacity="0.6">
          <line x1="98" y1="76" x2="152" y2="64"/>
          <line x1="152" y1="64" x2="144" y2="102"/>
          <line x1="144" y1="102" x2="136" y2="138"/>
          <line x1="144" y1="102" x2="204" y2="106"/>
        </g>
        <text x="296" y="72" font-size="13" font-weight="700" fill="#161C26">5つの小さな円（直径約1mm）の距離比を検出</text>
        <text x="296" y="98" font-size="12" fill="#434D5E">• 回転・拡大縮小しても5点の相対幾何比は不変</text>
        <text x="296" y="122" font-size="12" fill="#434D5E">• コピー機や画像ソフトが紙幣柄全体を知らなくても即検知</text>
        <text x="296" y="146" font-size="12" fill="#1A6B60" font-weight="600">• 3Dホログラム・マイクロ文字・すかしと多重防御</text>
      `,
      felica: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">FELICA (13.56 MHz) — PASSIVE POWER + 100ms PIPELINE</text>
        <rect x="28" y="48" width="150" height="106" rx="10" fill="#141A24"/>
        <text x="103" y="84" text-anchor="middle" fill="#4CC9F0" font-size="12" font-weight="700">自動改札リーダー</text>
        <text x="103" y="106" text-anchor="middle" fill="#9AA7BC" font-family="IBM Plex Mono, monospace" font-size="10.5">13.56 MHz 磁界放射</text>
        <text x="103" y="126" text-anchor="middle" fill="#34D399" font-family="IBM Plex Mono, monospace" font-size="10.5">212 / 424 kbps</text>
        <!-- Waves -->
        <path d="M192 78 Q210 101 192 124 M208 68 Q232 101 208 134 M226 60 Q254 101 226 142" fill="none" stroke="#1B4965" stroke-width="2.2"/>
        <text x="242" y="54" font-size="10.5" font-weight="600" fill="#1B4965">電磁誘導給電</text>
        <text x="242" y="156" font-size="10.5" font-weight="600" fill="#C63D2A">← 負荷変調で返信</text>
        <!-- Card -->
        <rect x="330" y="48" width="170" height="106" rx="10" fill="#E1F1EE" stroke="#1A6B60" stroke-width="2"/>
        <rect x="340" y="58" width="150" height="86" rx="6" fill="none" stroke="#9E6B1E" stroke-width="2" stroke-dasharray="5 3"/>
        <rect x="444" y="86" width="26" height="24" rx="4" fill="#161C26"/>
        <text x="415" y="132" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1A6B60">外周コイルアンテナ＋IC</text>
        <!-- Timeline -->
        <text x="520" y="68" font-size="12" font-weight="700" fill="#161C26">≤ 100 ms の処理</text>
        <text x="520" y="90" font-size="11" fill="#434D5E">1. 発電＆起動 (数ms)</text>
        <text x="520" y="110" font-size="11" fill="#434D5E">2. 暗号相互認証</text>
        <text x="520" y="130" font-size="11" fill="#434D5E">3. 運賃計算＆残高更新</text>
        <text x="520" y="150" font-size="11" fill="#1A6B60" font-weight="600">4. 二重面保護でコミット</text>
      `,
      gps: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">GPS RELATIVITY BUDGET (+38.6 μs/day → ~11.5 km/day DRIFT)</text>
        <rect x="26" y="48" width="190" height="58" rx="8" fill="#E3EDF3" stroke="#1B4965"/>
        <text x="121" y="70" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1B4965">特殊相対性理論 (速度 3.87km/s)</text>
        <text x="121" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#1B4965">−7.2 μs / 日</text>
        <text x="232" y="83" text-anchor="middle" font-size="20" font-weight="700" fill="#697487">+</text>
        <rect x="248" y="48" width="196" height="58" rx="8" fill="#F9E6E3" stroke="#C63D2A"/>
        <text x="346" y="70" text-anchor="middle" font-size="11.5" font-weight="700" fill="#C63D2A">一般相対性理論 (高度 20,200km)</text>
        <text x="346" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#C63D2A">+45.9 μs / 日</text>
        <text x="460" y="83" text-anchor="middle" font-size="20" font-weight="700" fill="#697487">=</text>
        <rect x="476" y="48" width="178" height="58" rx="8" fill="#141A24"/>
        <text x="565" y="70" text-anchor="middle" font-size="11" fill="#9AA7BC">合計ズレ (× 光速 c)</text>
        <text x="565" y="92" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="14" font-weight="700" fill="#F2B84B">+38.6 μs → 11.5 km</text>
        <text x="340" y="142" text-anchor="middle" font-size="12" fill="#434D5E">4機以上の衛星を受信し、位置 (x, y, z) とスマホ時計の誤差 (Δt) を同時に連立解決</text>
        <text x="340" y="166" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11.5" fill="#1A6B60">打ち上げ前クロック調整: 10.23 MHz → 10.22999999543 MHz</text>
      `,
      wireless: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">2.4 GHz ISM BAND COEXISTENCE (Wi-Fi vs BLUETOOTH AFH)</text>
        <!-- Wi-Fi wide channels -->
        <rect x="34" y="46" width="180" height="90" rx="8" fill="#E3EDF3" stroke="#1B4965" stroke-dasharray="4 3"/>
        <text x="124" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1B4965">Wi-Fi Ch.1 (20MHz幅)</text>
        <rect x="250" y="46" width="180" height="90" rx="8" fill="#E3EDF3" stroke="#1B4965" stroke-dasharray="4 3"/>
        <text x="340" y="66" text-anchor="middle" font-size="11.5" font-weight="700" fill="#1B4965">Wi-Fi Ch.6 (混雑中)</text>
        <!-- Bluetooth hopping path avoiding Ch.6 -->
        <polyline points="60,118 224,88 456,112 510,74 568,118 624,84" fill="none" stroke="#C63D2A" stroke-width="2.6"/>
        <g fill="#C63D2A">
          <circle cx="60" cy="118" r="5"/><circle cx="224" cy="88" r="5"/><circle cx="456" cy="112" r="5"/>
          <circle cx="510" cy="74" r="5"/><circle cx="568" cy="118" r="5"/><circle cx="624" cy="84" r="5"/>
        </g>
        <text x="340" y="164" text-anchor="middle" font-size="12" fill="#434D5E">Bluetooth AFH は混雑チャンネルを避けつつ <tspan font-weight="700" fill="#C63D2A">毎秒1,600回</tspan> 高速ホッピング。Wi-Fiは CSMA/CA で衝突回避。</text>
      `,
      touch: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">MUTUAL-CAPACITANCE ITO GRID &amp; FRINGE FIELD</text>
        <rect x="40" y="114" width="600" height="20" fill="#E3EDF3" stroke="#1B4965"/>
        <text x="340" y="128" text-anchor="middle" font-size="11" fill="#1B4965" font-weight="600">カバーガラス（絶縁体）</text>
        <rect x="110" y="138" width="130" height="16" rx="3" fill="#1B4965"/><text x="175" y="150" text-anchor="middle" fill="#fff" font-size="10">送信電極 Tx</text>
        <rect x="440" y="138" width="130" height="16" rx="3" fill="#1A6B60"/><text x="505" y="150" text-anchor="middle" fill="#fff" font-size="10">受信電極 Rx</text>
        <!-- Electric field arcs -->
        <path d="M210 138 C240 82, 440 82, 470 138" fill="none" stroke="#9E6B1E" stroke-width="2" stroke-dasharray="4 3"/>
        <!-- Finger -->
        <path d="M312 34 C312 34, 312 96, 340 106 C368 96, 368 34, 368 34" fill="#F2D3C2" stroke="#C63D2A" stroke-width="2"/>
        <text x="340" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#842316">人間の指</text>
        <text x="340" y="176" text-anchor="middle" font-size="12" fill="#434D5E">導体である指がフリンジ電界の一部を吸い取り、交差点の静電容量が数 pF 低下 → 120–240Hzで座標特定</text>
      `,
      anc: `
        <rect width="680" height="190" fill="#141A24"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#9AA7BC">DESTRUCTIVE INTERFERENCE: NOISE + ANTI-NOISE (180° SHIFT) = 0</text>
        <path d="M30 85 Q80 35 130 85 T230 85 T330 85 T430 85 T530 85 T630 85" fill="none" stroke="#F2B84B" stroke-width="2.5"/>
        <path d="M30 85 Q80 135 130 85 T230 85 T330 85 T430 85 T530 85 T630 85" fill="none" stroke="#4CC9F0" stroke-width="2.5" stroke-dasharray="6 4"/>
        <line x1="30" y1="145" x2="630" y2="145" stroke="#34D399" stroke-width="3"/>
        <text x="30" y="172" font-size="11.5" fill="#F2B84B">● 騒音 (+sin)</text>
        <text x="160" y="172" font-size="11.5" fill="#4CC9F0">--- 逆位相波 (-sin)</text>
        <text x="330" y="172" font-size="11.5" fill="#34D399" font-weight="700">━ 合成結果 = 無音（振幅 0）</text>
      `,
      jpeg: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">JPEG PIPELINE (ISO/IEC 10918): EXPLOITING HUMAN VISUAL SYSTEM</text>
        <g font-size="11.5" font-weight="600" text-anchor="middle">
          <rect x="24" y="54" width="132" height="74" rx="8" fill="#E3EDF3" stroke="#1B4965"/><text x="90" y="84" fill="#1B4965">1. YCbCr 4:2:0</text><text x="90" y="106" font-size="10" fill="#434D5E">色だけ画素1/4へ</text>
          <text x="172" y="96" font-size="16" fill="#697487">→</text>
          <rect x="188" y="54" width="136" height="74" rx="8" fill="#E1F1EE" stroke="#1A6B60"/><text x="256" y="84" fill="#1A6B60">2. 8×8 DCT</text><text x="256" y="106" font-size="10" fill="#434D5E">64個の周波数波に分解</text>
          <text x="340" y="96" font-size="16" fill="#697487">→</text>
          <rect x="356" y="54" width="136" height="74" rx="8" fill="#F9E6E3" stroke="#C63D2A"/><text x="424" y="84" fill="#C63D2A">3. 量子化</text><text x="424" y="106" font-size="10" fill="#434D5E">高周波を大胆に0化</text>
          <text x="508" y="96" font-size="16" fill="#697487">→</text>
          <rect x="524" y="54" width="132" height="74" rx="8" fill="#F6ECD9" stroke="#9E6B1E"/><text x="590" y="84" fill="#9E6B1E">4. ジグザグ+圧縮</text><text x="590" y="106" font-size="10" fill="#434D5E">約 1/10 サイズに！</text>
        </g>
        <text x="340" y="162" text-anchor="middle" font-size="12" fill="#434D5E">明るさの輪郭は残し、目が気づきにくい「細かい色の変化」と「高周波の揺らぎ」を削る視覚工学</text>
      `,
      mp3: `
        <rect width="680" height="190" fill="#141A24"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#9AA7BC">PSYCHOACOUSTIC FREQUENCY MASKING (MP3 / AAC)</text>
        <line x1="40" y1="146" x2="640" y2="146" stroke="#434D5E" stroke-width="1.5"/>
        <!-- Loud masker peak -->
        <rect x="230" y="46" width="20" height="100" fill="#F2B84B"/>
        <text x="240" y="40" text-anchor="middle" font-size="10.5" fill="#F2B84B">大きな音(マスカ)</text>
        <!-- Masking threshold curve -->
        <path d="M120 146 Q200 120 230 56 L250 56 Q330 88 450 146" fill="rgba(76, 201, 240, 0.18)" stroke="#4CC9F0" stroke-width="2"/>
        <!-- Masked quiet tone -->
        <rect x="310" y="108" width="14" height="38" fill="#F87171" opacity="0.8"/>
        <text x="355" y="114" font-size="10.5" fill="#F87171">← 隠れて聞こえない音（カット！）</text>
        <!-- Audible tone -->
        <rect x="510" y="76" width="16" height="70" fill="#34D399"/>
        <text x="518" y="68" text-anchor="middle" font-size="10.5" fill="#34D399">聞こえる音（残す）</text>
        <text x="340" y="174" text-anchor="middle" font-size="11.5" fill="#9AA7BC">マスキング曲線の下に隠れた周波数成分をMDCT変換後に間引き、CD比 1/6〜1/10 に圧縮</text>
      `,
      rgb: `
        <rect width="680" height="190" fill="#141A24"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#9AA7BC">TRICHROMATIC ILLUSION (R + G = YELLOW) &amp; OLED PENTILE RGGB</text>
        <circle cx="136" cy="100" r="46" fill="#EF4444" opacity="0.82"/>
        <circle cx="192" cy="100" r="46" fill="#22C55E" opacity="0.82"/>
        <circle cx="164" cy="100" r="22" fill="#FACC15"/>
        <text x="164" y="104" text-anchor="middle" font-size="11" font-weight="700" fill="#141A24">黄</text>
        <text x="164" y="168" text-anchor="middle" font-size="11" fill="#E2E8F0">赤+緑の光でL・M錐体を同時刺激</text>
        <!-- PenTile RGGB grid -->
        <g transform="translate(360, 48)">
          <text x="0" y="10" font-size="12" font-weight="700" fill="#F4F1EA">有機EL ペンタイル配列 (緑が2倍)</text>
          <rect x="10" y="28" width="24" height="24" rx="4" fill="#EF4444"/>
          <ellipse cx="56" cy="40" rx="9" ry="14" fill="#22C55E"/>
          <rect x="82" y="24" width="32" height="32" rx="6" fill="#3B82F6"/>
          <ellipse cx="136" cy="40" rx="9" ry="14" fill="#22C55E"/>
          <text x="10" y="84" font-size="11" fill="#9AA7BC">• 緑(555nm)は目の解像度感度が最高 → 2倍配置</text>
          <text x="10" y="104" font-size="11" fill="#9AA7BC">• 青は有機材料の劣化が速い → 面積を大きくして長寿命化</text>
        </g>
      `,
      dh: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">DIFFIE-HELLMAN KEY EXCHANGE — SHARED SECRET OVER TAPPED LINE</text>
        <rect x="28" y="48" width="176" height="114" rx="10" fill="#E3EDF3" stroke="#1B4965"/>
        <text x="116" y="74" text-anchor="middle" font-weight="700" font-size="13" fill="#1B4965">Alice (秘密 a)</text>
        <text x="116" y="100" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11.5" fill="#161C26">送信: A = gᵃ mod p</text>
        <text x="116" y="138" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#1A6B60">鍵 = Bᵃ mod p</text>

        <rect x="252" y="54" width="176" height="102" rx="10" fill="#F9E6E3" stroke="#C63D2A" stroke-dasharray="5 3"/>
        <text x="340" y="80" text-anchor="middle" font-weight="700" font-size="12.5" fill="#C63D2A">Eve (盗聴者)</text>
        <text x="340" y="104" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#434D5E">p, g, A, B は丸見え</text>
        <text x="340" y="132" text-anchor="middle" font-size="11" font-weight="700" fill="#C63D2A">でも gᵃᵇ は作れない！</text>

        <rect x="476" y="48" width="176" height="114" rx="10" fill="#E1F1EE" stroke="#1A6B60"/>
        <text x="564" y="74" text-anchor="middle" font-weight="700" font-size="13" fill="#1A6B60">Bob (秘密 b)</text>
        <text x="564" y="100" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11.5" fill="#161C26">送信: B = gᵇ mod p</text>
        <text x="564" y="138" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="12" font-weight="700" fill="#1A6B60">鍵 = Aᵇ mod p</text>
      `,
      hash: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">PASSWORD + PER-USER SALT → MEMORY-HARD ARGON2ID HASH</text>
        <rect x="26" y="56" width="150" height="68" rx="8" fill="#E3EDF3" stroke="#1B4965"/>
        <text x="101" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#1B4965">生パスワード</text>
        <text x="101" y="106" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="11" fill="#434D5E">+ 固有ソルト(乱数)</text>
        <text x="196" y="96" font-size="18" fill="#697487">→</text>
        <rect x="216" y="56" width="210" height="68" rx="8" fill="#141A24"/>
        <text x="321" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#F2B84B">Argon2id (わざと遅い処理)</text>
        <text x="321" y="106" text-anchor="middle" font-size="10.5" fill="#9AA7BC">一方向変換・逆算不可・雪崩効果</text>
        <text x="446" y="96" font-size="18" fill="#697487">→</text>
        <rect x="466" y="56" width="188" height="68" rx="8" fill="#E1F1EE" stroke="#1A6B60"/>
        <text x="560" y="84" text-anchor="middle" font-size="12" font-weight="700" fill="#1A6B60">DB保存値 (ハッシュのみ)</text>
        <text x="560" y="106" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#434D5E">$argon2id$v=19$9f2a...</text>
        <text x="340" y="158" text-anchor="middle" font-size="12" fill="#434D5E">DBが流出しても元のパスワードは入っていない＋ソルトと低速処理で総当たりを無力化</text>
      `,
      totp: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">RFC 6238 TOTP — ZERO NETWORK COMMUNICATION NEEDED</text>
        <rect x="28" y="52" width="166" height="72" rx="8" fill="#F6ECD9" stroke="#9E6B1E"/>
        <text x="111" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#9E6B1E">秘密鍵 K + ⌊時刻÷30⌋</text>
        <text x="111" y="102" text-anchor="middle" font-size="10.5" fill="#434D5E">初回QRの鍵 &amp; 時計だけ</text>
        <text x="212" y="94" font-size="18" fill="#697487">→</text>
        <rect x="232" y="52" width="194" height="72" rx="8" fill="#E3EDF3" stroke="#1B4965"/>
        <text x="329" y="80" text-anchor="middle" font-size="12" font-weight="700" fill="#1B4965">HMAC-SHA1 (20バイト)</text>
        <text x="329" y="102" text-anchor="middle" font-size="10.5" fill="#434D5E">動的切り捨て (4バイト抽出)</text>
        <text x="444" y="94" font-size="18" fill="#697487">→</text>
        <rect x="464" y="52" width="186" height="72" rx="8" fill="#141A24"/>
        <text x="557" y="80" text-anchor="middle" font-size="11" fill="#9AA7BC">mod 1,000,000</text>
        <text x="557" y="108" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="22" font-weight="700" fill="#34D399">482 917</text>
        <text x="340" y="158" text-anchor="middle" font-size="12" fill="#434D5E">スマホもサーバーも通信せず独立に同じ式を計算。30秒ごとに世界中で同時切り替わり！</text>
      `,
      coin: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">COIN VALIDATOR — 0.5 SEC MULTI-PHYSICS INSPECTION</text>
        <line x1="40" y1="62" x2="620" y2="128" stroke="#697487" stroke-width="4"/>
        <circle cx="140" cy="60" r="20" fill="#E8B931" stroke="#9E6B1E" stroke-width="3"/>
        <text x="140" y="64" text-anchor="middle" font-size="10" font-weight="700" fill="#161C26">500</text>
        <rect x="240" y="48" width="94" height="58" rx="6" fill="#E3EDF3" stroke="#1B4965"/>
        <text x="287" y="72" text-anchor="middle" font-size="11" font-weight="700" fill="#1B4965">① 光センサー</text>
        <text x="287" y="90" text-anchor="middle" font-size="10" fill="#434D5E">直径±0.1mm</text>
        <rect x="380" y="62" width="132" height="62" rx="6" fill="#F9E6E3" stroke="#C63D2A"/>
        <text x="446" y="88" text-anchor="middle" font-size="11" font-weight="700" fill="#C63D2A">② 多周波 渦電流コイル</text>
        <text x="446" y="106" text-anchor="middle" font-size="10" fill="#434D5E">合金の導電率・3層構造</text>
        <text x="340" y="166" text-anchor="middle" font-size="12" fill="#434D5E">落下する一瞬に「形・厚み・電気伝導率・透磁率」の指紋が完全一致しなければ返却口へ！</text>
      `,
      cd: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">CD CIRC INTERLEAVING — TURNING A LONG SCRATCH INTO TINY DOTS</text>
        <text x="26" y="54" font-size="11.5" font-weight="700" fill="#C63D2A">ディスク上の連続した2.5mmの大傷（バースト誤り）:</text>
        <g font-family="IBM Plex Mono, monospace" font-size="11" text-anchor="middle">
          <rect x="26" y="64" width="628" height="28" rx="4" fill="#E3EDF3" stroke="#1B4965"/>
          <rect x="240" y="64" width="160" height="28" fill="#C63D2A"/>
          <text x="320" y="82" fill="#fff" font-weight="700">✕ ✕ ✕ ✕ ✕ 連続欠損</text>
        </g>
        <text x="26" y="118" font-size="11.5" font-weight="700" fill="#1A6B60">再生時にデインターリーブ（並べ戻し）後 → 傷が飛び飛びに分散！</text>
        <g>
          <rect x="26" y="128" width="628" height="28" rx="4" fill="#E1F1EE" stroke="#1A6B60"/>
          <rect x="68" y="128" width="16" height="28" fill="#C63D2A"/>
          <rect x="192" y="128" width="16" height="28" fill="#C63D2A"/>
          <rect x="316" y="128" width="16" height="28" fill="#C63D2A"/>
          <rect x="440" y="128" width="16" height="28" fill="#C63D2A"/>
          <rect x="564" y="128" width="16" height="28" fill="#C63D2A"/>
        </g>
        <text x="340" y="176" text-anchor="middle" font-size="11.5" fill="#434D5E">分散した1バイトずつの小エラーを C1 / C2 の2重リード・ソロモン符号が100%無劣化復元</text>
      `,
      elevator: `
        <rect width="680" height="190" fill="#FDFBF7"/>
        <text x="20" y="24" font-family="IBM Plex Mono, monospace" font-size="11" fill="#697487">COUNTERWEIGHT BALANCE &amp; POWERLESS OTIS WEDGE SAFETY</text>
        <!-- Pulley -->
        <circle cx="170" cy="54" r="20" fill="#1B4965"/>
        <line x1="150" y1="54" x2="150" y2="108" stroke="#161C26" stroke-width="2.5"/>
        <line x1="190" y1="54" x2="190" y2="112" stroke="#161C26" stroke-width="2.5"/>
        <!-- Cabin -->
        <rect x="112" y="108" width="74" height="58" rx="5" fill="#E3EDF3" stroke="#1B4965" stroke-width="2"/>
        <text x="149" y="140" text-anchor="middle" font-size="11" font-weight="700" fill="#1B4965">カゴ</text>
        <!-- Counterweight -->
        <rect x="194" y="112" width="38" height="54" rx="4" fill="#9E6B1E"/>
        <text x="213" y="142" text-anchor="middle" font-size="9.5" fill="#fff" font-weight="700">おもり</text>
        <!-- Explanation -->
        <text x="276" y="72" font-size="13" font-weight="700" fill="#161C26">① 釣合いおもり ＝ カゴ自重 ＋ 定員の約45%</text>
        <text x="276" y="96" font-size="12" fill="#434D5E">つるべ式でモーター仕事を激減＋下降時は回生ブレーキで発電</text>
        <text x="276" y="128" font-size="13" font-weight="700" fill="#C63D2A">② 無電源フェイルセーフ（調速機＋くさび非常止め）</text>
        <text x="276" y="152" font-size="12" fill="#434D5E">停電や万一の過速時は遠心力でくさびがレールを機械的に噛み込み停止</text>
      `
    };

    return baseOpen + (map[type] || map.barcode) + baseClose;
  }

  /* ------------------------------------------------------------------------
     1. Encyclopedia Catalog Rendering & Filtering
     ------------------------------------------------------------------------ */
  let activeCategory = "all";
  let catalogQuery = "";
  let currentModalItemIndex = -1;

  function renderCategoryFilters() {
    const row = document.getElementById("catalog-filter-row");
    if (!row) return;
    row.innerHTML = DATA.CATEGORIES.map((cat) => {
      const count =
        cat.id === "all"
          ? DATA.TECH_ITEMS.length
          : DATA.TECH_ITEMS.filter((t) => t.category === cat.id).length;
      return `
        <button type="button" class="filter-pill ${cat.id === activeCategory ? "is-active" : ""}" data-cat="${cat.id}">
          <span>${cat.label}</span>
          <span class="pill-count">${count}</span>
        </button>
      `;
    }).join("");

    row.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.getAttribute("data-cat");
        renderCategoryFilters();
        renderTechCatalog();
      });
    });
  }

  function renderTechCatalog() {
    const grid = document.getElementById("tech-grid");
    if (!grid) return;

    const q = catalogQuery.trim().toLowerCase();
    const filtered = DATA.TECH_ITEMS.filter((item) => {
      const catOk = activeCategory === "all" || item.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      const hay = `${item.title} ${item.enTitle} ${item.tagline} ${item.secretCore} ${item.standard} ${item.categoryLabel}`.toLowerCase();
      return hay.includes(q);
    });

    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state">「${catalogQuery}」に一致する技術は見つかりませんでした。キーワードを変えてお試しください。</div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (item) => `
        <article class="tech-card" tabindex="0" role="button" data-tech-id="${item.id}" aria-label="${item.title} の詳細を開く">
          <div class="tech-card-top">
            <span class="tech-num">NO. ${item.num}</span>
            <span class="cat-badge cat-${item.category}">${item.categoryLabel}</span>
          </div>
          <h3 class="tech-card-title">${item.title}</h3>
          <p class="tech-card-en">${item.enTitle}</p>
          <p class="tech-secret-box">${item.secretCore}</p>
          <div class="tech-card-meta">
            <span class="tech-std" title="${item.standard}">${item.standard}</span>
            <span class="tech-cta-row">
              ${item.labId ? '<span class="lab-tag">実験室あり</span>' : ""}
              <span class="tech-open-link">仕組みを読む →</span>
            </span>
          </div>
        </article>
      `
      )
      .join("");

    grid.querySelectorAll("[data-tech-id]").forEach((card) => {
      const id = card.getAttribute("data-tech-id");
      const open = () => openTechModal(id);
      card.addEventListener("click", open);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Tech Deep-Dive Detail Modal
     ------------------------------------------------------------------------ */
  function openTechModal(id) {
    const idx = DATA.TECH_ITEMS.findIndex((t) => t.id === id);
    if (idx === -1) return;
    currentModalItemIndex = idx;
    const item = DATA.TECH_ITEMS[idx];

    const backdrop = document.getElementById("detail-modal-backdrop");
    const headEl = document.getElementById("detail-modal-head");
    const bodyEl = document.getElementById("detail-modal-body");
    const footEl = document.getElementById("detail-modal-foot");
    if (!backdrop || !bodyEl) return;

    headEl.innerHTML = `
      <div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px;">
          <span class="mono" style="font-size:0.78rem;color:var(--ink-muted);">NO. ${item.num} / 18</span>
          <span class="cat-badge cat-${item.category}">${item.categoryLabel}</span>
          <span class="mono" style="font-size:0.74rem;color:var(--ink-muted);">${item.standard} · ${item.year}</span>
        </div>
        <h2 style="font-family:var(--font-display);font-size:1.45rem;margin:0 0 4px;line-height:1.3;">${item.title}</h2>
        <p style="font-size:0.86rem;color:var(--ink-secondary);margin:0;">${item.tagline}</p>
      </div>
      <button type="button" class="btn btn-ghost btn-xs" id="detail-close-btn" aria-label="閉じる">✕ ESC</button>
    `;

    bodyEl.innerHTML = `
      <div class="detail-diagram-box">
        ${buildDetailDiagramSvg(item.diagramType)}
      </div>

      <p style="font-size:0.95rem;line-height:1.8;margin:0 0 12px;">${item.overview}</p>

      <div class="specs-strip">
        ${item.specs.map((sp) => `<span class="spec-chip">${sp}</span>`).join("")}
      </div>

      <h3 class="detail-section-title">仕組みのステップ解体</h3>
      <ol class="detail-steps">
        ${item.steps
          .map(
            (st, i) => `
            <li>
              <span class="step-num-dot">${i + 1}</span>
              <span>${st}</span>
            </li>
          `
          )
          .join("")}
      </ol>

      <div class="genius-callout">
        <strong>ここが天才！設計の秘訣：</strong>${item.geniusPoint}
      </div>

      <h3 class="detail-section-title">身近な実例・豆知識</h3>
      <p style="font-size:0.9rem;color:var(--ink-secondary);margin:0;line-height:1.78;">${item.trivia}</p>
    `;

    const prevItem = DATA.TECH_ITEMS[(idx - 1 + DATA.TECH_ITEMS.length) % DATA.TECH_ITEMS.length];
    const nextItem = DATA.TECH_ITEMS[(idx + 1) % DATA.TECH_ITEMS.length];

    footEl.innerHTML = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary btn-sm" id="detail-prev-btn">← ${prevItem.num}. ${prevItem.title.slice(0, 12)}…</button>
        <button type="button" class="btn btn-secondary btn-sm" id="detail-next-btn">${nextItem.num}. ${nextItem.title.slice(0, 12)}… →</button>
      </div>
      <div>
        ${
          item.labId
            ? `<button type="button" class="btn btn-vermilion btn-sm" id="detail-jump-lab-btn">この技術の動く実験室を開く →</button>`
            : `<button type="button" class="btn btn-primary btn-sm" id="detail-ok-btn">図鑑一覧に戻る</button>`
        }
      </div>
    `;

    backdrop.hidden = false;
    document.body.style.overflow = "hidden";
    bodyEl.scrollTop = 0;

    document.getElementById("detail-close-btn").addEventListener("click", closeTechModal);
    document.getElementById("detail-prev-btn").addEventListener("click", () => openTechModal(prevItem.id));
    document.getElementById("detail-next-btn").addEventListener("click", () => openTechModal(nextItem.id));

    const jumpBtn = document.getElementById("detail-jump-lab-btn");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        closeTechModal();
        switchLab(item.labId, true);
      });
    }
    const okBtn = document.getElementById("detail-ok-btn");
    if (okBtn) okBtn.addEventListener("click", closeTechModal);
  }

  function closeTechModal() {
    const backdrop = document.getElementById("detail-modal-backdrop");
    if (!backdrop || backdrop.hidden) return;
    backdrop.hidden = true;
    document.body.style.overflow = "";
    currentModalItemIndex = -1;
  }

  /* ------------------------------------------------------------------------
     3. Interactive Labs Tab Switcher
     ------------------------------------------------------------------------ */
  function switchLab(labId, shouldScroll) {
    document.querySelectorAll("[data-lab-tab]").forEach((btn) => {
      const active = btn.getAttribute("data-lab-tab") === labId;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", active ? "true" : "false");
    });

    document.querySelectorAll(".lab-panel").forEach((panel) => {
      panel.hidden = panel.id !== labId;
    });

    if (window.ETA_LABS && typeof window.ETA_LABS.onLabSwitch === "function") {
      window.ETA_LABS.onLabSwitch(labId);
    }

    // Trigger canvas redraw for newly visible panels
    if (labId === "lab-gps") {
      const gpsSlider = document.getElementById("gps-alt-slider");
      if (gpsSlider) gpsSlider.dispatchEvent(new Event("input"));
    } else if (labId === "lab-barcode") {
      const bcInput = document.getElementById("bc-input");
      if (bcInput) bcInput.dispatchEvent(new Event("input"));
    }

    if (shouldScroll) {
      const sec = document.getElementById("labs");
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function initLabTabs() {
    document.querySelectorAll("[data-lab-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchLab(btn.getAttribute("data-lab-tab"), false);
      });
    });

    document.querySelectorAll("[data-jump-lab]").forEach((el) => {
      el.addEventListener("click", (e) => {
        e.preventDefault();
        switchLab(el.getAttribute("data-jump-lab"), true);
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Comparison & Standards Matrix
     ------------------------------------------------------------------------ */
  let matrixCat = "all";

  function renderMatrix() {
    const tbody = document.getElementById("matrix-tbody");
    const filterRow = document.getElementById("matrix-filter-row");
    if (!tbody) return;

    if (filterRow && !filterRow.dataset.bound) {
      filterRow.dataset.bound = "1";
      filterRow.innerHTML = DATA.CATEGORIES.map(
        (cat) => `
          <button type="button" class="filter-pill ${cat.id === matrixCat ? "is-active" : ""}" data-mcat="${cat.id}">${cat.label}</button>
        `
      ).join("");

      filterRow.querySelectorAll("[data-mcat]").forEach((btn) => {
        btn.addEventListener("click", () => {
          matrixCat = btn.getAttribute("data-mcat");
          filterRow.querySelectorAll("[data-mcat]").forEach((b) =>
            b.classList.toggle("is-active", b.getAttribute("data-mcat") === matrixCat)
          );
          renderMatrix();
        });
      });
    }

    const rows = DATA.TECH_ITEMS.filter((t) => matrixCat === "all" || t.category === matrixCat);
    tbody.innerHTML = rows
      .map(
        (t) => `
        <tr>
          <td class="mono" style="color:var(--ink-muted);white-space:nowrap;">${t.num}</td>
          <td>
            <button type="button" class="btn-link-inline" data-matrix-open="${t.id}" style="background:none;border:none;padding:0;text-align:left;font-weight:700;color:var(--accent-navy);cursor:pointer;">
              ${t.title}
            </button>
            <div class="mono" style="font-size:0.72rem;color:var(--ink-muted);">${t.enTitle}</div>
          </td>
          <td><span class="cat-badge cat-${t.category}">${t.categoryLabel}</span></td>
          <td class="mono" style="font-size:0.78rem;">${t.standard}</td>
          <td style="font-size:0.84rem;color:var(--ink-secondary);">${t.tagline}</td>
        </tr>
      `
      )
      .join("");

    tbody.querySelectorAll("[data-matrix-open]").forEach((btn) => {
      btn.addEventListener("click", () => openTechModal(btn.getAttribute("data-matrix-open")));
    });
  }

  /* ------------------------------------------------------------------------
     5. 20-Question Tech Trivia Quiz Engine
     ------------------------------------------------------------------------ */
  let quizCat = "すべて";
  let quizPool = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  function startQuiz(cat) {
    quizCat = cat;
    quizPool =
      cat === "すべて"
        ? DATA.QUIZ_ITEMS.slice()
        : DATA.QUIZ_ITEMS.filter((q) => q.category === cat);
    quizIndex = 0;
    quizScore = 0;
    quizAnswered = false;

    document.querySelectorAll("[data-quiz-cat]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.getAttribute("data-quiz-cat") === cat);
    });
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const stage = document.getElementById("quiz-stage");
    const counterEl = document.getElementById("quiz-counter-label");
    const scoreEl = document.getElementById("quiz-score-label");
    const progressEl = document.getElementById("quiz-progress-fill");
    if (!stage) return;

    const total = quizPool.length;
    if (scoreEl) scoreEl.textContent = `正解 ${quizScore} 問`;

    if (quizIndex >= total) {
      const pct = Math.round((quizScore / total) * 100);
      const rank =
        pct >= 90
          ? "技術解体マスター！"
          : pct >= 70
            ? "上級エンジニア級！"
            : pct >= 50
              ? "仕組み探求者"
              : "これからの伸びしろ大！";
      if (progressEl) progressEl.style.width = "100%";
      if (counterEl) counterEl.textContent = `完了 / 全 ${total} 問`;
      stage.innerHTML = `
        <div style="text-align:center;padding:24px 10px;">
          <div class="mono" style="font-size:0.82rem;color:var(--accent-navy);margin-bottom:6px;">QUIZ RESULT</div>
          <h3 style="font-family:var(--font-display);font-size:1.7rem;margin:0 0 10px;">${quizScore} / ${total} 問正解（${pct}%）— ${rank}</h3>
          <p style="font-size:0.92rem;color:var(--ink-secondary);margin:0 auto 22px;max-width:52ch;">
            間違えたテーマは図鑑カードや動く実験室でもう一度体験してみてください。バーコードやQR、GPSの仕組みが一段と鮮明に見えてきます。
          </p>
          <button type="button" class="btn btn-primary" id="quiz-retry-btn">もういちど挑戦する</button>
        </div>
      `;
      document.getElementById("quiz-retry-btn").addEventListener("click", () => startQuiz(quizCat));
      return;
    }

    const q = quizPool[quizIndex];
    quizAnswered = false;
    if (counterEl) counterEl.textContent = `第 ${quizIndex + 1} 問 / 全 ${total} 問`;
    if (progressEl) progressEl.style.width = `${(quizIndex / total) * 100}%`;

    const letters = ["A", "B", "C", "D"];
    stage.innerHTML = `
      <div style="margin-bottom:8px;">
        <span class="cat-badge cat-wireless">${q.category}</span>
      </div>
      <h3 class="quiz-question-text">${q.question}</h3>
      <div class="quiz-options">
        ${q.options
          .map(
            (opt, i) => `
            <button type="button" class="quiz-opt-btn" data-opt-idx="${i}">
              <span class="quiz-opt-letter">${letters[i]}</span>
              <span>${opt}</span>
            </button>
          `
          )
          .join("")}
      </div>
      <div id="quiz-feedback-slot"></div>
    `;

    stage.querySelectorAll("[data-opt-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const chosen = Number(btn.getAttribute("data-opt-idx"));
        const isCorrect = chosen === q.answer;
        if (isCorrect) quizScore++;

        stage.querySelectorAll("[data-opt-idx]").forEach((b) => {
          const i = Number(b.getAttribute("data-opt-idx"));
          b.disabled = true;
          if (i === q.answer) b.classList.add("is-correct");
          else if (i === chosen) b.classList.add("is-wrong");
        });

        if (scoreEl) scoreEl.textContent = `正解 ${quizScore} 問`;
        if (progressEl) progressEl.style.width = `${((quizIndex + 1) / total) * 100}%`;

        const fb = document.getElementById("quiz-feedback-slot");
        fb.innerHTML = `
          <div class="quiz-feedback">
            <strong style="color:${isCorrect ? "var(--accent-teal)" : "var(--accent-vermilion)"};">
              ${isCorrect ? "✓ 正解！" : "✕ 不正解 — 正解は " + letters[q.answer]}
            </strong><br/>
            ${q.explanation}
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="quiz-next-btn">
            ${quizIndex + 1 < total ? "次の問題へ →" : "結果を見る →"}
          </button>
        `;
        document.getElementById("quiz-next-btn").addEventListener("click", () => {
          quizIndex++;
          renderQuizQuestion();
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Searchable Glossary
     ------------------------------------------------------------------------ */
  let glossaryQuery = "";

  function renderGlossary() {
    const grid = document.getElementById("glossary-grid");
    const countEl = document.getElementById("glossary-count-label");
    if (!grid) return;

    const q = glossaryQuery.trim().toLowerCase();
    const list = DATA.GLOSSARY_ITEMS.filter((g) => {
      if (!q) return true;
      return `${g.term} ${g.en} ${g.cat} ${g.def}`.toLowerCase().includes(q);
    });

    if (countEl) countEl.textContent = `${list.length} / ${DATA.GLOSSARY_ITEMS.length} 語`;

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">該当する用語が見つかりませんでした。</div>`;
      return;
    }

    grid.innerHTML = list
      .map(
        (g) => `
        <article class="glossary-card">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;">
            <h3 class="glossary-term">${g.term}</h3>
          </div>
          <p class="glossary-en">${g.en} · ${g.cat}</p>
          <p class="glossary-def">${g.def}</p>
        </article>
      `
      )
      .join("");
  }

  function initQuizAndGlossary() {
    const tabBtns = document.querySelectorAll("[data-qg-tab]");
    const quizPane = document.getElementById("qg-pane-quiz");
    const glossPane = document.getElementById("qg-pane-glossary");

    tabBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-qg-tab");
        tabBtns.forEach((b) => b.classList.toggle("is-active", b.getAttribute("data-qg-tab") === target));
        if (quizPane) quizPane.hidden = target !== "quiz";
        if (glossPane) glossPane.hidden = target !== "glossary";
      });
    });

    document.querySelectorAll("[data-quiz-cat]").forEach((btn) => {
      btn.addEventListener("click", () => startQuiz(btn.getAttribute("data-quiz-cat")));
    });

    const gInput = document.getElementById("glossary-search-input");
    if (gInput) {
      gInput.addEventListener("input", () => {
        glossaryQuery = gInput.value;
        renderGlossary();
      });
    }

    startQuiz("すべて");
    renderGlossary();
  }

  /* ------------------------------------------------------------------------
     7. Site-Wide Quick Search Modal (⌘K or /)
     ------------------------------------------------------------------------ */
  function initQuickSearch() {
    const backdrop = document.getElementById("search-modal-backdrop");
    const input = document.getElementById("search-modal-input");
    const results = document.getElementById("search-modal-results");
    const openBtn = document.getElementById("open-search-btn");
    const closeBtn = document.getElementById("close-search-btn");
    if (!backdrop || !input || !results) return;

    function openSearch() {
      backdrop.hidden = false;
      document.body.style.overflow = "hidden";
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 20);
    }

    function closeSearch() {
      if (backdrop.hidden) return;
      backdrop.hidden = true;
      document.body.style.overflow = "";
    }

    function renderResults(raw) {
      const q = raw.trim().toLowerCase();
      const hits = [];

      DATA.TECH_ITEMS.forEach((t) => {
        const hay = `${t.title} ${t.enTitle} ${t.tagline} ${t.secretCore} ${t.standard}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            kind: "図鑑",
            title: `${t.num}. ${t.title}`,
            sub: t.tagline,
            action: () => {
              closeSearch();
              openTechModal(t.id);
            }
          });
        }
      });

      LAB_LIST.forEach((l) => {
        const hay = `${l.name} ${l.keywords}`.toLowerCase();
        if (!q || hay.includes(q)) {
          hits.push({
            kind: "実験室",
            title: `${l.num}: ${l.name}`,
            sub: "動くインタラクティブ・シミュレーターを開く",
            action: () => {
              closeSearch();
              switchLab(l.id, true);
            }
          });
        }
      });

      if (q) {
        DATA.GLOSSARY_ITEMS.forEach((g) => {
          const hay = `${g.term} ${g.en} ${g.def}`.toLowerCase();
          if (hay.includes(q)) {
            hits.push({
              kind: "用語",
              title: g.term,
              sub: g.def.slice(0, 68) + "…",
              action: () => {
                closeSearch();
                const tabBtn = document.querySelector('[data-qg-tab="glossary"]');
                if (tabBtn) tabBtn.click();
                const gInput = document.getElementById("glossary-search-input");
                if (gInput) {
                  gInput.value = g.term;
                  glossaryQuery = g.term;
                  renderGlossary();
                }
                const sec = document.getElementById("quiz-glossary");
                if (sec) sec.scrollIntoView({ behavior: "smooth" });
              }
            });
          }
        });
      }

      const shown = hits.slice(0, 14);
      if (!shown.length) {
        results.innerHTML = `<div style="padding:24px;text-align:center;color:var(--ink-muted);font-size:0.88rem;">該当する項目がありません。</div>`;
        return;
      }

      results.innerHTML = shown
        .map(
          (h, idx) => `
          <button type="button" class="search-result-item" data-sidx="${idx}">
            <div>
              <div class="search-result-title">${h.title}</div>
              <div class="search-result-sub">${h.sub}</div>
            </div>
            <span class="spec-chip">${h.kind}</span>
          </button>
        `
        )
        .join("");

      results.querySelectorAll("[data-sidx]").forEach((btn) => {
        const idx = Number(btn.getAttribute("data-sidx"));
        btn.addEventListener("click", shown[idx].action);
      });
    }

    if (openBtn) openBtn.addEventListener("click", openSearch);
    if (closeBtn) closeBtn.addEventListener("click", closeSearch);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeSearch();
    });
    input.addEventListener("input", () => renderResults(input.value));

    document.addEventListener("keydown", (e) => {
      const tag = (e.target && e.target.tagName) || "";
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "/" && !isTyping && backdrop.hidden) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === "Escape") {
        closeSearch();
        closeTechModal();
      }
      if (currentModalItemIndex !== -1 && !isTyping) {
        if (e.key === "ArrowRight") {
          const next = DATA.TECH_ITEMS[(currentModalItemIndex + 1) % DATA.TECH_ITEMS.length];
          openTechModal(next.id);
        } else if (e.key === "ArrowLeft") {
          const prev = DATA.TECH_ITEMS[(currentModalItemIndex - 1 + DATA.TECH_ITEMS.length) % DATA.TECH_ITEMS.length];
          openTechModal(prev.id);
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Mobile Drawer & Detail Backdrop Close
     ------------------------------------------------------------------------ */
  function initChrome() {
    const menuBtn = document.getElementById("mobile-menu-btn");
    const drawer = document.getElementById("mobile-drawer");
    if (menuBtn && drawer) {
      menuBtn.addEventListener("click", () => {
        const open = drawer.classList.toggle("is-open");
        menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      });
      drawer.querySelectorAll("a").forEach((a) => {
        a.addEventListener("click", () => {
          drawer.classList.remove("is-open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const detailBackdrop = document.getElementById("detail-modal-backdrop");
    if (detailBackdrop) {
      detailBackdrop.addEventListener("click", (e) => {
        if (e.target === detailBackdrop) closeTechModal();
      });
    }

    const catSearch = document.getElementById("catalog-search-input");
    if (catSearch) {
      catSearch.addEventListener("input", () => {
        catalogQuery = catSearch.value;
        renderTechCatalog();
      });
    }
  }

  /* ------------------------------------------------------------------------
     Bootstrap Everything
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    renderCategoryFilters();
    renderTechCatalog();
    initLabTabs();
    renderMatrix();
    initQuizAndGlossary();
    initQuickSearch();
    initChrome();

    if (window.ETA_LABS && typeof window.ETA_LABS.initAllLabs === "function") {
      window.ETA_LABS.initAllLabs();
    }
    if (typeof window.initETAVisitorCounter === "function") {
      window.initETAVisitorCounter();
    }
  });
})();

/**
 * OrthoLens — 整形外科骨折分類データベース
 * - 大腿骨転子部骨折（AO 31A相当）：中野 3D-CT分類（日本整形外科学会 診療ガイドライン2021準拠）
 * - その他すべての部位：AO/OTA Fracture and Dislocation Classification（2018年版）
 */

export const NAKANO_CLASSIFICATION = [
  {
    code: 'Type I · 2-part',
    shortLabel: 'I-2part',
    group: 'Type I（定型的転子部骨折）',
    stability: 'stable',
    stabilityLabel: '安定型',
    aoEquivalent: 'AO 31A1.2',
    summary: '近位骨頭頚部骨片と遠位骨幹部骨片の2骨片のみ。大転子後壁・小転子の遊離骨片なし。',
    fragments: ['近位骨頭頚部骨片', '遠位骨幹部骨片'],
    xrayTips: '正面像で大転子から小転子へ向かう単一の斜骨折線。小転子・大転子後壁の転位像がない。',
    surgicalNotes: '前方内側骨皮質を髄外型（subtype A）または解剖学的（subtype N）に整復し、標準的ショートネイル（CMN）等で良好な固定性が得られる。'
  },
  {
    code: 'Type I · 3-part A',
    shortLabel: 'I-3part A',
    group: 'Type I（定型的転子部骨折）',
    stability: 'moderate',
    stabilityLabel: '安定型〜軽度不安定',
    aoEquivalent: 'AO 31A1.2 / 31A2.2',
    summary: '大転子後壁（後外側骨片 / PL骨片）のみが第3骨片として分離。小転子は遠位骨幹部に連続。',
    fragments: ['近位骨頭頚部骨片', '遠位骨幹部骨片', '大転子後壁（後外側 / PL）骨片'],
    xrayTips: '正面X線では2-partに見えやすく過小評価されやすい。側面像での大転子後方の段差や二重陰影に注目。',
    surgicalNotes: '小転子側の後内側支持性は保たれるが、PL骨片が大きい場合は外側壁支持性低下やtelescoping増加に注意。'
  },
  {
    code: 'Type I · 3-part B',
    shortLabel: 'I-3part B',
    group: 'Type I（定型的転子部骨折）',
    stability: 'unstable',
    stabilityLabel: '不安定型',
    aoEquivalent: 'AO 31A2.2',
    summary: '大転子後壁〜転子間稜〜小転子が一塊となった大型後方骨片（いわゆるバナナ骨片）が第3骨片として分離。',
    fragments: ['近位骨頭頚部骨片', '遠位骨幹部骨片', '大転子〜小転子一塊の後方骨片（バナナ骨片）'],
    xrayTips: '小転子の転位に加え、大転子後方〜転子間稜に連続する大きな骨片陰影。単純X線では3-part Cや4-partとの鑑別が難しい。',
    surgicalNotes: '後外側・後内側双方の支持性が破綻し、術後over-sliding・カットアウトのリスクが高い。前方内側皮質の確実な髄外型整復（subtype A）と、必要に応じ後壁固定・ロングネイル等を検討。'
  },
  {
    code: 'Type I · 3-part C',
    shortLabel: 'I-3part C',
    group: 'Type I（定型的転子部骨折）',
    stability: 'unstable',
    stabilityLabel: '不安定型',
    aoEquivalent: 'AO 31A2.2',
    summary: '小転子を含む後内側骨片のみが第3骨片として分離。大転子後壁は温存される。',
    fragments: ['近位骨頭頚部骨片', '遠位骨幹部骨片', '小転子を含む後内側骨片'],
    xrayTips: '正面像で小転子の明確な遊離・近位転位を認めるが、大転子外側の連続性は比較的保たれる。',
    surgicalNotes: '後内側（calcar）の支持性が失われるため、前方内側皮質のコンタクト確保（髄外型整復）が極めて重要。'
  },
  {
    code: 'Type I · 3-part D',
    shortLabel: 'I-3part D',
    group: 'Type I（定型的転子部骨折）',
    stability: 'unstable',
    stabilityLabel: '不安定型',
    aoEquivalent: 'AO 31A2.2 / A2.3',
    summary: '大転子全体（前外側・外側壁を含む）が独立骨片となるなど、A〜C以外の非典型3-part骨折。',
    fragments: ['近位骨頭頚部骨片', '遠位骨幹部骨片', '大転子全体骨片（外側壁損傷を伴う）'],
    xrayTips: '大転子基部〜外側皮質にかけて骨折線が及び、外側壁の菲薄化・破綻が疑われる。',
    surgicalNotes: '外側壁（lateral wall）支持性が低下するため、髄内釘（CMN）の選択および必要に応じたワイヤリング・プレート補助を検討。'
  },
  {
    code: 'Type I · 4-part',
    shortLabel: 'I-4part',
    group: 'Type I（定型的転子部骨折）',
    stability: 'highly_unstable',
    stabilityLabel: '高度不安定型',
    aoEquivalent: 'AO 31A2.3',
    summary: '近位・遠位主骨片に加え、大転子骨片（後外側）と小転子骨片（後内側）が別々に遊離した4骨片骨折。',
    fragments: ['近位骨頭頚部骨片', '遠位骨幹部骨片', '大転子（後外側）骨片', '小転子（後内側）骨片'],
    xrayTips: '小転子の転位とともに大転子部の粉砕・二重輪郭像・著明な内反短縮変形を認める。',
    surgicalNotes: '最も不安定なType I。術後sliding量が増大しやすく、確実な前方内側皮質接触、適切なネイル長・径の選択、外側壁/後壁の制動を考慮。'
  },
  {
    code: 'Type II',
    shortLabel: 'Type II',
    group: 'Type II（逆斜骨折・横骨折・転子下進展型）',
    stability: 'highly_unstable',
    stabilityLabel: '高度不安定型',
    aoEquivalent: 'AO 31A3.1–3.3',
    summary: '主骨折線が内側近位（小転子側）から外側遠位へ向かう逆斜骨折（Reverse oblique）、横骨折、または転子下進展型。',
    fragments: ['近位骨頭頚部・大転子骨片', '遠位骨幹部骨片（内側転位傾向）', '（合併時）小転子 / 外側壁骨片'],
    xrayTips: '通常の転子部骨折と逆方向に走る骨折線、外側皮質の破綻、遠位骨幹部の内側シフトが特徴的。',
    surgicalNotes: 'CHS/DHSは剪断力により破綻リスクが高く禁忌に近い。解剖学的整復の上でロングネイル等の強固な髄内釘固定＋必要時ワイヤリング・プレート併用を検討。'
  }
];

export const AO_REGIONS = [
  {
    code: '11',
    name: '上腕骨近位部',
    en: 'Proximal Humerus',
    category: '上肢',
    types: [
      { code: '11A', label: '関節外・単焦点（2-part相当）', desc: '結節単独骨折（A1）、外科頚2-part骨折（A2/A3）' },
      { code: '11B', label: '関節外・二焦点（3-part相当）', desc: '外科頚＋大結節または小結節骨折' },
      { code: '11C', label: '関節内骨折（解剖頚・4-part相当）', desc: '解剖頚骨折、骨頭陥没・脱臼骨折（骨頭壊死リスク高）' }
    ]
  },
  {
    code: '12',
    name: '上腕骨骨幹部',
    en: 'Humeral Diaphysis',
    category: '上肢',
    types: [
      { code: '12A', label: '単純骨折', desc: '螺旋（A1）・斜（A2）・横（A3）' },
      { code: '12B', label: '楔状骨折（Wedge）', desc: '整復可能楔状（B2）・粉砕楔状（B3）' },
      { code: '12C', label: '複雑骨折（Multifragmentary）', desc: '分節（C2）・不規則粉砕（C3）' }
    ]
  },
  {
    code: '13',
    name: '上腕骨遠位部',
    en: 'Distal Humerus',
    category: '上肢',
    types: [
      { code: '13A', label: '関節外骨折', desc: '上顆剥離（A1）、顆上単純（A2）、顆上粉砕（A3）' },
      { code: '13B', label: '部分関節内骨折', desc: '外側顆（B1）、内側顆（B2）、前額面剪断/小頭・滑車（B3）' },
      { code: '13C', label: '完全関節内骨折', desc: '関節面単純＋骨幹端単純（C1）/ 粉砕（C2）、関節面粉砕（C3）' }
    ]
  },
  {
    code: '15',
    name: '鎖骨',
    en: 'Clavicle',
    category: '上肢',
    types: [
      { code: '15.1', label: '内側端（胸骨側）', desc: 'A: 関節外 / B: 部分関節内 / C: 完全関節内' },
      { code: '15.2', label: '骨幹部（最多）', desc: 'A: 単純 / B: 楔状 / C: 複雑粉砕' },
      { code: '15.3', label: '外側端（肩峰側）', desc: 'A: 関節外 / B: 部分関節内 / C: 完全関節内（烏口鎖骨靱帯損傷に注意）' }
    ]
  },
  {
    code: '2R3 / 2U3',
    name: '橈骨・尺骨遠位端',
    en: 'Distal Radius / Ulna',
    category: '上肢',
    types: [
      { code: '2R3A', label: '関節外骨折', desc: '橈骨茎状突起単独（A1）、単純（A2: Colles/Smith型）、骨幹端粉砕（A3）' },
      { code: '2R3B', label: '部分関節内骨折', desc: '矢状面（B1: Chauffeur）、背側縁（B2: 背側Barton）、掌側縁（B3: 掌側Barton）' },
      { code: '2R3C', label: '完全関節内骨折', desc: '関節面単純＋骨幹端単純（C1）/ 粉砕（C2）、関節面粉砕（C3）' }
    ]
  },
  {
    code: '31A',
    name: '大腿骨転子部（※中野3D-CT分類を自動適用）',
    en: 'Proximal Femur — Trochanteric',
    category: '下肢',
    routesToNakano: true,
    types: [
      { code: '31A1', label: '単純転子間骨折（→ 中野 Type I 2-part / 3-part A 相当）', desc: '外側壁厚 > 20.5mm、安定型' },
      { code: '31A2', label: '粉砕転子間骨折（→ 中野 Type I 3-part B/C/D, 4-part 相当）', desc: '外側壁不安定（≤ 20.5mm）、後方骨片・小転子骨片を伴う' },
      { code: '31A3', label: '逆斜・横骨折（→ 中野 Type II 相当）', desc: '逆斜骨折（A3.1）、横骨折（A3.2）、粉砕逆斜（A3.3）' }
    ]
  },
  {
    code: '31B / 31C',
    name: '大腿骨頚部・骨頭',
    en: 'Femoral Neck / Head',
    category: '下肢',
    types: [
      { code: '31B1', label: '骨頭下型（Subcapital）', desc: 'B1.1: 外反嵌入 / B1.2: 非転位 / B1.3: 転位型' },
      { code: '31B2', label: '頚部中央型（Transcervical）', desc: 'B2.1: 単純 / B2.2: 粉砕 / B2.3: 剪断型（Pauwels III相当）' },
      { code: '31B3', label: '頚基部型（Basicervical）', desc: '関節包内外境界部。回旋不安定性に注意' },
      { code: '31C', label: '大腿骨骨頭骨折', desc: 'C1: 剪断（Pipkin相当） / C2: 陥没' }
    ]
  },
  {
    code: '32',
    name: '大腿骨骨幹部',
    en: 'Femoral Diaphysis',
    category: '下肢',
    types: [
      { code: '32A', label: '単純骨折', desc: '螺旋（A1）・斜（A2）・横（A3）' },
      { code: '32B', label: '楔状骨折', desc: '整復可能楔状（B2）・粉砕楔状（B3）' },
      { code: '32C', label: '複雑骨折', desc: '分節（C2）・不規則粉砕（C3）' }
    ]
  },
  {
    code: '33',
    name: '大腿骨遠位部',
    en: 'Distal Femur',
    category: '下肢',
    types: [
      { code: '33A', label: '関節外骨折', desc: '剥離（A1）、単純顆上（A2）、粉砕顆上（A3）' },
      { code: '33B', label: '部分関節内骨折', desc: '外側顆（B1）、内側顆（B2）、前額面（B3: Hoffa骨折）' },
      { code: '33C', label: '完全関節内骨折', desc: '単純顆間（C1）、骨幹端粉砕（C2）、関節面粉砕（C3）' }
    ]
  },
  {
    code: '41',
    name: '脛骨近位部（プラトー）',
    en: 'Proximal Tibia',
    category: '下肢',
    types: [
      { code: '41A', label: '関節外骨折', desc: '剥離（A1）、単純（A2）、粉砕（A3）' },
      { code: '41B', label: '部分関節内骨折', desc: '純粋裂離（B1）、純粋陥没（B2）、裂離＋陥没（B3）' },
      { code: '41C', label: '完全関節内骨折', desc: '関節面単純＋骨幹端単純（C1）/ 粉砕（C2）、関節面粉砕（C3）' }
    ]
  },
  {
    code: '42',
    name: '脛骨骨幹部',
    en: 'Tibial Diaphysis',
    category: '下肢',
    types: [
      { code: '42A', label: '単純骨折', desc: '螺旋（A1）・斜（A2）・横（A3）' },
      { code: '42B', label: '楔状骨折', desc: '整復可能楔状（B2）・粉砕楔状（B3）' },
      { code: '42C', label: '複雑骨折', desc: '分節（C2）・不規則粉砕（C3）' }
    ]
  },
  {
    code: '43',
    name: '脛骨遠位部（ピロン）',
    en: 'Distal Tibia (Pilon)',
    category: '下肢',
    types: [
      { code: '43A', label: '関節外骨折', desc: '単純（A1）、楔状（A2）、粉砕（A3）' },
      { code: '43B', label: '部分関節内骨折', desc: '裂離（B1）、裂離陥没（B2）、多骨片陥没（B3）' },
      { code: '43C', label: '完全関節内骨折', desc: '単純（C1）、骨幹端粉砕（C2）、関節面粉砕（C3）' }
    ]
  },
  {
    code: '44',
    name: '足関節果部（マレオラス）',
    en: 'Ankle Malleoli',
    category: '下肢',
    types: [
      { code: '44A', label: '靱帯結合下型（Weber A）', desc: '外果単独（A1）、内果合併（A2）、後内側合併（A3）' },
      { code: '44B', label: '経靱帯結合型（Weber B・最多）', desc: '外果単独（B1）、内果/三角靱帯合併（B2）、後果合併/三果（B3）' },
      { code: '44C', label: '靱帯結合上型（Weber C）', desc: '腓骨単純（C1）、腓骨粉砕（C2）、近位腓骨/Maisonneuve（C3）' }
    ]
  },
  {
    code: '61 / 62',
    name: '骨盤輪・寛骨臼',
    en: 'Pelvic Ring / Acetabulum',
    category: '体幹・骨盤',
    types: [
      { code: '61A / B / C', label: '骨盤輪骨折', desc: 'A: 後方弓温存 / B: 回旋不安定 / C: 回旋＋垂直不安定' },
      { code: '62A / B / C', label: '寛骨臼骨折', desc: 'A: 部分関節内（1柱） / B: 横断型 / C: 両柱骨折' }
    ]
  }
];

/**
 * 中野 3D-CT分類の後面シェーマ（右大腿骨近位部・後面観）をSVGで生成
 */
export function renderNakanoSchematicSvg(code) {
  const normalized = (code || '').toLowerCase();
  const is2Part = normalized.includes('2-part') || normalized.includes('2part');
  const is3A = normalized.includes('3-part a') || normalized.includes('3part a') || normalized.includes('3a');
  const is3B = normalized.includes('3-part b') || normalized.includes('3part b') || normalized.includes('3b');
  const is3C = normalized.includes('3-part c') || normalized.includes('3part c') || normalized.includes('3c');
  const is3D = normalized.includes('3-part d') || normalized.includes('3part d') || normalized.includes('3d');
  const is4Part = normalized.includes('4-part') || normalized.includes('4part');
  const isType2 = normalized.includes('type ii') || normalized.includes('type 2');

  // Fragment highlight colors (clean clinical palette, no purple)
  const colHead = '#e2e8f0';
  const colShaft = '#cbd5e1';
  const colStroke = '#475569';
  const colPL = '#f59e0b';       // 大転子後壁(PL)骨片
  const colBanana = '#ef4444';   // バナナ骨片 / 不安定後方骨片
  const colLT = '#ea580c';       // 小転子後内側骨片
  const colLine = '#dc2626';

  let fragmentOverlays = '';
  let fractureLines = '';
  let caption = '後面観シェーマ';

  if (isType2) {
    // Reverse oblique: proximal-medial to distal-lateral
    fractureLines = `
      <path d="M98 118 L46 154" stroke="${colLine}" stroke-width="3.5" stroke-dasharray="5 3" stroke-linecap="round"/>
      <path d="M84 128 C96 126 106 136 102 150" stroke="${colLT}" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/>
    `;
    fragmentOverlays = `
      <path d="M88 122 C104 122 110 138 100 148 L84 138 Z" fill="${colLT}" fill-opacity="0.45" stroke="${colLT}" stroke-width="1.5"/>
    `;
    caption = 'Type II：逆斜骨折線（内側近位→外側遠位）';
  } else {
    // Primary Type I intertrochanteric line: proximal-lateral to distal-medial
    fractureLines = `
      <path d="M58 66 L94 124" stroke="${colLine}" stroke-width="3.2" stroke-linecap="round"/>
    `;

    if (is3A) {
      fragmentOverlays = `
        <path d="M40 64 C38 52 54 48 64 60 L66 86 C54 90 42 82 40 64 Z"
              fill="${colPL}" fill-opacity="0.5" stroke="${colPL}" stroke-width="1.8"/>
      `;
      fractureLines += `<path d="M42 80 L65 86" stroke="${colLine}" stroke-width="2.2" stroke-dasharray="4 2"/>`;
      caption = '3-part A：大転子後壁（PL）骨片のみ分離';
    } else if (is3B) {
      // Classic unified "Banana fragment" spanning GT posterior wall + intertrochanteric crest + LT
      fragmentOverlays = `
        <path d="M44 64 C46 52 60 52 66 64 L96 112 C106 122 104 136 92 140 C80 138 74 126 68 112 L52 88 C44 80 42 72 44 64 Z"
              fill="${colBanana}" fill-opacity="0.52" stroke="${colBanana}" stroke-width="2"/>
      `;
      caption = '3-part B：大転子〜小転子一塊のバナナ骨片';
    } else if (is3C) {
      fragmentOverlays = `
        <path d="M80 112 C94 110 106 122 100 138 C92 144 82 138 78 126 Z"
              fill="${colLT}" fill-opacity="0.52" stroke="${colLT}" stroke-width="1.8"/>
      `;
      caption = '3-part C：小転子を含む後内側骨片のみ分離';
    } else if (is3D) {
      fragmentOverlays = `
        <path d="M36 62 C36 46 58 44 66 62 L64 106 L44 106 C38 92 36 78 36 62 Z"
              fill="${colPL}" fill-opacity="0.52" stroke="${colPL}" stroke-width="1.8"/>
      `;
      caption = '3-part D：大転子全体（外側壁含む）が分離';
    } else if (is4Part) {
      fragmentOverlays = `
        <path d="M40 64 C38 50 56 48 64 62 L66 90 C54 94 42 84 40 64 Z"
              fill="${colPL}" fill-opacity="0.52" stroke="${colPL}" stroke-width="1.8"/>
        <path d="M80 112 C94 110 106 122 100 138 C92 144 82 138 78 126 Z"
              fill="${colLT}" fill-opacity="0.52" stroke="${colLT}" stroke-width="1.8"/>
      `;
      fractureLines += `<path d="M62 90 L84 114" stroke="${colLine}" stroke-width="2.2" stroke-dasharray="4 2"/>`;
      caption = '4-part：大転子骨片＋小転子骨片が個別に分離';
    } else {
      caption = is2Part ? '2-part：後方遊離骨片なし（単純転子間）' : '後面観シェーマ';
    }
  }

  return `
    <svg viewBox="0 0 180 200" class="nakano-svg" role="img" aria-label="${code} 後面シェーマ">
      <!-- Proximal femur posterior silhouette (right hip, posterior view: head on right, GT on left) -->
      <!-- Shaft -->
      <path d="M48 92 L50 188 L88 188 L88 134 C96 134 102 126 96 116 L88 104 L62 72 Z"
            fill="${colShaft}" stroke="${colStroke}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Greater trochanter + Neck + Head -->
      <path d="M48 92 L40 66 C38 48 56 44 66 58 L78 68 L104 46 C108 24 134 16 150 30 C164 44 160 72 140 80 C128 84 116 82 110 78 L88 104 Z"
            fill="${colHead}" stroke="${colStroke}" stroke-width="2" stroke-linejoin="round"/>
      <!-- Intertrochanteric crest subtle contour -->
      <path d="M58 64 Q74 92 92 122" fill="none" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="2 2"/>
      ${fragmentOverlays}
      ${fractureLines}
      <!-- Subtle labels -->
      <text x="132" y="57" font-size="9" fill="#334155" text-anchor="middle" font-weight="600">骨頭</text>
      <text x="22" y="64" font-size="8.5" fill="#64748b" text-anchor="middle">大転子</text>
      <text x="118" y="136" font-size="8.5" fill="#64748b" text-anchor="middle">小転子</text>
      <text x="90" y="197" font-size="8.5" fill="#64748b" text-anchor="middle">${caption}</text>
    </svg>
  `;
}

/**
 * デモモード用 臨床サンプル症例（5例）
 * 1-2: 大腿骨転子部骨折 → 中野 3D-CT分類へ自動ルーティング
 * 3:   大腿骨頚部骨折 → 同じ大腿骨近位部でも転子部以外はAO分類（31B）を維持
 * 4:   橈骨遠位端骨折 → AO分類（2R3A2.2）
 * 5:   足関節果部骨折 → AO分類（44B2.1）
 */
export const DEMO_CASES = [
  {
    id: 'demo-troch-type1',
    title: '右 大腿骨転子部骨折（Type I · 3-part B）',
    badge: '中野3D-CT適用',
    badgeType: 'nakano',
    imageUrl: './assets/samples/trochanteric_type1.jpg',
    projection: '股関節 正面（AP）',
    result: {
      status: 'fracture_detected',
      body_part_ja: '大腿骨転子部',
      body_part_en: 'Femoral Trochanteric Region',
      laterality: '右',
      projection: '股関節 正面像（AP）',
      is_femoral_trochanteric: true,
      classification_system: 'NAKANO_3DCT',
      primary_code: 'Type I · 3-part B',
      primary_name_ja: '中野 3D-CT分類 Type I · 3-part B（不安定型 / バナナ骨片疑い）',
      stability: '不安定型',
      confidence: 0.87,
      is_xray_estimate_for_3dct: true,
      ao_equivalent_code: '31A2.2',
      hierarchy: [
        { label: '解剖部位', value: '右 大腿骨近位部・転子部（自動検出）' },
        { label: '適用ルール', value: '大腿骨転子部 → 中野 3D-CT分類へ自動切替' },
        { label: '主型（Type）', value: 'Type I（大転子→小転子方向の定型的斜骨折線）' },
        { label: '骨片構成', value: '3-part B（大転子後壁〜小転子が一塊の後方骨片疑い）' },
        { label: '参考 AO/OTA', value: '31A2.2 相当（外側壁不安定型）' }
      ],
      findings: [
        '大転子近位外側から小転子方向へ向かう明瞭な主骨折線（Type I パターン）を認める',
        '大転子後外側〜外側壁にかけて連続する骨片分割線がみられ、後方骨片（バナナ骨片）の合併が強く疑われる',
        '軽度の内反変形と頚部軸の短縮傾向を伴い、不安定型骨折の所見を呈している',
        '※単純X線1方向からの推定であり、3-part B と 4-part（大転子・小転子個別分離）の確定には術前3D-CT（後面像）が必要'
      ],
      differential_candidates: [
        { code: 'Type I · 4-part', reason: '大転子後壁骨片と小転子骨片が3D-CT上で独立して分離している場合' },
        { code: 'Type I · 3-part A', reason: '小転子が遠位骨幹部に連続しており、大転子後壁骨片のみ遊離している場合' }
      ],
      clinical_notes: '不安定型転子部骨折が疑われます。整復時は前方内側骨皮質のコンタクト確保（髄外型 / subtype A 整復）と、術前3D-CTでの後方骨片・外側壁厚の評価を推奨します。'
    }
  },
  {
    id: 'demo-troch-type2',
    title: '右 大腿骨転子部骨折（Type II 逆斜骨折）',
    badge: '中野3D-CT適用',
    badgeType: 'nakano',
    imageUrl: './assets/samples/trochanteric_type2.jpg',
    projection: '股関節 正面（AP）',
    result: {
      status: 'fracture_detected',
      body_part_ja: '大腿骨転子部（逆斜骨折型）',
      body_part_en: 'Femoral Trochanteric Region (Reverse Oblique)',
      laterality: '右',
      projection: '股関節 正面像（AP）',
      is_femoral_trochanteric: true,
      classification_system: 'NAKANO_3DCT',
      primary_code: 'Type II',
      primary_name_ja: '中野 3D-CT分類 Type II（逆斜骨折型・高度不安定型）',
      stability: '高度不安定型',
      confidence: 0.93,
      is_xray_estimate_for_3dct: true,
      ao_equivalent_code: '31A3.3',
      hierarchy: [
        { label: '解剖部位', value: '右 大腿骨転子部（転子下進展を伴う）' },
        { label: '適用ルール', value: '大腿骨転子部 → 中野 3D-CT分類へ自動切替' },
        { label: '主型（Type）', value: 'Type II（逆斜骨折 / Reverse Oblique）' },
        { label: '合併骨片', value: '小転子遊離骨片あり（後内側支持性破綻）' },
        { label: '参考 AO/OTA', value: '31A3.3 相当' }
      ],
      findings: [
        '主骨折線が内側近位（小転子近傍）から外側遠位（大転子遠位外側皮質）へ向かって走行する典型的な逆斜骨折線',
        '小転子が完全に遊離して内側近位へ転位しており、後内側支持性が喪失している',
        '外側壁（lateral wall）の連続性が破綻しており、遠位骨幹部が内側へシフトしやすい高度不安定パターン'
      ],
      differential_candidates: [
        { code: 'Type I · 4-part', reason: '骨折線が転子間主体で外側壁破綻が二次的な場合' }
      ],
      clinical_notes: 'Type II（逆斜骨折型）はスライディングヒップスクリュー（CHS/DHS）単独では破綻リスクが高いため、解剖学的整復の上でロング髄内釘（CMN）および必要に応じたワイヤリング・プレート補助が検討されます。3D-CTで転子下への進展範囲と後方骨片を確認してください。'
    }
  },
  {
    id: 'demo-femoral-neck',
    title: '左 大腿骨頚部骨折（AO 31B2.1）',
    badge: 'AO/OTA適用',
    badgeType: 'ao',
    imageUrl: './assets/samples/femoral_neck.jpg',
    projection: '股関節 正面（AP）',
    result: {
      status: 'fracture_detected',
      body_part_ja: '大腿骨頚部（関節包内）',
      body_part_en: 'Femoral Neck (Intracapsular)',
      laterality: '左',
      projection: '股関節 正面像（AP）',
      is_femoral_trochanteric: false,
      classification_system: 'AO_OTA',
      primary_code: '31B2.1',
      primary_name_ja: '大腿骨近位部 頚部中央型 単純骨折（AO/OTA 31B2.1）',
      stability: '関節包内骨折（Garden分類併用推奨）',
      confidence: 0.94,
      is_xray_estimate_for_3dct: false,
      ao_equivalent_code: '31B2.1',
      hierarchy: [
        { label: '骨・部位コード', value: '31（大腿骨近位部）' },
        { label: '適用ルール', value: '転子部（31A）ではなく頚部（31B）→ AO/OTA分類を適用' },
        { label: 'タイプ（Type）', value: 'B（大腿骨頚部骨折 / Femoral neck）' },
        { label: 'グループ（Group）', value: '2（頚部中央型 / Transcervical）' },
        { label: 'サブグループ', value: '1（単純骨折 / Simple）' }
      ],
      findings: [
        '大腿骨頚部中央を横断する関節包内の明瞭な骨折線を認める',
        '大転子・小転子および転子間領域に骨折線は認めず（大腿骨転子部骨折ではない）',
        '骨頭のアライメントは比較的保たれているが、側面像（Lauenstein / 軸位像）での前後方転位・後傾角（posterior tilt）の確認が必要'
      ],
      differential_candidates: [
        { code: '31B1.2', reason: '骨折線がより骨頭直下（subcapital）寄りである場合' },
        { code: '31B2.3', reason: '骨折線の傾斜角（Pauwels角）が急峻な剪断型である場合' }
      ],
      clinical_notes: '大腿骨頚部骨折のためAO分類（31B）を適用しました。臨床ではGarden分類（転位型/非転位型）および側面像での後傾角評価に基づき、骨接合術（CCS/SHS等）か人工骨頭置換術かを選択します。'
    }
  },
  {
    id: 'demo-distal-radius',
    title: '左 橈骨遠位端骨折（AO 2R3A2.2）',
    badge: 'AO/OTA適用',
    badgeType: 'ao',
    imageUrl: './assets/samples/distal_radius.jpg',
    projection: '手関節 正面（PA）',
    result: {
      status: 'fracture_detected',
      body_part_ja: '橈骨遠位端',
      body_part_en: 'Distal Radius',
      laterality: '左',
      projection: '手関節 正面像（PA）',
      is_femoral_trochanteric: false,
      classification_system: 'AO_OTA',
      primary_code: '2R3A2.2',
      primary_name_ja: '橈骨遠位端 関節外単純骨折・背側転位型（Colles型 / AO 2R3A2.2）',
      stability: '関節外・短縮/背側傾斜評価要',
      confidence: 0.91,
      is_xray_estimate_for_3dct: false,
      ao_equivalent_code: '2R3A2.2',
      hierarchy: [
        { label: '骨・部位コード', value: '2R3（前腕・橈骨 遠位端）' },
        { label: 'タイプ（Type）', value: 'A（関節外骨折 / Extraarticular）' },
        { label: 'グループ（Group）', value: '2（単純骨幹端骨折 / Simple）' },
        { label: 'サブグループ', value: '2（背側転位 / Colles型）' }
      ],
      findings: [
        '橈骨遠位骨幹端部に横走〜やや斜走する骨折線と海綿骨の嵌入・短縮像を認める',
        '正面像上、橈骨手根関節面への明瞭な骨折線進展は認めない（関節外骨折）',
        '尺骨頭に対する軽度のulnar plus variance（橈骨短縮）傾向あり。側面像でのvolar tilt評価が必須'
      ],
      differential_candidates: [
        { code: '2R3A3', reason: '背側骨皮質の高度粉砕（wedged/multifragmentary）を伴う場合' },
        { code: '2R3C1', reason: 'CTや側面像で関節面へ達する微小な骨折線を認める場合' }
      ],
      clinical_notes: '側面像で背側傾斜角（dorsal tilt）、橈骨短縮量（UV）、背側皮質粉砕の有無を確認し、徒手整復ギプス固定または掌側ロッキングプレート固定の適応を判断してください。'
    }
  },
  {
    id: 'demo-ankle',
    title: '右 足関節果部骨折（AO 44B2.1）',
    badge: 'AO/OTA適用',
    badgeType: 'ao',
    imageUrl: './assets/samples/ankle_bimalleolar.jpg',
    projection: '足関節 正面（Mortise）',
    result: {
      status: 'fracture_detected',
      body_part_ja: '足関節果部（両果骨折）',
      body_part_en: 'Ankle Malleoli (Bimalleolar)',
      laterality: '右',
      projection: '足関節 正面像（AP / Mortise）',
      is_femoral_trochanteric: false,
      classification_system: 'AO_OTA',
      primary_code: '44B2.1',
      primary_name_ja: '足関節果部 経靱帯結合腓骨骨折＋内果骨折（AO 44B2.1 / Weber B）',
      stability: '不安定型（両果骨折）',
      confidence: 0.95,
      is_xray_estimate_for_3dct: false,
      ao_equivalent_code: '44B2.1',
      hierarchy: [
        { label: '骨・部位コード', value: '44（足関節果部 / Malleolar segment）' },
        { label: 'タイプ（Type）', value: 'B（経靱帯結合型 / Transsyndesmotic · Weber B）' },
        { label: 'グループ（Group）', value: '2（内側損傷を伴う：内果骨折 / 三角靱帯損傷）' },
        { label: 'サブグループ', value: '1（腓骨単純骨折＋内果骨折）' }
      ],
      findings: [
        '遠位脛腓靱帯結合レベルから近位後方へ向かう外果（腓骨）の斜骨折を認める（Weber B）',
        '脛骨内果基部に明瞭な横骨折線を伴う両果骨折（bimalleolar fracture）',
        '距骨の軽度外側偏位・足関節果間（mortise）の不安定性が示唆される。側面像で後果骨折（44B3）の有無を確認要'
      ],
      differential_candidates: [
        { code: '44B3', reason: '側面像またはCTで脛骨後果（Volkmann骨片）の骨折を合併している場合（三果骨折）' },
        { code: '44B2.2', reason: '腓骨骨折が粉砕を伴う場合' }
      ],
      clinical_notes: '両果骨折のため原則として観血的整復内固定術（ORIF）が検討されます。側面像および術前CTで後果骨片の大きさ・脛腓靱帯結合不安定性の有無を確認してください。'
    }
  }
];

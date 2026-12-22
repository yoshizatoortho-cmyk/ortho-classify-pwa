/**
 * OrthoLens — Vision AI 解析サービス
 * Google Gemini Vision API / OpenAI GPT-4o Vision API 連携 + 画像前処理
 */

const ORTHO_SYSTEM_PROMPT = `あなたは日本整形外科学会専門医・外傷整形外科指導医レベルの読影支援AIです。
入力された整形外科レントゲン写真（1〜2枚：正面像・側面像など）を解析し、以下の厳格なルールに従ってJSONのみを出力してください。

【最重要ルーティング規則】
1. まず撮影されている解剖部位・左右・撮影方向および骨折の有無を判定してください。
2. 骨折が「大腿骨転子部骨折（大腿骨転子間骨折・逆斜骨折型など、AO/OTA 31A に相当する骨折）」である場合のみ：
   - is_femoral_trochanteric = true
   - classification_system = "NAKANO_3DCT"
   - primary_code は必ず以下の7種類のいずれかで出力してください：
     - "Type I · 2-part"（単純2骨片・安定型）
     - "Type I · 3-part A"（大転子後壁/PL骨片のみ分離・安定〜軽度不安定）
     - "Type I · 3-part B"（大転子〜転子間稜〜小転子が一塊の大型後方骨片/バナナ骨片・不安定型）
     - "Type I · 3-part C"（小転子を含む後内側骨片のみ分離・不安定型）
     - "Type I · 3-part D"（大転子全体・外側壁を含む非典型3-part・不安定型）
     - "Type I · 4-part"（大転子骨片＋小転子骨片が個別に分離・高度不安定型）
     - "Type II"（逆斜骨折・横骨折・転子下進展型・高度不安定型）
   - 単純X線のみからの判定である場合は is_xray_estimate_for_3dct = true とし、findingsやclinical_notesに「単純X線からの参考推定であり、後方骨片や外側壁の確定には術前3D-CT確認が推奨される」旨を必ず明記してください。
   - ao_equivalent_code には参考のAOコード（例："31A2.2", "31A3.3"）を併記してください。
3. 「大腿骨転子部骨折以外」のすべての骨折（大腿骨頚部骨折 31B、大腿骨骨頭骨折 31C、橈骨遠位端 2R3、足関節果部 44、上腕骨 11/12/13、脛骨 41/42/43、鎖骨 15、骨盤 61/62、手足など）の場合：
   - is_femoral_trochanteric = false
   - classification_system = "AO_OTA"
   - primary_code は AO/OTA 2018年版分類コード（例："2R3A2.2", "44B2.1", "31B2.1", "11B1.1"）で出力してください。
   - is_xray_estimate_for_3dct = false
4. 明らかな骨折線が認められない場合は status = "no_fracture"、レントゲン写真でない場合は status = "not_radiograph"、ブレ・白飛び・見切れ等で読影不能な場合は status = "low_quality" としてください。

【出力JSONスキーマ（厳守・マークダウン囲み不要）】
{
  "status": "fracture_detected" | "no_fracture" | "not_radiograph" | "low_quality",
  "body_part_ja": "例: 大腿骨転子部 / 橈骨遠位端 / 足関節果部",
  "body_part_en": "例: Femoral Trochanteric Region",
  "laterality": "右" | "左" | "両側" | "不明",
  "projection": "例: 股関節 正面像（AP）",
  "is_femoral_trochanteric": true | false,
  "classification_system": "NAKANO_3DCT" | "AO_OTA" | "NONE",
  "primary_code": "例: Type I · 3-part B または 2R3A2.2",
  "primary_name_ja": "日本語での正式な分類名称",
  "stability": "例: 安定型 / 不安定型 / 高度不安定型 / 関節外骨折 等",
  "confidence": 0.0〜1.0の数値,
  "is_xray_estimate_for_3dct": true | false,
  "ao_equivalent_code": "AOコード（常に参考記載、該当なければ空文字）",
  "hierarchy": [
    { "label": "項目名", "value": "内容" }
  ],
  "findings": [
    "画像所見1（日本語・簡潔かつ専門的に）",
    "画像所見2"
  ],
  "differential_candidates": [
    { "code": "第2候補コード", "reason": "鑑別が必要な理由" }
  ],
  "clinical_notes": "読影上の注意点・追加撮影（側面像や3D-CT）の推奨・治療計画上の参考ポイント（断定的診断表現は避け、読影支援トーンで記述）"
}`;

/**
 * Canvasを使用して画像をリサイズ・回転・明度/コントラスト補正し、
 * API送信用の軽量JPEGデータURLを生成する
 */
export async function processRadiographImage(
  dataUrl,
  { maxDim = 1280, rotation = 0, brightness = 100, contrast = 100, quality = 0.86 } = {}
) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const rot = ((rotation % 360) + 360) % 360;
      const swap = rot === 90 || rot === 270;
      const srcW = img.naturalWidth || img.width;
      const srcH = img.naturalHeight || img.height;

      let targetW = swap ? srcH : srcW;
      let targetH = swap ? srcW : srcH;

      const scale = Math.min(1, maxDim / Math.max(targetW, targetH));
      targetW = Math.max(1, Math.round(targetW * scale));
      targetH = Math.max(1, Math.round(targetH * scale));

      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
      ctx.translate(targetW / 2, targetH / 2);
      ctx.rotate((rot * Math.PI) / 180);

      const drawW = swap ? targetH : targetW;
      const drawH = swap ? targetW : targetH;
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);

      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => reject(new Error('画像の読み込みに失敗しました。'));
    img.src = dataUrl;
  });
}

function stripDataUrlPrefix(dataUrl) {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/);
  if (!match) {
    return { mimeType: 'image/jpeg', base64: dataUrl };
  }
  return { mimeType: match[1], base64: match[2] };
}

function safeParseJson(text) {
  const trimmed = (text || '').trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf('{');
    const end = candidate.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error('AIの応答をJSONとして解析できませんでした。');
  }
}

function normalizeResult(raw) {
  const isTroch = Boolean(raw.is_femoral_trochanteric);
  let system = raw.classification_system || (isTroch ? 'NAKANO_3DCT' : 'AO_OTA');
  if (isTroch && raw.status === 'fracture_detected') {
    system = 'NAKANO_3DCT';
  }
  return {
    status: raw.status || 'fracture_detected',
    body_part_ja: raw.body_part_ja || '部位不明',
    body_part_en: raw.body_part_en || '',
    laterality: raw.laterality || '不明',
    projection: raw.projection || '撮影方向未特定',
    is_femoral_trochanteric: isTroch,
    classification_system: raw.status === 'fracture_detected' ? system : 'NONE',
    primary_code: raw.primary_code || (raw.status === 'fracture_detected' ? '分類要確認' : '—'),
    primary_name_ja: raw.primary_name_ja || '',
    stability: raw.stability || '',
    confidence: typeof raw.confidence === 'number' ? Math.max(0, Math.min(1, raw.confidence)) : 0.75,
    is_xray_estimate_for_3dct: isTroch ? raw.is_xray_estimate_for_3dct !== false : false,
    ao_equivalent_code: raw.ao_equivalent_code || '',
    hierarchy: Array.isArray(raw.hierarchy) ? raw.hierarchy : [],
    findings: Array.isArray(raw.findings) ? raw.findings : [],
    differential_candidates: Array.isArray(raw.differential_candidates) ? raw.differential_candidates : [],
    clinical_notes: raw.clinical_notes || ''
  };
}

/**
 * Gemini API による画像解析
 */
async function callGeminiVision({ apiKey, model, images, clinicalHint }) {
  const parts = [
    {
      text:
        '以下のレントゲン写真を解析し、部位の自動判定および骨折分類（大腿骨転子部骨折のみ中野3D-CT分類、その他はAO/OTA 2018分類）をJSONで出力してください。' +
        (clinicalHint ? `\n補足情報: ${clinicalHint}` : '')
    }
  ];

  images.forEach((img, idx) => {
    const { mimeType, base64 } = stripDataUrlPrefix(img.processedUrl);
    parts.push({ text: `画像${idx + 1}（${img.label || (idx === 0 ? 'メイン像' : '追加方向')}）:` });
    parts.push({ inline_data: { mime_type: mimeType, data: base64 } });
  });

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model || 'gemini-2.5-flash'
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: ORTHO_SYSTEM_PROMPT }] },
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.15,
        responseMimeType: 'application/json'
      }
    })
  });

  if (!res.ok) {
    let errDetail = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      errDetail = errJson.error?.message || errDetail;
    } catch {}
    throw new Error(`Gemini APIエラー: ${errDetail}`);
  }

  const data = await res.json();
  const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
  if (!text) {
    throw new Error('Gemini APIから有効な解析結果が返されませんでした。');
  }
  return normalizeResult(safeParseJson(text));
}

/**
 * OpenAI API (GPT-4o / GPT-4.1) による画像解析
 */
async function callOpenAIVision({ apiKey, model, images, clinicalHint }) {
  const userContent = [
    {
      type: 'text',
      text:
        '以下のレントゲン写真を解析し、部位の自動判定および骨折分類（大腿骨転子部骨折のみ中野3D-CT分類、その他はAO/OTA 2018分類）を指定JSONスキーマで出力してください。' +
        (clinicalHint ? `\n補足情報: ${clinicalHint}` : '')
    }
  ];

  images.forEach((img, idx) => {
    userContent.push({
      type: 'text',
      text: `画像${idx + 1}（${img.label || (idx === 0 ? 'メイン像' : '追加方向')}）:`
    });
    userContent.push({
      type: 'image_url',
      image_url: { url: img.processedUrl, detail: 'high' }
    });
  });

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: model || 'gpt-4o',
      temperature: 0.15,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: ORTHO_SYSTEM_PROMPT },
        { role: 'user', content: userContent }
      ]
    })
  });

  if (!res.ok) {
    let errDetail = `HTTP ${res.status}`;
    try {
      const errJson = await res.json();
      errDetail = errJson.error?.message || errDetail;
    } catch {}
    throw new Error(`OpenAI APIエラー: ${errDetail}`);
  }

  const data = await res.json();
  const text = data.choices?.[0]?.message?.content || '';
  if (!text) {
    throw new Error('OpenAI APIから有効な解析結果が返されませんでした。');
  }
  return normalizeResult(safeParseJson(text));
}

/**
 * 統一エントリポイント：設定に応じて Gemini / OpenAI / Demo で解析実行
 */
export async function analyzeFractureImages({ images, settings, demoCase, clinicalHint = '' }) {
  if (settings.provider === 'demo' || !settings.apiKey?.trim()) {
    // Realistic brief delay for clinical pipeline UX
    await new Promise((r) => setTimeout(r, 950));
    if (demoCase) {
      return {
        ...demoCase.result,
        _meta: { provider: 'demo', model: 'デモ症例データ', analyzedAt: new Date().toISOString() }
      };
    }
    throw new Error(
      '現在「デモモード」またはAPIキー未設定です。撮影・アップロードした実画像を自動解析するには、「設定」タブから Gemini または OpenAI のAPIキーを設定してください。（キーなしで試す場合は下のサンプル症例をお選びください）'
    );
  }

  const processedImages = await Promise.all(
    images.map(async (img) => ({
      ...img,
      processedUrl: await processRadiographImage(img.dataUrl, {
        maxDim: 1280,
        rotation: img.rotation || 0,
        brightness: img.brightness || 100,
        contrast: img.contrast || 100
      })
    }))
  );

  let result;
  if (settings.provider === 'gemini') {
    result = await callGeminiVision({
      apiKey: settings.apiKey.trim(),
      model: settings.geminiModel || 'gemini-2.5-flash',
      images: processedImages,
      clinicalHint
    });
  } else if (settings.provider === 'openai') {
    result = await callOpenAIVision({
      apiKey: settings.apiKey.trim(),
      model: settings.openaiModel || 'gpt-4o',
      images: processedImages,
      clinicalHint
    });
  } else {
    throw new Error('未対応のAIプロバイダーが選択されています。');
  }

  return {
    ...result,
    _meta: {
      provider: settings.provider,
      model: settings.provider === 'gemini' ? settings.geminiModel : settings.openaiModel,
      analyzedAt: new Date().toISOString()
    }
  };
}

/**
 * APIキーの疎通確認
 */
export async function testApiConnection(settings) {
  const key = settings.apiKey?.trim();
  if (!key) {
    throw new Error('APIキーが入力されていません。');
  }

  if (settings.provider === 'gemini') {
    const model = settings.geminiModel || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: 'Respond with JSON: {"ok":true}' }] }],
        generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 20 }
      })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }
    return `Gemini (${model}) との接続を確認しました。`;
  }

  if (settings.provider === 'openai') {
    const model = settings.openaiModel || 'gpt-4o';
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`
      },
      body: JSON.stringify({
        model,
        max_tokens: 15,
        messages: [{ role: 'user', content: 'Reply OK' }]
      })
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error?.message || `HTTP ${res.status}`);
    }
    return `OpenAI (${model}) との接続を確認しました。`;
  }

  throw new Error('テスト対象のプロバイダーを選択してください。');
}

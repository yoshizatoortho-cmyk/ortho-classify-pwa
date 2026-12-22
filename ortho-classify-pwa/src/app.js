import {
  NAKANO_CLASSIFICATION,
  AO_REGIONS,
  DEMO_CASES,
  renderNakanoSchematicSvg
} from './data/classifications.js';
import {
  analyzeFractureImages,
  processRadiographImage,
  testApiConnection
} from './services/visionApi.js';

const STORAGE_KEYS = {
  SETTINGS: 'ortholens_settings_v1',
  HISTORY: 'ortholens_history_v1',
  THEME: 'ortholens_theme_v1'
};

const DEFAULT_SETTINGS = {
  provider: 'demo',
  apiKey: '',
  geminiModel: 'gemini-2.5-flash',
  openaiModel: 'gpt-4o'
};

// ---------------- State ----------------
const state = {
  activeTab: 'scan',
  refTab: 'nakano',
  refQuery: '',
  settings: loadJson(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS),
  history: loadJson(STORAGE_KEYS.HISTORY, []),
  images: [], // { label, dataUrl, rotation, brightness, contrast }
  activeSlot: 0,
  selectedDemoId: null,
  currentResult: null,
  cameraTargetSlot: 0,
  cameraStream: null,
  analyzing: false
};

// ---------------- DOM Helpers ----------------
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => Array.from(document.querySelectorAll(sel));

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function loadArray(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

state.history = loadArray(STORAGE_KEYS.HISTORY);

let toastTimer = null;
function showToast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ---------------- Theme ----------------
function initTheme() {
  const saved = localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  const icon = $('#theme-icon');
  if (theme === 'dark') {
    icon.innerHTML =
      '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>';
  } else {
    icon.innerHTML = '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }
}

// ---------------- Navigation ----------------
function switchTab(tabName) {
  state.activeTab = tabName;
  $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${tabName}`));
  $$('.tab-btn').forEach((b) => b.classList.toggle('active', b.dataset.tab === tabName));
  if (tabName === 'reference') renderReference();
  if (tabName === 'history') renderHistory();
  if (tabName === 'settings') syncSettingsUI();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateHeaderModeChip() {
  const chip = $('#header-mode-chip');
  const hasKey = Boolean(state.settings.apiKey?.trim());
  if (state.settings.provider === 'gemini' && hasKey) {
    chip.textContent = 'Gemini AI 連携';
    chip.classList.add('live');
  } else if (state.settings.provider === 'openai' && hasKey) {
    chip.textContent = 'OpenAI 連携';
    chip.classList.add('live');
  } else {
    chip.textContent = 'デモモード';
    chip.classList.remove('live');
  }
}

// ---------------- Sample Strip ----------------
function renderSampleStrip() {
  const container = $('#sample-strip');
  container.innerHTML = DEMO_CASES.map(
    (c) => `
      <button type="button" class="sample-card ${state.selectedDemoId === c.id ? 'selected' : ''}" data-demo-id="${c.id}">
        <div class="sample-thumb">
          <img src="${c.imageUrl}" alt="${escapeHtml(c.title)}" loading="lazy" />
          <span class="sample-badge ${c.badgeType === 'nakano' ? 'nakano' : ''}">${escapeHtml(c.badge)}</span>
        </div>
        <div class="sample-meta">
          <span class="sample-title">${escapeHtml(c.title)}</span>
          <span class="sample-sub">${escapeHtml(c.projection)}</span>
        </div>
      </button>
    `
  ).join('');

  container.querySelectorAll('.sample-card').forEach((btn) => {
    btn.addEventListener('click', () => loadDemoCase(btn.dataset.demoId));
  });
}

async function loadDemoCase(demoId) {
  const demo = DEMO_CASES.find((c) => c.id === demoId);
  if (!demo) return;
  state.selectedDemoId = demoId;
  state.images = [
    {
      label: '正面像',
      dataUrl: demo.imageUrl,
      rotation: 0,
      brightness: 100,
      contrast: 100
    }
  ];
  state.activeSlot = 0;
  state.currentResult = null;
  $('#clinical-hint-input').value = '';
  renderSampleStrip();
  renderCaptureStage();
  hideError();

  // Immediately run analysis for smooth demo experience
  await runAnalysis(demo);
}

// ---------------- Capture & Image Editing ----------------
function renderCaptureStage() {
  const emptyEl = $('#capture-empty');
  const previewEl = $('#capture-preview');

  if (state.images.length === 0) {
    emptyEl.style.display = 'flex';
    previewEl.style.display = 'none';
    return;
  }

  emptyEl.style.display = 'none';
  previewEl.style.display = 'flex';

  if (state.activeSlot >= state.images.length) {
    state.activeSlot = state.images.length - 1;
  }
  const active = state.images[state.activeSlot];

  const imgEl = $('#active-radiograph-img');
  imgEl.src = active.dataUrl;
  imgEl.style.transform = `rotate(${active.rotation}deg)`;
  imgEl.style.filter = `brightness(${active.brightness}%) contrast(${active.contrast}%)`;

  $('#slider-brightness').value = active.brightness;
  $('#slider-contrast').value = active.contrast;

  $('#slot-pills').innerHTML = state.images
    .map(
      (im, idx) => `
      <button type="button" class="slot-pill ${idx === state.activeSlot ? 'active' : ''}" data-slot="${idx}">
        ${idx === 0 ? '1枚目（正面）' : '2枚目（側面等）'}
      </button>
    `
    )
    .join('');

  $('#slot-pills').querySelectorAll('.slot-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeSlot = Number(btn.dataset.slot);
      renderCaptureStage();
    });
  });

  const canAddSecond = state.images.length < 2;
  $('#btn-add-second-camera').style.display = canAddSecond ? 'inline-flex' : 'none';
  $('#btn-add-second-file').style.display = canAddSecond ? 'inline-flex' : 'none';
}

function setCapturedImage(slotIndex, dataUrl) {
  state.selectedDemoId = null;
  state.currentResult = null;
  $('#result-container').style.display = 'none';
  hideError();

  const entry = {
    label: slotIndex === 0 ? 'メイン像' : '追加方向像',
    dataUrl,
    rotation: 0,
    brightness: 100,
    contrast: 100
  };
  if (slotIndex < state.images.length) {
    state.images[slotIndex] = entry;
  } else {
    state.images.push(entry);
  }
  state.activeSlot = Math.min(slotIndex, state.images.length - 1);
  renderSampleStrip();
  renderCaptureStage();
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('ファイル読み込みに失敗しました。'));
    reader.readAsDataURL(file);
  });
}

// ---------------- Live Camera Modal ----------------
async function openCamera(slotIndex) {
  state.cameraTargetSlot = slotIndex;
  $('#camera-slot-label').textContent =
    slotIndex === 0 ? 'レントゲン撮影（1枚目・正面）' : 'レントゲン撮影（2枚目・側面等）';

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    $('#input-camera-native').click();
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 1920 },
        height: { ideal: 1440 }
      },
      audio: false
    });
    state.cameraStream = stream;
    const video = $('#camera-video');
    video.srcObject = stream;
    await video.play();
    $('#camera-modal').classList.add('open');
    $('#camera-modal').setAttribute('aria-hidden', 'false');
  } catch {
    // Fallback cleanly to native smartphone camera input
    showToast('標準カメラから撮影します');
    $('#input-camera-native').click();
  }
}

function closeCamera() {
  if (state.cameraStream) {
    state.cameraStream.getTracks().forEach((t) => t.stop());
    state.cameraStream = null;
  }
  const video = $('#camera-video');
  video.srcObject = null;
  $('#camera-modal').classList.remove('open');
  $('#camera-modal').setAttribute('aria-hidden', 'true');
}

function captureFromLiveCamera() {
  const video = $('#camera-video');
  if (!video.videoWidth || !video.videoHeight) return;
  const canvas = document.createElement('canvas');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
  closeCamera();
  setCapturedImage(state.cameraTargetSlot, dataUrl);
  showToast('撮影しました。「自動判定」を押してください');
}

// ---------------- Analysis Pipeline ----------------
function showError(msg) {
  const box = $('#scan-error-box');
  box.textContent = msg;
  box.style.display = 'block';
}

function hideError() {
  $('#scan-error-box').style.display = 'none';
}

async function runAnalysis(explicitDemoCase = null) {
  if (state.images.length === 0 || state.analyzing) return;
  state.analyzing = true;
  hideError();
  $('#result-container').style.display = 'none';
  $('#analyzing-box').style.display = 'flex';
  $('#btn-analyze').disabled = true;

  const stepEl = $('#analyzing-step-text');
  stepEl.textContent = '1/2 解剖部位・左右・撮影方向を自動認識中...';
  const stepTimer = setTimeout(() => {
    stepEl.textContent = '2/2 骨折線を解析し AO / 中野3D-CT分類へルーティング中...';
  }, 450);

  try {
    const demoCase =
      explicitDemoCase ||
      (state.selectedDemoId ? DEMO_CASES.find((c) => c.id === state.selectedDemoId) : null);

    // If user is in demo mode with a demo case, use demo case; if user configured a real API key,
    // allow real API analysis even on sample images if they pressed the button manually (unless explicitDemoCase in demo mode).
    const useSettings =
      explicitDemoCase && (state.settings.provider === 'demo' || !state.settings.apiKey?.trim())
        ? { ...state.settings, provider: 'demo' }
        : state.settings;

    const result = await analyzeFractureImages({
      images: state.images,
      settings: useSettings,
      demoCase,
      clinicalHint: $('#clinical-hint-input').value.trim()
    });

    state.currentResult = {
      ...result,
      doctorMemo: '',
      overridden: false
    };
    renderResult();
    setTimeout(() => {
      $('#result-container').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 80);
  } catch (err) {
    showError(err.message || '解析中にエラーが発生しました。');
  } finally {
    clearTimeout(stepTimer);
    state.analyzing = false;
    $('#analyzing-box').style.display = 'none';
    $('#btn-analyze').disabled = false;
  }
}

// ---------------- Render Result ----------------
function getStabilityTagClass(stability = '') {
  if (stability.includes('高度不安定')) return 'danger';
  if (stability.includes('不安定')) return 'unstable';
  if (stability.includes('安定')) return 'stable';
  return '';
}

function renderResult() {
  const container = $('#result-container');
  const r = state.currentResult;
  if (!r) {
    container.style.display = 'none';
    return;
  }

  container.style.display = 'flex';

  const isNakano = r.classification_system === 'NAKANO_3DCT';
  const isFracture = r.status === 'fracture_detected';
  const bannerClass = !isFracture ? 'neutral' : isNakano ? 'nakano' : 'ao';
  const bannerText = !isFracture
    ? r.status === 'no_fracture'
      ? '明らかな骨折線なし（要臨床確認）'
      : '画質・撮影対象の確認が必要'
    : isNakano
    ? '大腿骨転子部骨折を検出 → 中野 3D-CT分類を自動適用'
    : 'AO/OTA 分類（2018年版）を適用';

  const nakanoDetail = isNakano
    ? NAKANO_CLASSIFICATION.find(
        (n) =>
          n.code.toLowerCase() === (r.primary_code || '').toLowerCase() ||
          (r.primary_code || '').toLowerCase().includes(n.shortLabel.toLowerCase().replace('i-', ''))
      ) || NAKANO_CLASSIFICATION[2]
    : null;

  const confPct = Math.round((r.confidence || 0) * 100);

  const nakanoSchematicHtml =
    isFracture && isNakano
      ? `
      <div class="nakano-visual-box">
        <div>${renderNakanoSchematicSvg(r.primary_code)}</div>
        <div>
          <div style="font-size:12px; font-weight:700; color:var(--text-primary); margin-bottom:5px;">
            想定される骨片構成（3D-CT 後面観イメージ）
          </div>
          <ul class="fragment-list">
            ${(nakanoDetail?.fragments || [])
              .map((f) => `<li>${escapeHtml(f)}</li>`)
              .join('')}
          </ul>
        </div>
      </div>
    `
      : '';

  const ctAdvisoryHtml =
    isFracture && isNakano && r.is_xray_estimate_for_3dct
      ? `
      <div class="callout-3dct">
        <strong>単純X線からの参考推定（3D-CT確認推奨）</strong>
        中野分類は本来3D-CT（特に後面像）に基づく分類です。単純X線では大転子後壁骨片やバナナ骨片の過小評価が生じやすいため、術前3D-CTで最終分類を確定してください。
      </div>
    `
      : '';

  const overrideControlHtml = isFracture
    ? isNakano
      ? `
        <select id="override-code-input" aria-label="中野分類を手動修正">
          ${NAKANO_CLASSIFICATION.map(
            (n) =>
              `<option value="${escapeHtml(n.code)}" ${
                n.code === r.primary_code ? 'selected' : ''
              }>${escapeHtml(n.code)}（${escapeHtml(n.stabilityLabel)}）</option>`
          ).join('')}
        </select>
      `
      : `
        <input id="override-code-input" type="text" value="${escapeHtml(
          r.primary_code
        )}" placeholder="AOコード修正（例: 2R3A3）" aria-label="AOコードを手動修正" />
      `
    : '';

  container.innerHTML = `
    <div class="result-hero">
      <div class="result-banner ${bannerClass}">
        <span>${escapeHtml(bannerText)}</span>
        ${r.overridden ? '<span style="font-size:11px; opacity:0.85;">医師修正済</span>' : ''}
      </div>

      <div class="result-body">
        <div class="result-top-row">
          <div>
            <div class="result-site">
              ${escapeHtml(r.laterality !== '不明' ? r.laterality + ' ' : '')}${escapeHtml(r.body_part_ja)} · ${escapeHtml(r.projection)}
            </div>
            <div class="result-code">${escapeHtml(r.primary_code)}</div>
            <p class="result-name">${escapeHtml(r.primary_name_ja)}</p>
          </div>
          <div class="confidence-box">
            <span class="confidence-val">${confPct}%</span>
            <span class="confidence-label">AI確信度</span>
          </div>
        </div>

        <div class="tag-row">
          ${
            r.stability
              ? `<span class="tag ${getStabilityTagClass(r.stability)}">${escapeHtml(r.stability)}</span>`
              : ''
          }
          ${
            isNakano && r.ao_equivalent_code
              ? `<span class="tag">AO参考: ${escapeHtml(r.ao_equivalent_code)}</span>`
              : ''
          }
          ${
            r._meta?.model
              ? `<span class="tag">${escapeHtml(r._meta.model)}</span>`
              : ''
          }
        </div>

        ${ctAdvisoryHtml}
        ${nakanoSchematicHtml}

        ${
          r.hierarchy?.length
            ? `
          <div class="hierarchy-list">
            ${r.hierarchy
              .map(
                (h) => `
              <div class="hierarchy-item">
                <span class="hierarchy-label">${escapeHtml(h.label)}</span>
                <span class="hierarchy-val">${escapeHtml(h.value)}</span>
              </div>
            `
              )
              .join('')}
          </div>
        `
            : ''
        }
      </div>
    </div>

    ${
      r.findings?.length
        ? `
      <div class="card">
        <div class="section-head">
          <h3 class="section-title">画像所見・判定根拠</h3>
        </div>
        <ul class="findings-list">
          ${r.findings.map((f) => `<li>${escapeHtml(f)}</li>`).join('')}
        </ul>
      </div>
    `
        : ''
    }

    ${
      r.differential_candidates?.length
        ? `
      <div class="card">
        <div class="section-head">
          <h3 class="section-title">鑑別候補（要確認パターン）</h3>
        </div>
        <div class="diff-list">
          ${r.differential_candidates
            .map(
              (d) => `
            <div class="diff-item">
              <span class="diff-code">${escapeHtml(d.code)}</span>
              <span>${escapeHtml(d.reason)}</span>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `
        : ''
    }

    ${
      r.clinical_notes
        ? `
      <div class="card">
        <div class="section-head">
          <h3 class="section-title">読影・治療計画上の参考ポイント</h3>
        </div>
        <p style="margin:0; font-size:13px; color:var(--text-secondary); line-height:1.65;">
          ${escapeHtml(r.clinical_notes)}
        </p>
      </div>
    `
        : ''
    }

    <div class="card">
      <div class="section-head">
        <h3 class="section-title">医師による確認・記録</h3>
        <span class="section-hint">カンファ・カルテ補助</span>
      </div>
      ${
        isFracture
          ? `
        <div class="override-row" style="margin-bottom:10px;">
          ${overrideControlHtml}
          <button id="btn-apply-override" class="btn btn-secondary btn-sm" type="button">分類を反映</button>
        </div>
      `
          : ''
      }
      <input
        id="doctor-memo-input"
        class="hint-input"
        type="text"
        value="${escapeHtml(r.doctorMemo || '')}"
        placeholder="匿名化メモ（例：術前CT予約済、CMN予定 ※個人名不可）"
        style="margin-bottom:10px;"
      />
      <div class="result-actions">
        <button id="btn-save-history" class="btn btn-primary btn-sm" type="button">履歴に保存</button>
        <button id="btn-copy-summary" class="btn btn-secondary btn-sm" type="button">所見をコピー</button>
      </div>
    </div>
  `;

  // Bind result interactions
  const overrideBtn = $('#btn-apply-override');
  if (overrideBtn) {
    overrideBtn.addEventListener('click', () => {
      const val = $('#override-code-input').value.trim();
      if (!val) return;
      r.primary_code = val;
      r.overridden = true;
      if (isNakano) {
        const match = NAKANO_CLASSIFICATION.find((n) => n.code === val);
        if (match) {
          r.primary_name_ja = `中野 3D-CT分類 ${match.code}（${match.stabilityLabel}）`;
          r.stability = match.stabilityLabel;
          r.ao_equivalent_code = match.aoEquivalent;
        }
      }
      renderResult();
      showToast(`分類を「${val}」に更新しました`);
    });
  }

  $('#doctor-memo-input').addEventListener('input', (e) => {
    r.doctorMemo = e.target.value;
  });

  $('#btn-save-history').addEventListener('click', saveCurrentToHistory);
  $('#btn-copy-summary').addEventListener('click', copyClinicalSummary);
}

function buildSummaryText(r) {
  const sysLabel =
    r.classification_system === 'NAKANO_3DCT'
      ? '中野 3D-CT分類' + (r.is_xray_estimate_for_3dct ? '（X線参考推定・要3D-CT確認）' : '')
      : 'AO/OTA分類';
  const lines = [
    `【骨折画像分類メモ｜OrthoLens】`,
    `部位：${r.laterality !== '不明' ? r.laterality + ' ' : ''}${r.body_part_ja}（${r.projection}）`,
    `分類体系：${sysLabel}`,
    `分類結果：${r.primary_code}${r.overridden ? '（医師修正）' : ''}`,
    r.primary_name_ja ? `詳細：${r.primary_name_ja}` : '',
    r.ao_equivalent_code && r.classification_system === 'NAKANO_3DCT'
      ? `参考AOコード：${r.ao_equivalent_code}`
      : '',
    r.stability ? `安定性：${r.stability}` : '',
    r.findings?.length ? `所見：\n` + r.findings.map((f) => `・${f}`).join('\n') : '',
    r.doctorMemo ? `メモ：${r.doctorMemo}` : ''
  ].filter(Boolean);
  return lines.join('\n');
}

async function copyClinicalSummary() {
  if (!state.currentResult) return;
  const text = buildSummaryText(state.currentResult);
  try {
    await navigator.clipboard.writeText(text);
    showToast('分類サマリーをクリップボードにコピーしました');
  } catch {
    showToast('コピーに失敗しました（ブラウザ権限を確認してください）');
  }
}

async function saveCurrentToHistory() {
  if (!state.currentResult || state.images.length === 0) return;
  const mainImg = state.images[0];
  let thumb = mainImg.dataUrl;
  try {
    thumb = await processRadiographImage(mainImg.dataUrl, {
      maxDim: 320,
      rotation: mainImg.rotation,
      brightness: mainImg.brightness,
      contrast: mainImg.contrast,
      quality: 0.72
    });
  } catch {}

  const record = {
    id: `case-${Date.now()}`,
    savedAt: new Date().toISOString(),
    thumbnail: thumb,
    result: structuredClone(state.currentResult)
  };
  state.history.unshift(record);
  if (state.history.length > 40) {
    state.history = state.history.slice(0, 40);
  }
  try {
    localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(state.history));
    showToast('履歴に保存しました');
  } catch {
    showToast('保存容量の上限です。古い履歴を削除してください');
  }
}

// ---------------- Reference View ----------------
function renderReference() {
  const list = $('#ref-content-list');
  const q = state.refQuery.trim().toLowerCase();

  $('#ref-tab-nakano').classList.toggle('active', state.refTab === 'nakano');
  $('#ref-tab-ao').classList.toggle('active', state.refTab === 'ao');

  if (state.refTab === 'nakano') {
    const items = NAKANO_CLASSIFICATION.filter(
      (n) =>
        !q ||
        n.code.toLowerCase().includes(q) ||
        n.summary.toLowerCase().includes(q) ||
        n.stabilityLabel.toLowerCase().includes(q) ||
        n.surgicalNotes.toLowerCase().includes(q) ||
        n.aoEquivalent.toLowerCase().includes(q)
    );

    if (!items.length) {
      list.innerHTML = '<div class="empty-state">該当する分類が見つかりません</div>';
      return;
    }

    list.innerHTML = items
      .map(
        (n) => `
      <article class="nakano-ref-card">
        <div class="nakano-ref-top">
          <div>${renderNakanoSchematicSvg(n.code)}</div>
          <div>
            <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
              <span style="font-family:var(--font-mono); font-weight:700; font-size:15px;">${escapeHtml(n.code)}</span>
              <span class="tag ${getStabilityTagClass(n.stabilityLabel)}">${escapeHtml(n.stabilityLabel)}</span>
            </div>
            <div style="font-size:11.5px; color:var(--text-muted); margin:3px 0 6px;">
              ${escapeHtml(n.group)} · ${escapeHtml(n.aoEquivalent)}相当
            </div>
            <p style="margin:0; font-size:12.5px; color:var(--text-primary); line-height:1.55;">
              ${escapeHtml(n.summary)}
            </p>
          </div>
        </div>
        <div style="font-size:12px; color:var(--text-secondary); padding-top:8px; border-top:1px solid var(--border); line-height:1.6;">
          <strong>単純X線での着眼点：</strong>${escapeHtml(n.xrayTips)}<br/>
          <strong>治療上のポイント：</strong>${escapeHtml(n.surgicalNotes)}
        </div>
      </article>
    `
      )
      .join('');
    return;
  }

  // AO/OTA Reference
  const regions = AO_REGIONS.filter(
    (r) =>
      !q ||
      r.code.toLowerCase().includes(q) ||
      r.name.toLowerCase().includes(q) ||
      r.en.toLowerCase().includes(q) ||
      r.types.some(
        (t) =>
          t.code.toLowerCase().includes(q) ||
          t.label.toLowerCase().includes(q) ||
          t.desc.toLowerCase().includes(q)
      )
  );

  if (!regions.length) {
    list.innerHTML = '<div class="empty-state">該当するAO部位・コードが見つかりません</div>';
    return;
  }

  list.innerHTML = regions
    .map(
      (r) => `
    <article class="ao-card">
      <div class="ao-header">
        <span class="ao-code-badge ${r.routesToNakano ? 'nakano' : ''}">${escapeHtml(r.code)}</span>
        <div>
          <div style="font-weight:700; font-size:14px;">${escapeHtml(r.name)}</div>
          <div style="font-size:11.5px; color:var(--text-muted);">${escapeHtml(r.en)} · ${escapeHtml(r.category)}</div>
        </div>
      </div>
      ${r.types
        .map(
          (t) => `
        <div class="ao-type-row">
          <span class="ao-type-code">${escapeHtml(t.code)}</span>
          <strong>${escapeHtml(t.label)}</strong>
          <div style="color:var(--text-secondary); margin-top:2px;">${escapeHtml(t.desc)}</div>
        </div>
      `
        )
        .join('')}
    </article>
  `
    )
    .join('');
}

// ---------------- History View ----------------
function renderHistory() {
  $('#history-count').textContent = `${state.history.length}件`;
  const list = $('#history-list');

  if (state.history.length === 0) {
    list.innerHTML =
      '<div class="empty-state">保存された判定履歴はまだありません。<br/>「撮影・判定」タブで結果を保存するとここに表示されます。</div>';
    return;
  }

  list.innerHTML = state.history
    .map((item) => {
      const r = item.result;
      const isNakano = r.classification_system === 'NAKANO_3DCT';
      const dateStr = new Date(item.savedAt).toLocaleString('ja-JP', {
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      });
      return `
      <div class="history-item" data-history-id="${item.id}">
        <img class="history-thumb" src="${item.thumbnail}" alt="保存サムネイル" />
        <div class="history-info">
          <div style="display:flex; align-items:center; gap:6px; margin-bottom:2px;">
            <span class="rule-pill ${isNakano ? 'nakano' : 'ao'}" style="font-size:10px;">
              ${isNakano ? '中野3DCT' : 'AO/OTA'}
            </span>
            <span class="history-code">${escapeHtml(r.primary_code)}</span>
          </div>
          <div class="history-sub">
            ${escapeHtml(r.laterality !== '不明' ? r.laterality + ' ' : '')}${escapeHtml(r.body_part_ja)}
            ${r.doctorMemo ? ' · ' + escapeHtml(r.doctorMemo) : ''}
          </div>
          <div class="history-date">${dateStr}</div>
        </div>
        <button class="icon-btn btn-del-history" data-del-id="${item.id}" type="button" aria-label="削除" title="削除">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
          </svg>
        </button>
      </div>
    `;
    })
    .join('');

  list.querySelectorAll('.history-item').forEach((el) => {
    el.addEventListener('click', (e) => {
      if (e.target.closest('.btn-del-history')) return;
      const found = state.history.find((h) => h.id === el.dataset.historyId);
      if (!found) return;
      state.images = [
        { label: '保存画像', dataUrl: found.thumbnail, rotation: 0, brightness: 100, contrast: 100 }
      ];
      state.activeSlot = 0;
      state.selectedDemoId = null;
      state.currentResult = structuredClone(found.result);
      renderCaptureStage();
      renderResult();
      switchTab('scan');
      showToast('履歴から症例を読み込みました');
    });
  });

  list.querySelectorAll('.btn-del-history').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      state.history = state.history.filter((h) => h.id !== btn.dataset.delId);
      localStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(state.history));
      renderHistory();
      showToast('履歴を削除しました');
    });
  });
}

// ---------------- Settings View ----------------
function syncSettingsUI() {
  const s = state.settings;
  $('#setting-provider').value = s.provider;
  $('#setting-gemini-model').value = s.geminiModel || 'gemini-2.5-flash';
  $('#setting-openai-model').value = s.openaiModel || 'gpt-4o';
  $('#setting-api-key').value = s.apiKey || '';
  toggleSettingsFields();
}

function toggleSettingsFields() {
  const p = $('#setting-provider').value;
  $('#gemini-model-field').style.display = p === 'gemini' ? 'flex' : 'none';
  $('#openai-model-field').style.display = p === 'openai' ? 'flex' : 'none';
  $('#api-key-field').style.display = p === 'demo' ? 'none' : 'flex';
  $('#btn-test-api').style.display = p === 'demo' ? 'none' : 'inline-flex';
}

function saveSettingsFromUI() {
  state.settings = {
    provider: $('#setting-provider').value,
    geminiModel: $('#setting-gemini-model').value,
    openaiModel: $('#setting-openai-model').value,
    apiKey: $('#setting-api-key').value.trim()
  };
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(state.settings));
  updateHeaderModeChip();
  showToast('設定を保存しました');
}

// ---------------- Event Wiring ----------------
function bindEvents() {
  // Bottom tabs
  $$('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  $('#header-mode-chip').addEventListener('click', () => switchTab('settings'));
  $('#theme-toggle-btn').addEventListener('click', () => {
    const cur = document.documentElement.getAttribute('data-theme');
    applyTheme(cur === 'dark' ? 'light' : 'dark');
  });

  // Camera & file selection
  $('#btn-open-camera').addEventListener('click', () => openCamera(0));
  $('#btn-pick-file').addEventListener('click', () => {
    state.cameraTargetSlot = 0;
    $('#input-file-gallery').click();
  });
  $('#btn-add-second-camera').addEventListener('click', () => openCamera(1));
  $('#btn-add-second-file').addEventListener('click', () => {
    state.cameraTargetSlot = 1;
    $('#input-file-gallery').click();
  });

  $('#input-camera-native').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setCapturedImage(state.cameraTargetSlot, url);
    e.target.value = '';
  });

  $('#input-file-gallery').addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = await readFileAsDataUrl(file);
    setCapturedImage(state.cameraTargetSlot, url);
    e.target.value = '';
  });

  // Live Camera modal controls
  $('#btn-close-camera').addEventListener('click', closeCamera);
  $('#btn-shutter').addEventListener('click', captureFromLiveCamera);
  $('#btn-fallback-native-camera').addEventListener('click', () => {
    closeCamera();
    $('#input-camera-native').click();
  });
  $('#btn-camera-pick').addEventListener('click', () => {
    closeCamera();
    $('#input-file-gallery').click();
  });

  // Radiograph adjustments
  $('#slider-brightness').addEventListener('input', (e) => {
    if (!state.images[state.activeSlot]) return;
    state.images[state.activeSlot].brightness = Number(e.target.value);
    renderCaptureStage();
  });

  $('#slider-contrast').addEventListener('input', (e) => {
    if (!state.images[state.activeSlot]) return;
    state.images[state.activeSlot].contrast = Number(e.target.value);
    renderCaptureStage();
  });

  $('#btn-rotate-img').addEventListener('click', () => {
    if (!state.images[state.activeSlot]) return;
    state.images[state.activeSlot].rotation = (state.images[state.activeSlot].rotation + 90) % 360;
    renderCaptureStage();
  });

  $('#btn-reset-img').addEventListener('click', () => {
    const img = state.images[state.activeSlot];
    if (!img) return;
    img.rotation = 0;
    img.brightness = 100;
    img.contrast = 100;
    renderCaptureStage();
  });

  $('#btn-remove-slot').addEventListener('click', () => {
    state.images.splice(state.activeSlot, 1);
    state.activeSlot = Math.max(0, state.activeSlot - 1);
    state.selectedDemoId = null;
    state.currentResult = null;
    $('#result-container').style.display = 'none';
    hideError();
    renderSampleStrip();
    renderCaptureStage();
  });

  $('#btn-analyze').addEventListener('click', () => runAnalysis(null));

  // Reference view controls
  $('#ref-tab-nakano').addEventListener('click', () => {
    state.refTab = 'nakano';
    renderReference();
  });
  $('#ref-tab-ao').addEventListener('click', () => {
    state.refTab = 'ao';
    renderReference();
  });
  $('#ref-search-input').addEventListener('input', (e) => {
    state.refQuery = e.target.value;
    renderReference();
  });

  // History view controls
  $('#btn-export-history').addEventListener('click', () => {
    if (!state.history.length) {
      showToast('エクスポートする履歴がありません');
      return;
    }
    const payload = JSON.stringify(
      state.history.map(({ id, savedAt, result }) => ({ id, savedAt, result })),
      null,
      2
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ortholens-history-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('履歴JSONをダウンロードしました');
  });

  $('#btn-clear-history').addEventListener('click', () => {
    if (!state.history.length) return;
    if (!confirm('保存されている履歴をすべて削除しますか？')) return;
    state.history = [];
    localStorage.removeItem(STORAGE_KEYS.HISTORY);
    renderHistory();
    showToast('履歴をすべて削除しました');
  });

  // Settings controls
  $('#setting-provider').addEventListener('change', toggleSettingsFields);
  $('#btn-toggle-key-vis').addEventListener('click', () => {
    const inp = $('#setting-api-key');
    const isPw = inp.type === 'password';
    inp.type = isPw ? 'text' : 'password';
    $('#btn-toggle-key-vis').textContent = isPw ? '隠す' : '表示';
  });
  $('#btn-save-settings').addEventListener('click', saveSettingsFromUI);
  $('#btn-test-api').addEventListener('click', async () => {
    saveSettingsFromUI();
    const msgEl = $('#settings-status-msg');
    msgEl.style.display = 'block';
    msgEl.style.color = 'var(--text-secondary)';
    msgEl.textContent = 'API接続をテスト中...';
    try {
      const okMsg = await testApiConnection(state.settings);
      msgEl.style.color = 'var(--status-stable)';
      msgEl.textContent = `✓ ${okMsg}`;
    } catch (err) {
      msgEl.style.color = 'var(--status-danger)';
      msgEl.textContent = `✕ 接続エラー: ${err.message}`;
    }
  });
}

// ---------------- Init ----------------
function init() {
  initTheme();
  updateHeaderModeChip();
  renderSampleStrip();
  renderCaptureStage();
  bindEvents();

  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
  }
}

init();

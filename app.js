"use strict";

const app = document.getElementById("app");
const statusPill = document.getElementById("statusPill");
const homeButton = document.getElementById("homeButton");

const FALLBACK_COUNTRIES = [
  ["日本","Japan","JP","East Asia"],["アメリカ合衆国","United States","US","North America"],
  ["イギリス","United Kingdom","GB","Europe"],["フランス","France","FR","Europe"],
  ["ドイツ","Germany","DE","Europe"],["イタリア","Italy","IT","Europe"],
  ["スペイン","Spain","ES","Europe"],["ポルトガル","Portugal","PT","Europe"],
  ["オランダ","Netherlands","NL","Europe"],["ベルギー","Belgium","BE","Europe"],
  ["スイス","Switzerland","CH","Europe"],["オーストリア","Austria","AT","Europe"],
  ["チェコ","Czech Republic","CZ","Europe"],["ポーランド","Poland","PL","Europe"],
  ["ギリシャ","Greece","GR","Europe"],["デンマーク","Denmark","DK","Europe"],
  ["ノルウェー","Norway","NO","Europe"],["スウェーデン","Sweden","SE","Europe"],
  ["フィンランド","Finland","FI","Europe"],["アイスランド","Iceland","IS","Europe"],
  ["アイルランド","Ireland","IE","Europe"],["ロシア","Russia","RU","Europe"],
  ["ウクライナ","Ukraine","UA","Europe"],["トルコ","Turkey","TR","Asia"],
  ["中国","China","CN","East Asia"],["大韓民国","South Korea","KR","East Asia"],
  ["北朝鮮","North Korea","KP","East Asia"],["台湾","Taiwan","TW","East Asia"],
  ["モンゴル","Mongolia","MN","East Asia"],["インド","India","IN","South Asia"],
  ["パキスタン","Pakistan","PK","South Asia"],["バングラデシュ","Bangladesh","BD","South Asia"],
  ["ネパール","Nepal","NP","South Asia"],["スリランカ","Sri Lanka","LK","South Asia"],
  ["タイ","Thailand","TH","Southeast Asia"],["ベトナム","Vietnam","VN","Southeast Asia"],
  ["カンボジア","Cambodia","KH","Southeast Asia"],["ラオス","Laos","LA","Southeast Asia"],
  ["ミャンマー","Myanmar","MM","Southeast Asia"],["マレーシア","Malaysia","MY","Southeast Asia"],
  ["シンガポール","Singapore","SG","Southeast Asia"],["インドネシア","Indonesia","ID","Southeast Asia"],
  ["フィリピン","Philippines","PH","Southeast Asia"],["ブルネイ","Brunei","BN","Southeast Asia"],
  ["オーストラリア","Australia","AU","Oceania"],["ニュージーランド","New Zealand","NZ","Oceania"],
  ["フィジー","Fiji","FJ","Oceania"],["パプアニューギニア","Papua New Guinea","PG","Oceania"],
  ["カナダ","Canada","CA","North America"],["メキシコ","Mexico","MX","North America"],
  ["ブラジル","Brazil","BR","South America"],["アルゼンチン","Argentina","AR","South America"],
  ["チリ","Chile","CL","South America"],["ペルー","Peru","PE","South America"],
  ["コロンビア","Colombia","CO","South America"],["ベネズエラ","Venezuela","VE","South America"],
  ["ウルグアイ","Uruguay","UY","South America"],["エクアドル","Ecuador","EC","South America"],
  ["ボリビア","Bolivia","BO","South America"],["エジプト","Egypt","EG","Africa"],
  ["モロッコ","Morocco","MA","Africa"],["アルジェリア","Algeria","DZ","Africa"],
  ["チュニジア","Tunisia","TN","Africa"],["リビア","Libya","LY","Africa"],
  ["ナイジェリア","Nigeria","NG","Africa"],["ガーナ","Ghana","GH","Africa"],
  ["ケニア","Kenya","KE","Africa"],["タンザニア","Tanzania","TZ","Africa"],
  ["エチオピア","Ethiopia","ET","Africa"],["南アフリカ共和国","South Africa","ZA","Africa"],
  ["サウジアラビア","Saudi Arabia","SA","Middle East"],["アラブ首長国連邦","United Arab Emirates","AE","Middle East"],
  ["イスラエル","Israel","IL","Middle East"],["ヨルダン","Jordan","JO","Middle East"],
  ["カタール","Qatar","QA","Middle East"],["イラン","Iran","IR","Middle East"],
  ["イラク","Iraq","IQ","Middle East"]
];

const COUNTRY_ALIASES = {
  JP: ["にっぽん", "にほん"],
  US: ["アメリカ", "米国", "米", "USA", "U.S.A.", "United States of America"],
  GB: ["英国", "UK", "U.K.", "Great Britain", "Britain"],
  KR: ["韓国", "South Korea", "Republic of Korea"],
  KP: ["朝鮮", "北朝鮮", "DPRK", "Democratic People's Republic of Korea"],
  CN: ["中華人民共和国", "PRC"],
  TW: ["中華民国", "Republic of China"],
  RU: ["ロシア連邦", "Russian Federation"],
  CZ: ["チェコ共和国", "Czechia"],
  NL: ["オランダ", "Holland"],
  CH: ["スイス連邦"],
  TR: ["トルコ共和国", "Türkiye", "Turkiye"],
  VN: ["越南"],
  MM: ["ビルマ", "Burma"],
  LA: ["ラオス人民民主共和国"],
  BO: ["ボリビア多民族国"],
  TZ: ["タンザニア連合共和国"],
  AE: ["UAE", "アラブ首長国連邦"],
  IR: ["イラン・イスラム共和国"],
  ZA: ["南アフリカ"],
  EG: ["エジプト・アラブ共和国"],
  CI: ["コートジボワール", "Ivory Coast"],
  MK: ["マケドニア", "North Macedonia"],
  MD: ["モルドバ", "Moldova"],
  GR: ["ギリシャ", "Hellas"],
  SK: ["スロバキア共和国"],
  IS: ["アイスランド共和国"]
};

let countries = [];
let state = {
  mode: null,
  questions: [],
  index: 0,
  answers: [],
  flashCount: 10,
  flashDuration: 0.5,
  flashSequence: [],
  flashTimer: null,
  loadingRetry: null
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function normalizeName(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .replace(/[\s　・、,.'"\-‐‑‒–—()[\]{}]/g, "")
    .toLowerCase();
}

function getAliases(code, aliases) {
  return [...new Set([...aliases, ...(COUNTRY_ALIASES[code.toUpperCase()] || [])])];
}

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function uniqueByCode(items) {
  const seen = new Set();
  return items.filter((item) => {
    const code = item.code.toUpperCase();
    if (seen.has(code)) return false;
    seen.add(code);
    return true;
  });
}

function makeFallbackCountries() {
  return FALLBACK_COUNTRIES.map(([jp, english, code, region]) => ({
    jp,
    english,
    code,
    region,
    flagUrl: `https://flagcdn.com/w320/${code.toLowerCase()}.png`,
    aliases: getAliases(code, [jp, english])
  }));
}

async function fetchCountries() {
  const endpoint = "https://restcountries.com/v3.1/all?fields=name,cca2,region,subregion,flags,translations";
  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`国旗データの取得に失敗しました（HTTP ${response.status}）`);
  const data = await response.json();
  const mapped = data
    .filter((item) => item.cca2 && item.flags && (item.flags.png || item.flags.svg))
    .map((item) => {
      const jp = item.translations?.jpn?.common || item.translations?.jpn?.official || item.name?.common;
      const english = item.name?.common || jp;
      const official = item.name?.official || "";
      const aliases = getAliases(item.cca2, [jp, english, official, item.translations?.jpn?.official]
        .filter(Boolean));
      return {
        jp: jp || english,
        english,
        code: item.cca2,
        region: item.region || item.subregion || "Other",
        flagUrl: item.flags.png || item.flags.svg,
        aliases
      };
    });
  return uniqueByCode(mapped);
}

function setStatus(text) {
  statusPill.textContent = text;
  statusPill.hidden = !text;
}

function renderLoading(message = "国旗データを準備しています...") {
  app.innerHTML = `
    <section class="panel loading">
      <div class="spinner"></div>
      <p>${escapeHtml(message)}</p>
    </section>`;
}

function showError(message, retryAction) {
  const template = document.getElementById("errorTemplate");
  const fragment = template.content.cloneNode(true);
  fragment.getElementById("errorMessage").textContent = message;
  fragment.querySelector("[data-action='retry']").addEventListener("click", () => retryAction());
  app.replaceChildren(fragment);
  setStatus("");
}

async function ensureCountries() {
  if (countries.length) return;
  renderLoading();
  try {
    countries = await fetchCountries();
  } catch (error) {
    console.warn(error);
    countries = makeFallbackCountries();
  }
  if (!countries.length) {
    showError("国旗データを取得できませんでした。インターネット接続を確認してください。", ensureCountries);
  }
}

function renderTitle() {
  clearFlashTimer();
  state.mode = null;
  setStatus("");
  app.innerHTML = `
    <section class="panel title-panel">
      <div>
        <div class="eyebrow">Flag Learning Game</div>
        <h1><span>WORLD</span><br>FLAGS</h1>
        <p class="subtitle">世界の国旗を見て、国名を覚えよう。<br>選択式・入力式・フラッシュ暗記で学べます。</p>
        <button class="button primary large" type="button" data-action="modes">ゲームを始める</button>
      </div>
    </section>`;
  app.querySelector("[data-action='modes']").addEventListener("click", renderModeSelect);
}

function renderModeSelect() {
  clearFlashTimer();
  setStatus("");
  app.innerHTML = `
    <section class="panel">
      <div class="eyebrow">Mode Select</div>
      <h2>モードを選ぶ</h2>
      <div class="mode-grid">
        <button class="mode-card" type="button" data-mode="choice">
          <span class="mode-number">1</span>
          <h3>通常・選択式</h3>
          <p>4つの選択肢から国名を選ぶ、定番の学習モードです。</p>
          <span class="mode-tag">10問を出題</span>
        </button>
        <button class="mode-card" type="button" data-mode="input">
          <span class="mode-number">2</span>
          <h3>通常・入力式</h3>
          <p>国名を自分で入力します。Enterキーでも回答できます。</p>
          <span class="mode-tag">10問を出題</span>
        </button>
        <button class="mode-card" type="button" data-mode="flash">
          <span class="mode-number">3</span>
          <h3>FLASH FLAGS</h3>
          <p>短時間で国旗を連続表示。すべて見終わったらまとめて回答します。</p>
          <span class="mode-tag">枚数・時間を設定</span>
        </button>
      </div>
    </section>`;
  app.querySelectorAll("[data-mode]").forEach((button) => {
    button.addEventListener("click", () => selectMode(button.dataset.mode));
  });
}

async function selectMode(mode) {
  await ensureCountries();
  if (!countries.length) return;
  if (mode === "choice" || mode === "input") {
    startNormalGame(mode);
  } else {
    renderFlashSettings();
  }
}

function preloadFlags(items) {
  return Promise.all(items.map((item) => new Promise((resolve) => {
    const image = new Image();
    image.onload = () => resolve(true);
    image.onerror = () => resolve(false);
    image.src = item.flagUrl;
  })));
}

async function startNormalGame(mode) {
  renderLoading("国旗を読み込んでいます...");
  const pool = uniqueByCode(countries);
  if (pool.length < 10) {
    showError(`通常モードには最低10か国必要です。現在の取得数は${pool.length}か国です。`, () => renderModeSelect());
    return;
  }
  const selected = shuffle(pool).slice(0, 10);
  const loaded = await preloadFlags(selected);
  const valid = selected.filter((_, index) => loaded[index]);
  if (valid.length < 10) {
    showError("一部の国旗画像を読み込めませんでした。通信環境を確認して再試行してください。", () => startNormalGame(mode));
    return;
  }
  state = { ...state, mode, questions: valid, index: 0, answers: [] };
  setStatus(mode === "choice" ? "選択式" : "入力式");
  renderNormalQuestion();
}

function renderNormalQuestion() {
  const question = state.questions[state.index];
  const progress = ((state.index + 1) / state.questions.length) * 100;
  app.innerHTML = `
    <section class="panel game-panel">
      <div class="game-header">
        <strong>問題 ${state.index + 1} / ${state.questions.length}</strong>
        <div class="progress-track" aria-label="進行状況">
          <div class="progress-bar" style="width:${progress}%"></div>
        </div>
      </div>
      <div class="flag-stage">
        <img class="flag-image" src="${escapeHtml(question.flagUrl)}" alt="国旗">
      </div>
      <div id="answerArea"></div>
    </section>`;
  if (state.mode === "choice") renderChoiceAnswers(question);
  else renderInputAnswer(question);
}

function renderChoiceAnswers(question) {
  const distractors = shuffle(countries.filter((item) => item.code !== question.code)).slice(0, 3);
  const choices = shuffle([question, ...distractors]);
  const answerArea = document.getElementById("answerArea");
  answerArea.innerHTML = `
    <div class="choices">
      ${choices.map((item) => `<button class="choice" type="button" data-code="${escapeHtml(item.code)}">${escapeHtml(item.jp)}</button>`).join("")}
    </div>
    <div class="feedback" id="feedback" hidden></div>`;
  answerArea.querySelectorAll(".choice").forEach((button) => {
    button.addEventListener("click", () => answerChoice(button, question));
  });
}

function answerChoice(button, question) {
  if (button.disabled) return;
  const correct = button.dataset.code === question.code;
  document.querySelectorAll(".choice").forEach((choice) => {
    choice.disabled = true;
    if (choice.dataset.code === question.code) choice.classList.add("correct");
  });
  if (!correct) button.classList.add("wrong");
  const feedback = document.getElementById("feedback");
  feedback.hidden = false;
  feedback.className = `feedback ${correct ? "correct" : "wrong"}`;
  feedback.innerHTML = `${correct ? "正解！" : "不正解"}　正解：<strong>${escapeHtml(question.jp)}</strong>`;
  state.answers.push({
    question,
    input: correct ? question.jp : button.textContent,
    correct
  });
  const nextButton = document.createElement("button");
  nextButton.className = "button primary";
  nextButton.type = "button";
  nextButton.textContent = state.index + 1 === state.questions.length ? "結果を見る" : "次の問題";
  nextButton.style.marginTop = "12px";
  nextButton.addEventListener("click", nextNormalQuestion);
  feedback.appendChild(nextButton);
}

function renderInputAnswer(question) {
  const answerArea = document.getElementById("answerArea");
  answerArea.innerHTML = `
    <form class="answer-form" id="answerForm">
      <input class="text-input" id="countryInput" type="text" autocomplete="off" placeholder="国名を入力" aria-label="国名">
      <button class="button primary" type="submit">回答する</button>
    </form>
    <div class="feedback" id="feedback" hidden></div>`;
  const input = document.getElementById("countryInput");
  input.focus();
  document.getElementById("answerForm").addEventListener("submit", (event) => {
    event.preventDefault();
    answerInput(input.value, question);
  });
}

function answerInput(value, question) {
  const input = document.getElementById("countryInput");
  if (document.querySelector("#answerForm button").disabled) return;
  const cleaned = normalizeName(value);
  if (!cleaned) {
    input.setCustomValidity("国名を入力してください");
    input.reportValidity();
    input.setCustomValidity("");
    return;
  }
  const correct = question.aliases.some((alias) => normalizeName(alias) === cleaned);
  document.querySelector("#answerForm button").disabled = true;
  input.disabled = true;
  const feedback = document.getElementById("feedback");
  feedback.hidden = false;
  feedback.className = `feedback ${correct ? "correct" : "wrong"}`;
  feedback.innerHTML = `${correct ? "正解！" : "不正解"}　正解：<strong>${escapeHtml(question.jp)}</strong>`;
  state.answers.push({ question, input: value.trim(), correct });
  const nextButton = document.createElement("button");
  nextButton.className = "button primary";
  nextButton.type = "button";
  nextButton.textContent = state.index + 1 === state.questions.length ? "結果を見る" : "次の問題";
  nextButton.style.marginTop = "12px";
  nextButton.addEventListener("click", nextNormalQuestion);
  feedback.appendChild(nextButton);
}

function nextNormalQuestion() {
  state.index += 1;
  if (state.index >= state.questions.length) {
    renderResult();
  } else {
    renderNormalQuestion();
  }
}

function renderFlashSettings() {
  setStatus("FLASH FLAGS");
  app.innerHTML = `
    <section class="panel settings-panel">
      <div class="settings-header">
        <div>
          <div class="eyebrow">FLASH FLAGS</div>
          <h2>表示設定</h2>
          <p>国旗を短時間で連続表示します。</p>
        </div>
      </div>
      <div class="setting-row">
        <div class="setting-label">
          <strong>出題数</strong>
          <span class="setting-value"><span id="countValue">${state.flashCount}</span>か国</span>
        </div>
        <input id="countRange" type="range" min="5" max="30" step="1" value="${state.flashCount}">
        <div class="range-scale"><span>5か国</span><span>30か国</span></div>
      </div>
      <div class="setting-row">
        <div class="setting-label">
          <strong>1枚あたりの表示時間</strong>
          <span class="setting-value"><span id="durationValue">${state.flashDuration.toFixed(1)}</span>秒</span>
        </div>
        <input id="durationRange" type="range" min="0.1" max="1.5" step="0.1" value="${state.flashDuration}">
        <div class="range-scale"><span>0.1秒</span><span>1.5秒</span></div>
      </div>
      <div class="settings-actions">
        <button class="button" type="button" data-action="back">戻る</button>
        <button class="button primary" type="button" data-action="start">フラッシュ開始</button>
      </div>
    </section>`;
  const countRange = document.getElementById("countRange");
  const durationRange = document.getElementById("durationRange");
  countRange.addEventListener("input", () => {
    document.getElementById("countValue").textContent = countRange.value;
  });
  durationRange.addEventListener("input", () => {
    document.getElementById("durationValue").textContent = Number(durationRange.value).toFixed(1);
  });
  app.querySelector("[data-action='back']").addEventListener("click", renderModeSelect);
  app.querySelector("[data-action='start']").addEventListener("click", startFlash);
}

async function startFlash() {
  const count = Number(document.getElementById("countRange").value);
  const duration = Number(document.getElementById("durationRange").value);
  if (!Number.isInteger(count) || count < 5 || count > 30 || !Number.isFinite(duration) || duration < 0.1 || duration > 1.5) {
    showError("設定値が正しくありません。出題数は5～30、表示時間は0.1～1.5秒で設定してください。", renderFlashSettings);
    return;
  }
  state.flashCount = count;
  state.flashDuration = duration;
  if (countries.length < count) {
    showError(`出題可能な国の数が不足しています（必要：${count}か国、取得：${countries.length}か国）`, renderFlashSettings);
    return;
  }
  renderLoading("国旗を読み込んでいます...");
  const sequence = shuffle(uniqueByCode(countries)).slice(0, count);
  const loaded = await preloadFlags(sequence);
  const validSequence = sequence.filter((_, index) => loaded[index]);
  if (validSequence.length !== count) {
    showError("一部の国旗画像を読み込めませんでした。通信環境を確認して再試行してください。", startFlash);
    return;
  }
  state.mode = "flash";
  state.flashSequence = validSequence;
  state.answers = [];
  setStatus(`表示中 1/${count}`);
  renderFlashFrame(0);
}

function clearFlashTimer() {
  if (state.flashTimer) {
    window.clearTimeout(state.flashTimer);
    state.flashTimer = null;
  }
}

function renderFlashFrame(index) {
  const count = state.flashSequence.length;
  if (index >= count) {
    renderFlashAnswers();
    return;
  }
  const question = state.flashSequence[index];
  app.innerHTML = `
    <section class="panel flash-stage">
      <span class="flash-count">${index + 1} / ${count}</span>
      <img class="flag-image" src="${escapeHtml(question.flagUrl)}" alt="">
    </section>`;
  setStatus(`表示中 ${index + 1}/${count}`);
  clearFlashTimer();
  state.flashTimer = window.setTimeout(() => renderFlashFrame(index + 1), state.flashDuration * 1000);
}

function renderFlashAnswers() {
  clearFlashTimer();
  setStatus("回答入力");
  const count = state.flashSequence.length;
  app.innerHTML = `
    <section class="panel flash-answer-panel">
      <div class="eyebrow">FLASH FLAGS</div>
      <h2>表示された国旗を回答</h2>
      <p>出題順に国名を入力してください。未回答は不正解になります。</p>
      <form id="flashForm">
        <div class="flash-answer-grid">
          ${state.flashSequence.map((_, index) => `
            <label class="answer-row">
              <span class="answer-number">${index + 1}</span>
              <input class="text-input flash-input" type="text" autocomplete="off" aria-label="${index + 1}番目の国名" placeholder="国名">
            </label>
          `).join("")}
        </div>
        <div class="result-actions">
          <button class="button" type="button" data-action="cancel">キャンセル</button>
          <button class="button primary" type="submit">まとめて採点する</button>
        </div>
      </form>
    </section>`;
  app.querySelector("[data-action='cancel']").addEventListener("click", renderModeSelect);
  app.querySelector("#flashForm").addEventListener("submit", (event) => {
    event.preventDefault();
    gradeFlash();
  });
  app.querySelector(".flash-input").focus();
}

function gradeFlash() {
  const inputs = [...document.querySelectorAll(".flash-input")];
  state.answers = state.flashSequence.map((question, index) => {
    const input = inputs[index].value.trim();
    const cleaned = normalizeName(input);
    const correct = Boolean(cleaned) && question.aliases.some((alias) => normalizeName(alias) === cleaned);
    return { question, input, correct };
  });
  renderResult();
}

function renderResult() {
  clearFlashTimer();
  const correctCount = state.answers.filter((answer) => answer.correct).length;
  const total = state.answers.length;
  const wrongCount = total - correctCount;
  const accuracy = total ? Math.round((correctCount / total) * 100) : 0;
  setStatus("結果");
  app.innerHTML = `
    <section class="panel">
      <div class="eyebrow">Result</div>
      <h2>ゲーム結果</h2>
      <div class="result-summary">
        <div class="metric"><strong>${correctCount}</strong><span>正解</span></div>
        <div class="metric"><strong>${wrongCount}</strong><span>不正解</span></div>
        <div class="metric"><strong>${accuracy}%</strong><span>正答率</span></div>
      </div>
      <div class="result-list">
        ${state.answers.map((answer, index) => `
          <div class="result-item ${answer.correct ? "correct" : "wrong"}">
            <strong>${index + 1}</strong>
            <img src="${escapeHtml(answer.question.flagUrl)}" alt="${escapeHtml(answer.question.jp)}">
            <div class="result-answer">
              <strong>${answer.correct ? "正解" : "不正解"}：${escapeHtml(answer.question.jp)}</strong>
              <span>入力：${escapeHtml(answer.input || "（未回答）")}</span>
            </div>
          </div>
        `).join("")}
      </div>
      <div class="result-actions">
        <button class="button" type="button" data-action="modes">モード選択へ</button>
        <button class="button primary" type="button" data-action="retry">もう一度プレイ</button>
      </div>
    </section>`;
  app.querySelector("[data-action='modes']").addEventListener("click", renderModeSelect);
  app.querySelector("[data-action='retry']").addEventListener("click", () => {
    if (state.mode === "flash") renderFlashSettings();
    else startNormalGame(state.mode);
  });
}

homeButton.addEventListener("click", renderTitle);
window.addEventListener("beforeunload", clearFlashTimer);

renderTitle();

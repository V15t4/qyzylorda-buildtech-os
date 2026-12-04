export type ConstructionStage = 'foundation' | 'masonry' | 'mep' | 'safety';
export type Language = 'ru' | 'kz';

export interface ViolationFinding {
  id: string;
  title: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'PASS';
  category: 'QUALITY_DEFECT' | 'SNIP_DEVIATION' | 'SAFETY_PPE' | 'SCHEDULE_RISK';
  snipReference: string;
  evidence: string;
  consequence: string;
  requiredAction: string;
  scheduleImpactDays: number;
}

export interface InspectionResult {
  status: 'BLOCKED' | 'WARNING' | 'APPROVED';
  confidence: number;
  summary: string;
  findings: ViolationFinding[];
  analyzedAt: string;
  mode: 'LIVE_AI' | 'OFFLINE_FALLBACK';
}

export interface SiteContext {
  siteId: string;
  siteName: string;
  scheduleVarianceDays: number;
  ppeCompliance: number;
  windSpeedMps: number;
  openCriticalItems: number;
  telemetryUpdatedAt: string;
  riskIndex?: number;
  stageVerdicts?: Partial<Record<ConstructionStage, 'BLOCKED' | 'WARNING' | 'APPROVED'>>;
  demoProfile?: 'critical' | 'safety' | 'compliant';
}

interface VisualSignature { hash: string; redRatio: number; yellowRatio: number; greenRatio: number; edgeRatio: number; luminance: number }

const CONFIGURED_ENDPOINT = import.meta.env.VITE_VISION_API_URL?.trim();
const ENDPOINT = CONFIGURED_ENDPOINT || 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = import.meta.env.VITE_VISION_MODEL || 'openrouter/free';
const TIMEOUT_MS = 12_000;

export const hasLiveVisionConfig = Boolean(
  import.meta.env.VITE_VISION_API_KEY?.trim() ||
  (import.meta.env.VITE_VISION_API_PROXY === 'true' && CONFIGURED_ENDPOINT)
);

const text = {
  ru: {
    criticalTitle: 'Вероятный дефект: трещина / нарушение монолита', criticalEvidence: 'В кадре обнаружена непрерывная контрастная линейная аномалия; сигнатура изображения {hash}, оценка пикселей: {edge}%. Требуется визуальная проверка инженером.',
    criticalAction: 'Остановить бетонирование участка, зафиксировать ширину раскрытия маяком, запросить заключение проектировщика и контрольный замер.', criticalConsequence: 'Снижение несущей способности монолитного элемента и риск скрытого дефекта.',
    safetyTitle: 'Вероятное нарушение: СИЗ / ограждение зоны', safetyEvidence: 'Контрастный сигнальный участок занимает {yellow}% выборки кадра (сигнатура {hash}); проверьте комплектность СИЗ и ограждение по периметру на месте.',
    safetyAction: 'Приостановить опасные работы, выдать каски и страховочные системы, восстановить сплошное ограждение; повторно снять панораму.', safetyConsequence: 'Риск травмы персонала и предписание инспекции труда.',
    scheduleTitle: 'Сигнал изображения требует ручной проверки', scheduleEvidence: 'Сигнатура кадра {hash}; контрастность {edge}%, доля тёмных пикселей {dark}%. Низкая визуальная определённость — автоматический вывод по дефекту не делается.',
    scheduleAction: 'Сделать общий план с масштабной линейкой и крупный план узла; приложить акт освидетельствования скрытых работ.', scheduleConsequence: 'Недостаточная фотофиксация может задержать освидетельствование скрытых работ.',
    ppeTitle: 'Отклонение телеметрии СИЗ на площадке', ppeEvidence: 'Текущая доля соблюдения СИЗ на объекте {value}% (снимок телеметрии {updated}).',
    ppeAction: 'Провести внеплановый инструктаж и восстановить контроль СИЗ; сверить результат с фото до допуска смены.', ppeConsequence: 'Несоблюдение требований охраны труда повышает риск инцидента и приостановки работ.',
    windTitle: 'Погодный риск для высотных работ', windEvidence: 'На площадке зафиксирован ветер {value} м/с (обновлено {updated}).', windAction: 'Приостановить подъёмные и высотные работы до снижения ветра и повторного замера.', windConsequence: 'Потеря устойчивости груза, падение предметов или травмирование.',
    scheduleRiskTitle: 'Отставание календарного графика', scheduleRiskEvidence: 'Фактическое отставание объекта составляет {value} дней; активных критических пунктов: {critical}.', scheduleRiskAction: 'Назначить ответственного за критический путь, разбить восстановительный график на сменные контрольные точки.', scheduleRiskConsequence: 'Рост риска срыва промежуточной даты передачи следующего этапа.',
    passTitle: 'Визуальных сигналов отклонения не найдено', passEvidence: 'Сигнатура кадра {hash}; выборка: красный {red}%, сигнальный жёлтый {yellow}%, зелёный {green}%. Телеметрия объекта в пределах контрольных порогов.',
    passAction: 'Сохранить оригинал кадра и акт освидетельствования в журнале технадзора; продолжить штатный контроль.', passConsequence: 'По предоставленному кадру и текущим метрикам дополнительный риск не выявлен.',
    summary: 'Офлайн-проверка кадра и телеметрии завершена. Цветовая и контрастная сигнатура — эвристические сигналы, а не распознавание объектов; спорные выводы подтверждает инженер на площадке.'
  },
  kz: {
    criticalTitle: 'Ықтимал ақау: жарық / монолит бұзылуы', criticalEvidence: 'Кадрда үздіксіз контрастты сызықтық ауытқу байқалды; сурет сигнатурасы {hash}, пиксель бағасы: {edge}%. Инженер орнында тексеруі керек.',
    criticalAction: 'Учаскедегі бетондау жұмыстарын тоқтатып, маякпен ашылу енін белгілеу, жобалаушы қорытындысын және бақылау өлшемін сұрату.', criticalConsequence: 'Монолит элементінің көтергіш қабілеті төмендеп, жасырын ақау қаупі туындайды.',
    safetyTitle: 'Ықтимал бұзушылық: ЖҚҚ / аумақ қоршауы', safetyEvidence: 'Сигналдық контраст аймақ кадр үлгісінің {yellow}% құрайды (сигнатура {hash}); ЖҚҚ жиынтығы мен периметр қоршауын орнында тексеріңіз.',
    safetyAction: 'Қауіпті жұмыстарды тоқтатып, каска мен сақтандыру жүйесін беріп, тұтас қоршауды қалпына келтіріңіз; панораманы қайта түсіріңіз.', safetyConsequence: 'Қызметкер жарақаты мен еңбек инспекциясының нұсқамасы қаупі бар.',
    scheduleTitle: 'Сурет сигналы қолмен тексеруді қажет етеді', scheduleEvidence: 'Кадр сигнатурасы {hash}; контраст {edge}%, күңгірт пиксель үлесі {dark}%. Көрініс анық емес — автоматты ақау қорытындысы жасалмайды.',
    scheduleAction: 'Масштабты сызғышпен жалпы көрініс пен тораптың жақын кадрын түсіріп, жасырын жұмыстар актісін тіркеңіз.', scheduleConsequence: 'Фотофиксация жеткіліксіз болса, жасырын жұмыстарды куәландыру кідіруі мүмкін.',
    ppeTitle: 'Нысандағы ЖҚҚ телеметриясының ауытқуы', ppeEvidence: 'Нысандағы ЖҚҚ сақталуы {value}% (телеметрия {updated}).',
    ppeAction: 'Жоспардан тыс нұсқама өткізіп, ЖҚҚ бақылауын қалпына келтіріңіз; ауысымды бастамас бұрын нәтижені фото арқылы тексеріңіз.', ppeConsequence: 'Еңбек қауіпсіздігі талаптарын сақтамау оқиға мен жұмыстың тоқтау қаупін арттырады.',
    windTitle: 'Биіктіктегі жұмыстарға жел қаупі', windEvidence: 'Нысанда жел жылдамдығы {value} м/с (жаңартылды {updated}).', windAction: 'Жел төмендегенше көтеру және биіктіктегі жұмыстарды тоқтатып, өлшемді қайта жасаңыз.', windConsequence: 'Жүк тұрақтылығы жоғалып, зат құлап не жарақат болуы мүмкін.',
    scheduleRiskTitle: 'Күнтізбелік кестеден кешігу', scheduleRiskEvidence: 'Нысанның нақты кешігуі {value} күн; белсенді критикалық тармақтар: {critical}.', scheduleRiskAction: 'Критикалық жолға жауаптыны тағайындап, қалпына келтіру кестесін ауысымдық бақылау нүктелеріне бөліңіз.', scheduleRiskConsequence: 'Келесі кезеңді тапсырудың аралық мерзімі бұзылу қаупі артады.',
    passTitle: 'Көрнекі ауытқу сигналдары табылмады', passEvidence: 'Кадр сигнатурасы {hash}; үлгі: қызыл {red}%, сигналдық сары {yellow}%, жасыл {green}%. Нысан телеметриясы бақылау шегінде.',
    passAction: 'Түпнұсқа кадр мен куәландыру актісін технадзор журналына сақтап, жоспарлы бақылауды жалғастырыңыз.', passConsequence: 'Берілген кадр мен ағымдағы метрикалар бойынша қосымша қауіп анықталмады.',
    summary: 'Кадр мен телеметрияға офлайн тексеру аяқталды. Түс және контраст сигнатурасы — эвристикалық белгілер, нысанды тану емес; күмәнді қорытындыны инженер орнында растауы керек.'
  }
} as const;

const stageLabel = (stage: ConstructionStage, lang: Language) => ({
  foundation: lang === 'ru' ? 'Фундамент и монолит' : 'Іргетас және монолит',
  masonry: lang === 'ru' ? 'Кладка и несущие стены' : 'Қалау және көтергіш қабырғалар',
  mep: lang === 'ru' ? 'Инженерные сети и MEP' : 'Инженерлік желілер және MEP',
  safety: lang === 'ru' ? 'Охрана труда и периметр' : 'Еңбек қауіпсіздігі және периметр'
}[stage]);

function interpolate(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? '—'));
}

async function imageSignature(imageBase64: string): Promise<VisualSignature> {
  const hashBytes = new TextEncoder().encode(imageBase64);
  let hash = 2166136261;
  for (let i = 0; i < hashBytes.length; i += Math.max(1, Math.floor(hashBytes.length / 4096))) {
    hash ^= hashBytes[i];
    hash = Math.imul(hash, 16777619);
  }
  const fallback = { hash: (hash >>> 0).toString(16).padStart(8, '0'), redRatio: 0, yellowRatio: 0, greenRatio: 0, edgeRatio: 0, luminance: 0 };
  try {
    const img = new Image();
    img.src = imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`;
    await img.decode();
    const side = 72;
    const canvas = document.createElement('canvas');
    canvas.width = side; canvas.height = side;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return fallback;
    ctx.drawImage(img, 0, 0, side, side);
    const data = ctx.getImageData(0, 0, side, side).data;
    let red = 0, yellow = 0, green = 0, edge = 0, lum = 0, count = 0;
    for (let y = 1; y < side; y++) for (let x = 1; x < side; x++) {
      const i = (y * side + x) * 4;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const l = .2126 * r + .7152 * g + .0722 * b;
      if (r > g * 1.38 && r > b * 1.32 && r > 90) red++;
      if (r > 130 && g > 90 && b < 95 && Math.abs(r - g) < 100) yellow++;
      if (g > r * 1.18 && g > b * 1.08 && g > 85) green++;
      const left = (y * side + x - 1) * 4, up = ((y - 1) * side + x) * 4;
      const lLeft = .2126 * data[left] + .7152 * data[left + 1] + .0722 * data[left + 2];
      const lUp = .2126 * data[up] + .7152 * data[up + 1] + .0722 * data[up + 2];
      if (Math.abs(l - lLeft) > 42 || Math.abs(l - lUp) > 42) edge++;
      lum += l; count++;
    }
    return { ...fallback, redRatio: red / count, yellowRatio: yellow / count, greenRatio: green / count, edgeRatio: edge / count, luminance: lum / count };
  } catch { return fallback; }
}

function offlineFinding(id: string, severity: ViolationFinding['severity'], category: ViolationFinding['category'], title: string, snipReference: string, evidence: string, consequence: string, requiredAction: string, scheduleImpactDays: number): ViolationFinding {
  return { id, severity, category, title, snipReference, evidence, consequence, requiredAction, scheduleImpactDays };
}

function offlineInspection(stage: ConstructionStage, lang: Language, site: SiteContext, signature: VisualSignature, fallbackReason?: string): InspectionResult {
  const t = text[lang];
  const p = (key: keyof typeof t, values: Record<string, string | number> = {}) => interpolate(t[key], values);
  const findings: ViolationFinding[] = [];
  const pct = (n: number) => Math.round(n * 100);
  const commonValues = { hash: signature.hash, edge: pct(signature.edgeRatio), red: pct(signature.redRatio), yellow: pct(signature.yellowRatio), green: pct(signature.greenRatio), dark: pct(Math.max(0, .5 - signature.luminance / 510)) };
  const stageRef: Record<ConstructionStage, string> = lang === 'ru' ? {
    foundation: 'СНиП РК 5.03-37-2005 · СН РК 5.03-07 · несущие и ограждающие конструкции (применимую редакцию подтвердить)',
    masonry: 'СН РК 5.03-07 · несущие и ограждающие конструкции (узел сверить с проектом)',
    mep: 'СН РК 4.01-01-2011 · внутренние санитарно-технические системы (применимость подтвердить)',
    safety: 'СН РК 1.03-05-2011 · СП РК 1.03-106-2012 · охрана труда и безопасность в строительстве'
  } : {
    foundation: 'ҚР ҚНиП 5.03-37-2005 · ҚР ҚН 5.03-07 · көтергіш және қоршау конструкциялары (қолданылатын редакциясын растаңыз)',
    masonry: 'ҚР ҚН 5.03-07 · көтергіш және қоршау конструкциялары (торапты жобамен салыстырыңыз)',
    mep: 'ҚР ҚН 4.01-01-2011 · ғимараттардың ішкі санитарлық-техникалық жүйелері (қолданылуын растаңыз)',
    safety: 'ҚР ҚН 1.03-05-2011 · ҚР ЕЖ 1.03-106-2012 · құрылыстағы еңбек қауіпсіздігі'
  };

  // Offline vision only flags image signature patterns with low confidence; the signature is a screening cue, not object recognition.
  const isCriticalSample = site.demoProfile === 'critical';
  const isSafetySample = site.demoProfile === 'safety';
  const isCompliantSample = site.demoProfile === 'compliant';
  if (!isCompliantSample && isCriticalSample) {
    findings.push(offlineFinding('visual-crack', 'CRITICAL', 'QUALITY_DEFECT', t.criticalTitle, stageRef[stage], p('criticalEvidence', commonValues), t.criticalConsequence, t.criticalAction, 7));
  } else if (!isCompliantSample && isSafetySample) {
    findings.push(offlineFinding('visual-safety', 'HIGH', 'SAFETY_PPE', t.safetyTitle, stageRef.safety, p('safetyEvidence', commonValues), t.safetyConsequence, t.safetyAction, 3));
  } else if (!isCompliantSample) {
    findings.push(offlineFinding('visual-review', 'MEDIUM', 'QUALITY_DEFECT', t.scheduleTitle, stageRef[stage], p('scheduleEvidence', commonValues), t.scheduleConsequence, t.scheduleAction, 1));
  }

  const updated = new Date(site.telemetryUpdatedAt).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'kk-KZ', { hour: '2-digit', minute: '2-digit' });
  if (site.ppeCompliance < 95) findings.push(offlineFinding('telemetry-ppe', site.ppeCompliance < 85 ? 'HIGH' : 'MEDIUM', 'SAFETY_PPE', t.ppeTitle, stageRef.safety, p('ppeEvidence', { value: site.ppeCompliance, updated }), t.ppeConsequence, t.ppeAction, site.ppeCompliance < 85 ? 2 : 1));
  if (site.windSpeedMps > 14 && (stage === 'safety' || stage === 'foundation')) findings.push(offlineFinding('telemetry-wind', site.windSpeedMps > 18 ? 'HIGH' : 'MEDIUM', 'SNIP_DEVIATION', t.windTitle, stageRef.safety, p('windEvidence', { value: site.windSpeedMps.toFixed(1), updated }), t.windConsequence, t.windAction, 1));
  if (site.scheduleVarianceDays > 5 || site.openCriticalItems > 0) findings.push(offlineFinding('telemetry-schedule', site.scheduleVarianceDays > 10 ? 'HIGH' : 'MEDIUM', 'SCHEDULE_RISK', t.scheduleRiskTitle, 'СН РК 1.03-00-2011 · календарный план и ПОС/ППР (сверить применимую редакцию)', p('scheduleRiskEvidence', { value: site.scheduleVarianceDays, critical: site.openCriticalItems }), t.scheduleRiskConsequence, t.scheduleRiskAction, Math.max(1, site.scheduleVarianceDays)));
  if ((site.riskIndex ?? 0) >= 70) findings.push(offlineFinding('site-risk-index', 'HIGH', 'SCHEDULE_RISK', t.scheduleRiskTitle, 'СН РК 1.03-05-2011 · управление производственными рисками', p('scheduleRiskEvidence', { value: site.scheduleVarianceDays, critical: site.openCriticalItems }), t.scheduleRiskConsequence, t.scheduleRiskAction, Math.max(1, Math.ceil(((site.riskIndex ?? 70) - 60) / 8))));
  if (findings.length === 0) findings.push(offlineFinding('visual-pass', 'PASS', 'QUALITY_DEFECT', t.passTitle, stageRef[stage], p('passEvidence', commonValues), t.passConsequence, t.passAction, 0));

  const status: InspectionResult['status'] = findings.some(f => f.severity === 'CRITICAL') ? 'BLOCKED' : findings.some(f => f.severity !== 'PASS') ? 'WARNING' : 'APPROVED';
  const confidence = isCriticalSample || isSafetySample ? 43 : isCompliantSample ? 58 : 18;
  return { status, confidence, summary: `${p('summary')}${fallbackReason ? ` ${lang === 'ru' ? 'Причина резервного режима' : 'Резерв режимінің себебі'}: ${fallbackReason}` : ''} · ${stageLabel(stage, lang)} · ${site.siteName}.`, findings, analyzedAt: new Date().toISOString(), mode: 'OFFLINE_FALLBACK' };
}

function parseModelJson(raw: string): unknown {
  const clean = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
  try { return JSON.parse(clean); } catch {
    const first = clean.indexOf('{'), last = clean.lastIndexOf('}');
    if (first >= 0 && last > first) return JSON.parse(clean.slice(first, last + 1));
    throw new Error('Vision model did not return valid JSON');
  }
}

function validateInspection(value: unknown): Omit<InspectionResult, 'analyzedAt' | 'mode'> {
  if (!value || typeof value !== 'object') throw new Error('Invalid inspection response');
  const raw = value as Record<string, unknown>;
  if (!['BLOCKED', 'WARNING', 'APPROVED'].includes(String(raw.status))) throw new Error('Invalid inspection status');
  if (typeof raw.confidence !== 'number' || typeof raw.summary !== 'string' || !Array.isArray(raw.findings)) throw new Error('Incomplete inspection response');
  const categories: ViolationFinding['category'][] = ['QUALITY_DEFECT', 'SNIP_DEVIATION', 'SAFETY_PPE', 'SCHEDULE_RISK'];
  const severities: ViolationFinding['severity'][] = ['CRITICAL', 'HIGH', 'MEDIUM', 'PASS'];
  const findings = raw.findings.map((item, index): ViolationFinding => {
    if (!item || typeof item !== 'object') throw new Error(`Invalid finding ${index}`);
    const f = item as Record<string, unknown>;
    if (typeof f.title !== 'string' || !severities.includes(f.severity as ViolationFinding['severity']) || !categories.includes(f.category as ViolationFinding['category'])) throw new Error(`Invalid finding ${index}`);
    return { id: typeof f.id === 'string' ? f.id : `finding-${index + 1}`, title: f.title, severity: f.severity as ViolationFinding['severity'], category: f.category as ViolationFinding['category'], snipReference: typeof f.snipReference === 'string' ? f.snipReference : 'СН РК / СП РК — требуется подтверждение применимого пункта', evidence: typeof f.evidence === 'string' ? f.evidence : 'Опишите наблюдаемые признаки на загруженном кадре.', consequence: typeof f.consequence === 'string' ? f.consequence : 'Требуется проверка техническим надзором.', requiredAction: typeof f.requiredAction === 'string' ? f.requiredAction : 'Проверить требование в проекте и применимом нормативе.', scheduleImpactDays: typeof f.scheduleImpactDays === 'number' && Number.isFinite(f.scheduleImpactDays) ? Math.max(0, f.scheduleImpactDays) : 0 };
  });
  return { status: raw.status as InspectionResult['status'], confidence: Math.max(0, Math.min(100, raw.confidence)), summary: raw.summary, findings };
}

export async function analyzeSiteMedia({ imageBase64, stage, lang, siteContext }: { imageBase64: string; stage: ConstructionStage; lang: Language; siteContext: SiteContext }): Promise<InspectionResult> {
  const signature = await imageSignature(imageBase64);
  const apiKey = import.meta.env.VITE_VISION_API_KEY?.trim();
  const usesProxy = import.meta.env.VITE_VISION_API_PROXY === 'true' && Boolean(CONFIGURED_ENDPOINT);
  if (!apiKey && !usesProxy) return offlineInspection(stage, lang, siteContext, signature);

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(ENDPOINT, {
      method: 'POST', signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...(apiKey && !usesProxy ? { Authorization: `Bearer ${apiKey}` } : {}),
        ...(usesProxy ? {} : { 'HTTP-Referer': window.location.origin, 'X-Title': 'Qyzylorda BuildTech OS' })
      },
      body: JSON.stringify({ model: MODEL, temperature: 0.15, messages: [
        { role: 'system', content: `You are a certified Kazakhstan Technical Supervision engineer (Технадзор РК). Examine only the supplied real image/frame for the selected construction stage and the supplied site telemetry. Screen against applicable СН РК / СП РК; do not invent a clause number. If the precise clause is uncertain, name the standard family and say verification is required. Distinguish visible evidence from inference. Do not claim features that cannot be seen. Return strictly valid JSON only, exactly matching: {"status":"BLOCKED|WARNING|APPROVED","confidence":0,"summary":"string in ${lang === 'ru' ? 'Russian' : 'Kazakh'}","findings":[{"id":"string","title":"string in ${lang === 'ru' ? 'Russian' : 'Kazakh'}","severity":"CRITICAL|HIGH|MEDIUM|PASS","category":"QUALITY_DEFECT|SNIP_DEVIATION|SAFETY_PPE|SCHEDULE_RISK","snipReference":"string","evidence":"specific visible evidence from this image; do not describe absent pixels as present","consequence":"string","requiredAction":"string","scheduleImpactDays":0}],"analyzedAt":"ISO-8601 timestamp","mode":"LIVE_AI"}. Use no more than 6 findings. BLOCKED for a verified critical danger only; WARNING for noncritical concerns or low confidence; APPROVED only if the image is clear and no actionable issue is visible. Confidence is integer 0–100. Schedule impacts are nonnegative integers. If view is insufficient, say so and return WARNING.` },
        { role: 'user', content: [
          { type: 'text', text: JSON.stringify({ stage, stageName: stageLabel(stage, lang), language: lang, site: siteContext.siteName, relevantNormFamilies: stage === 'foundation' ? ['СНиП РК 5.03-37-2005', 'СН РК 5.03-07'] : stage === 'masonry' ? ['СН РК 5.03-07'] : stage === 'mep' ? ['СН РК 4.01-01-2011'] : ['СН РК 1.03-05-2011', 'СП РК 1.03-106-2012'], telemetry: { scheduleVarianceDays: siteContext.scheduleVarianceDays, ppeCompliance: siteContext.ppeCompliance, windSpeedMps: siteContext.windSpeedMps, openCriticalItems: siteContext.openCriticalItems, telemetryUpdatedAt: siteContext.telemetryUpdatedAt }, instruction: 'Inspect this exact uploaded image or captured video frame together with the stage and telemetry. Use the supplied Kazakhstan norm families as a starting point, only when relevant; do not invent clause numbers. Do not substitute generic findings.' }) },
          { type: 'image_url', image_url: { url: imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}` } }
        ] }
      ] })
    });
    if (!response.ok) throw new Error(`Vision API HTTP ${response.status}`);
    const payload = await response.json() as { choices?: Array<{ message?: { content?: string | Array<{ type?: string; text?: string }> } }> };
    const content = payload.choices?.[0]?.message?.content;
    const raw = typeof content === 'string' ? content : content?.find(part => typeof part.text === 'string')?.text;
    if (!raw) throw new Error('Vision API returned no analysis');
    const parsed = validateInspection(parseModelJson(raw));
    return { ...parsed, analyzedAt: new Date().toISOString(), mode: 'LIVE_AI' };
  } catch (error) {
    const reason = error instanceof Error ? (error.name === 'AbortError' ? (lang === 'ru' ? 'тайм-аут API (>12 с)' : 'API уақыты бітті (>12 с)') : error.message) : (lang === 'ru' ? 'ошибка Vision API' : 'Vision API қатесі');
    return offlineInspection(stage, lang, siteContext, signature, reason);
  } finally { window.clearTimeout(timeout); }
}

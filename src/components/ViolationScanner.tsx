import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Camera, Check, CheckCircle2, CircleAlert, CloudUpload, FileImage, FileVideo2, LoaderCircle, LockKeyhole, Play, ScanLine, ShieldAlert, Upload, X } from 'lucide-react';
import { analyzeSiteMedia, type ConstructionStage, type InspectionResult, type Language, type SiteContext, type ViolationFinding } from '../services/violationAnalyzer';
import { translate, type TranslationKey } from '../i18n/translations';

interface ViolationScannerProps {
  lang: Language;
  siteContext: SiteContext;
  stage: ConstructionStage;
  onStageChange: (stage: ConstructionStage) => void;
  onPushRisk: (stage: ConstructionStage, result: InspectionResult) => void;
}

type DemoProfile = NonNullable<SiteContext['demoProfile']>;
type MediaState = { kind: 'image'; dataUrl: string; name: string; profile?: DemoProfile } | { kind: 'video'; url: string; name: string };

const stageKeys: Array<[ConstructionStage, TranslationKey]> = [['foundation', 'foundation'], ['masonry', 'masonry'], ['mep', 'mep'], ['safety', 'safetyStage']];

function demoFrame(profile: DemoProfile): string {
  const canvas = document.createElement('canvas');
  canvas.width = 960; canvas.height = 600;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas is unavailable in this browser.');
  const palettes = {
    critical: { sky: '#352b28', wall: '#77685b', floor: '#aaa092', mark: '#f04434' },
    safety: { sky: '#252e31', wall: '#59686a', floor: '#7d8580', mark: '#ffd22c' },
    compliant: { sky: '#202d28', wall: '#637164', floor: '#8b9c84', mark: '#5dcb71' }
  }[profile];
  ctx.fillStyle = palettes.sky; ctx.fillRect(0, 0, 960, 600);
  ctx.fillStyle = '#20282a'; ctx.fillRect(42, 34, 876, 530);
  ctx.fillStyle = palettes.wall; ctx.fillRect(68, 60, 824, 354);
  ctx.fillStyle = palettes.floor; ctx.fillRect(68, 414, 824, 124);
  ctx.strokeStyle = 'rgba(19,25,25,.45)'; ctx.lineWidth = 3;
  for (let y = 154; y < 414; y += 82) { ctx.beginPath(); ctx.moveTo(68, y); ctx.lineTo(892, y); ctx.stroke(); }
  for (let x = 150; x < 892; x += 138) { ctx.beginPath(); ctx.moveTo(x, 60); ctx.lineTo(x, 414); ctx.stroke(); }
  ctx.fillStyle = 'rgba(239,242,230,.72)'; ctx.font = '600 18px sans-serif'; ctx.fillText('QYZYLORDA SITE · FIELD RECORD', 82, 93);
  if (profile === 'critical') {
    ctx.strokeStyle = palettes.mark; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(465, 132); ctx.lineTo(433, 192); ctx.lineTo(472, 237); ctx.lineTo(424, 298); ctx.lineTo(455, 363); ctx.stroke();
    ctx.strokeStyle = 'rgba(250,240,220,.88)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(467, 131); ctx.lineTo(435, 190); ctx.stroke();
    ctx.fillStyle = '#231b19'; ctx.fillRect(755, 480, 120, 38); ctx.fillStyle = '#f7eee1'; ctx.font = '600 16px sans-serif'; ctx.fillText('MONOLITH JOINT', 766, 505);
  } else if (profile === 'safety') {
    ctx.fillStyle = palettes.mark; ctx.beginPath(); ctx.arc(470, 232, 66, Math.PI, 2 * Math.PI); ctx.lineTo(535, 241); ctx.lineTo(405, 241); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#232b2d'; ctx.fillRect(420, 242, 100, 125);
    ctx.strokeStyle = '#cf4842'; ctx.lineWidth = 12; ctx.setLineDash([22, 16]); ctx.beginPath(); ctx.moveTo(95, 455); ctx.lineTo(850, 455); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#1b2224'; ctx.fillRect(685, 477, 174, 43); ctx.fillStyle = '#f8f6e9'; ctx.font = '600 17px sans-serif'; ctx.fillText('PPE CHECK AREA', 695, 504);
  } else {
    ctx.fillStyle = '#a9b3a3'; ctx.fillRect(90, 434, 780, 15);
    ctx.strokeStyle = palettes.mark; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(115, 493); ctx.lineTo(844, 493); ctx.stroke();
    ctx.fillStyle = palettes.mark; ctx.beginPath(); ctx.arc(817, 94, 25, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#142019'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(804, 94); ctx.lineTo(814, 104); ctx.lineTo(832, 82); ctx.stroke();
    ctx.fillStyle = '#1b2420'; ctx.fillRect(683, 477, 190, 43); ctx.fillStyle = '#f1f5ed'; ctx.font = '600 17px sans-serif'; ctx.fillText('STAGE REVIEW READY', 691, 504);
  }
  return canvas.toDataURL('image/jpeg', .9);
}

function Finding({ item, lang }: { item: ViolationFinding; lang: Language }) {
  const t = (key: TranslationKey) => translate(lang, key);
  const severityLabel: Record<ViolationFinding['severity'], TranslationKey> = { CRITICAL: 'severityCritical', HIGH: 'severityHigh', MEDIUM: 'severityMedium', PASS: 'severityPass' };
  const categoryLabel: Record<ViolationFinding['category'], TranslationKey> = { QUALITY_DEFECT: 'quality', SNIP_DEVIATION: 'snip', SAFETY_PPE: 'safety', SCHEDULE_RISK: 'scheduleRisk' };
  const cls = `finding finding-${item.severity.toLowerCase()}`;
  return <article className={cls}>
    <div className="finding-top"><span className="severity"><i />{t(severityLabel[item.severity])}</span><span className="category">{t(categoryLabel[item.category])}</span><span className="finding-days mono">{item.scheduleImpactDays > 0 ? `+${item.scheduleImpactDays} ${t('days')}` : '—'}</span></div>
    <h3>{item.title}</h3>
    <div className="finding-grid">
      <div><span className="micro-label">{t('evidence')}</span><p>{item.evidence}</p></div>
      <div><span className="micro-label">{t('reference')}</span><p className="norm-reference">{item.snipReference}</p></div>
      <div><span className="micro-label">{t('consequence')}</span><p>{item.consequence}</p></div>
      <div><span className="micro-label">{t('action')}</span><p>{item.requiredAction}</p></div>
    </div>
  </article>;
}

export default function ViolationScanner({ lang, siteContext, stage, onStageChange, onPushRisk }: ViolationScannerProps) {
  const [media, setMedia] = useState<MediaState | null>(null);
  const [result, setResult] = useState<InspectionResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [pushed, setPushed] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');
  const [videoTime, setVideoTime] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const t = (key: TranslationKey) => translate(lang, key);

  useEffect(() => { setResult(null); setPushed(false); }, [stage]);

  const selectStage = (next: ConstructionStage) => { onStageChange(next); setResult(null); setPushed(false); };
  const loadFile = (file?: File) => {
    if (!file) return;
    setError(''); setResult(null); setPushed(false);
    if (file.size > 60 * 1024 * 1024) { setError(lang === 'ru' ? 'Файл больше лимита 60 МБ.' : 'Файл 60 МБ шегінен асады.'); return; }
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (file.type.startsWith('image/') || ['jpg', 'jpeg', 'png', 'webp'].includes(extension ?? '')) {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) && !['jpg', 'jpeg', 'png', 'webp'].includes(extension ?? '')) { setError(lang === 'ru' ? 'Поддерживаются JPG, PNG и WebP.' : 'JPG, PNG және WebP пішімдеріне қолдау бар.'); return; }
      const reader = new FileReader(); reader.onload = () => setMedia({ kind: 'image', dataUrl: String(reader.result), name: file.name }); reader.onerror = () => setError(lang === 'ru' ? 'Не удалось прочитать изображение.' : 'Суретті оқу мүмкін болмады.'); reader.readAsDataURL(file);
    } else if (file.type.startsWith('video/') || ['mp4', 'webm', 'mov'].includes(extension ?? '')) {
      if (!['video/mp4', 'video/webm', 'video/quicktime'].includes(file.type) && !['mp4', 'webm', 'mov'].includes(extension ?? '')) { setError(lang === 'ru' ? 'Поддерживаются MP4, WebM и MOV.' : 'MP4, WebM және MOV пішімдеріне қолдау бар.'); return; }
      setMedia({ kind: 'video', url: URL.createObjectURL(file), name: file.name });
    } else setError(lang === 'ru' ? 'Выберите поддерживаемое изображение или видео.' : 'Қолдау көрсетілетін сурет не бейне таңдаңыз.');
  };
  const onInput = (event: ChangeEvent<HTMLInputElement>) => loadFile(event.target.files?.[0]);
  const onDrop = (event: DragEvent<HTMLDivElement>) => { event.preventDefault(); setDragging(false); loadFile(event.dataTransfer.files[0]); };
  const clearMedia = () => { if (media?.kind === 'video') URL.revokeObjectURL(media.url); setMedia(null); setResult(null); setPushed(false); if (inputRef.current) inputRef.current.value = ''; };
  const chooseDemo = (profile: DemoProfile) => {
    if (media?.kind === 'video') URL.revokeObjectURL(media.url);
    const dataUrl = demoFrame(profile);
    setMedia({ kind: 'image', dataUrl, name: `training-frame-${profile}.jpg`, profile });
    setResult(null); setError(''); setPushed(false);
    selectStage(profile === 'safety' ? 'safety' : profile === 'compliant' ? 'mep' : 'foundation');
  };
  const getImageForScan = (): string | null => {
    if (media?.kind === 'image') return media.dataUrl;
    const video = videoRef.current;
    if (!video || video.readyState < 2 || !video.videoWidth || !video.videoHeight) return null;
    const canvas = document.createElement('canvas'); canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d'); if (!ctx) return null;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', .92);
  };
  const runScan = async () => {
    setError('');
    let imageBase64: string | null;
    try { imageBase64 = getImageForScan(); } catch { imageBase64 = null; }
    if (!imageBase64) { setError(lang === 'ru' ? 'Видео ещё загружается — дождитесь кадра и нажмите снова.' : 'Бейне әлі жүктелуде — кадрды күтіп, қайта басыңыз.'); return; }
    setBusy(true); setResult(null); setPushed(false);
    try { setResult(await analyzeSiteMedia({ imageBase64, stage, lang, siteContext: { ...siteContext, demoProfile: media && media.kind === 'image' ? media.profile : undefined } })); }
    catch (e) { setError(e instanceof Error ? e.message : (lang === 'ru' ? 'Не удалось завершить анализ.' : 'Талдау аяқталмады.')); }
    finally { setBusy(false); }
  };
  const totalImpact = result?.findings.reduce((sum, finding) => sum + finding.scheduleImpactDays, 0) ?? 0;
  const verdict = result?.status === 'BLOCKED' ? 'blocked' : result?.status === 'WARNING' ? 'warning' : 'approved';

  return <section className="scanner-shell" id="scanner">
    <header className="scanner-heading">
      <div className="scanner-title-wrap"><div className="scanner-symbol"><ScanLine size={20} strokeWidth={1.7} /></div><div><h1>{t('scannerTitle')}</h1><p>{t('scannerSub')}</p></div></div>
      <div className="ai-state"><span className="pulse-dot" />{import.meta.env.VITE_VISION_API_KEY ? t('liveAi') : t('offline')}</div>
    </header>
    <div className="scanner-layout">
      <div className="scan-column">
        <div className="scanner-controls">
          <label htmlFor="construction-stage" className="micro-label">{t('stage')}</label>
          <select id="construction-stage" value={stage} onChange={e => selectStage(e.target.value as ConstructionStage)}>
            {stageKeys.map(([value, key]) => <option key={value} value={value}>{t(key)}</option>)}
          </select>
        </div>
        {!media ? <div className={`drop-zone ${dragging ? 'drop-zone-active' : ''}`} onDragOver={e => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop}>
          <div className="drop-icon"><CloudUpload size={23} strokeWidth={1.65} /></div><h2>{t('dropTitle')}</h2><p>{t('dropHelp')}</p>
          <button type="button" className="button button-secondary" onClick={() => inputRef.current?.click()}><Upload size={15} />{t('browse')}</button><span className="drag-copy">{t('drag')}</span>
          <input ref={inputRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" onChange={onInput} aria-label={t('browse')} />
        </div> : <div className="media-frame">
          <div className="media-meta"><span>{media.kind === 'image' ? <FileImage size={14} /> : <FileVideo2 size={14} />} {media.kind === 'image' && media.profile ? t('demoLabel') : t('selectedFile')}</span><span className="media-name" title={media.name}>{media.name}</span><button className="icon-button" aria-label={t('removeFile')} onClick={clearMedia}><X size={16} /></button></div>
          {media.kind === 'image' ? <img className="image-preview" src={media.dataUrl} alt={lang === 'ru' ? 'Кадр строительной площадки для технического осмотра' : 'Техникалық тексеруге арналған құрылыс алаңының кадры'} /> : <><video ref={videoRef} className="video-preview" src={media.url} controls playsInline preload="metadata" onTimeUpdate={event => setVideoTime(event.currentTarget.currentTime)} /><div className="frame-readout mono"><span><Play size={12} /> {t('framePosition')}</span><span>{videoTime.toFixed(2)} s</span></div><p className="video-hint">{t('videoHint')}</p></>}
          {media.kind === 'video' ? <button className="button button-primary scan-button" onClick={runScan} disabled={busy}>{busy ? <LoaderCircle className="spin" size={16} /> : <Camera size={16} />}{busy ? t('analyzing') : t('capture')}</button> : <button className="button button-primary scan-button" onClick={runScan} disabled={busy}>{busy ? <LoaderCircle className="spin" size={16} /> : <ScanLine size={16} />}{busy ? t('analyzing') : t('scan')}</button>}
          <input ref={inputRef} className="visually-hidden" type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime" onChange={onInput} aria-label={t('browse')} />
        </div>}
        {error && <div className="inline-error" role="alert"><CircleAlert size={15} />{error}</div>}
        <div className="demo-section"><div className="demo-head"><span className="micro-label">{t('demos')}</span><span>{t('demoNote')}</span></div><div className="demo-actions">
          <button className="demo-button demo-red" onClick={() => chooseDemo('critical')}><span className="demo-symbol"><AlertTriangle size={15} /></span><span>{t('demoCritical')}</span><ArrowDownRight size={13} /></button>
          <button className="demo-button demo-amber" onClick={() => chooseDemo('safety')}><span className="demo-symbol"><ShieldAlert size={15} /></span><span>{t('demoSafety')}</span><ArrowDownRight size={13} /></button>
          <button className="demo-button demo-green" onClick={() => chooseDemo('compliant')}><span className="demo-symbol"><CheckCircle2 size={15} /></span><span>{t('demoCompliant')}</span><ArrowDownRight size={13} /></button>
        </div></div>
        {result ? <div className={`verdict verdict-${verdict}`}>
          <div className="verdict-banner"><div className="verdict-icon">{verdict === 'blocked' ? <LockKeyhole size={20} /> : verdict === 'warning' ? <AlertTriangle size={20} /> : <CheckCircle2 size={20} />}</div><div className="verdict-main"><span className="micro-label">{t('result')}</span><h2>{t(verdict === 'blocked' ? 'verdictBlocked' : verdict === 'warning' ? 'verdictWarning' : 'verdictApproved')}</h2><p>{result.summary}</p></div><div className="confidence"><span className="micro-label">{t('confidence')}</span><strong className="mono">{Math.round(result.confidence)}<small>%</small></strong><span className="mono mode-label">{result.mode === 'LIVE_AI' ? t('liveAi') : t('offline')}</span></div></div>
          <div className="findings-list">{result.findings.length ? result.findings.map(item => <Finding key={item.id} item={item} lang={lang} />) : <div className="no-findings"><Check size={17} />{t('noFindings')}</div>}</div>
          <div className="push-row"><div className="delay-total"><span className="micro-label">{t('impact')}</span><strong className="mono">{totalImpact > 0 ? `+${totalImpact}` : '0'} <small>{t('days')}</small></strong></div><button type="button" className={`button button-push ${pushed ? 'button-pushed' : ''}`} disabled={pushed} onClick={() => { onPushRisk(stage, result); setPushed(true); }}><LockKeyhole size={16} />{pushed ? t('pushed') : t('pushRisk')}</button></div>
        </div> : <div className="empty-result"><div className="empty-mark"><ScanLine size={24} /></div><p>{t('noResult')}</p></div>}
      </div>
      <aside className="risk-column">
        <div className="side-panel schedule-panel">
          <div className="panel-heading"><div><span className="micro-label">{t('scheduleSim')}</span><h3>{t('scheduleSimSub')}</h3></div><ArrowUpRight size={16} /></div>
          <div className="schedule-comparison"><div><span>{t('currentDelay')}</span><strong className="mono">{siteContext.scheduleVarianceDays}<small> {t('days')}</small></strong></div><div className="compare-arrow"><ArrowDownRight size={15} /></div><div><span>{t('projectedDelay')}</span><strong className={`mono ${totalImpact && !pushed ? 'value-risk' : ''}`}>{siteContext.scheduleVarianceDays + (pushed ? 0 : totalImpact)}<small> {t('days')}</small></strong></div></div>
          <div className="schedule-track"><i style={{ width: `${Math.min(100, 14 + (siteContext.scheduleVarianceDays + totalImpact) * 4)}%` }} /></div>
          <div className="schedule-foot"><span>{t('schedulePath')}</span><span className="mono">{totalImpact ? `+${totalImpact}d` : t('onTrack')}</span></div>
        </div>
        <div className="side-panel gate-panel">
          <div className="panel-heading"><div><span className="micro-label">{t('gate')}</span><h3>{stageKeys.find(([value]) => value === stage) ? t(stageKeys.find(([value]) => value === stage)![1]) : ''}</h3></div><LockKeyhole size={16} /></div>
          <div className={`gate-state ${(result?.status ?? siteContext.stageVerdicts?.[stage]) === 'BLOCKED' ? 'gate-blocked' : (result?.status ?? siteContext.stageVerdicts?.[stage]) === 'WARNING' ? 'gate-warning' : (result?.status ?? siteContext.stageVerdicts?.[stage]) === 'APPROVED' ? 'gate-approved' : ''}`}><span className="gate-light" />{(result?.status ?? siteContext.stageVerdicts?.[stage]) ? t((result?.status ?? siteContext.stageVerdicts?.[stage]) === 'BLOCKED' ? 'gateLocked' : (result?.status ?? siteContext.stageVerdicts?.[stage]) === 'WARNING' ? 'gateReview' : 'gateOpen') : t('gateReview')}</div>
          <div className="gate-note">{result ? `${t('mode')}: ${result.mode === 'LIVE_AI' ? t('liveAi') : t('offline')}` : siteContext.stageVerdicts?.[stage] ? (lang === 'ru' ? 'Последний результат сохранён в журнале объекта.' : 'Соңғы нәтиже нысан журналында сақталған.') : t('noResult').slice(0, 96) + '…'}</div>
        </div>
        <div className="side-panel telemetry-panel">
          <div className="panel-heading"><div><span className="micro-label">{t('siteTelemetry')}</span><h3>{t('site')}</h3></div><span className="telemetry-live"><i />{t('localMode')}</span></div>
          <div className="telemetry-rows"><div><span><ShieldAlert size={14} />{t('ppe')}</span><strong className="mono">{siteContext.ppeCompliance}<small>%</small></strong></div><div><span><AlertTriangle size={14} />{t('openItems')}</span><strong className="mono">{siteContext.openCriticalItems.toString().padStart(2, '0')}</strong></div><div><span><CloudUpload size={14} />{t('weather')}</span><strong className="mono">{siteContext.windSpeedMps.toFixed(1)}<small> m/s</small></strong></div></div>
          <p className="telemetry-time">{t('telemetryUpdated')} · <span className="mono">{new Date(siteContext.telemetryUpdatedAt).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'kk-KZ', { hour: '2-digit', minute: '2-digit' })}</span></p>
        </div>
      </aside>
    </div>
    {!import.meta.env.VITE_VISION_API_KEY && <div className="offline-notice"><AlertTriangle size={14} /><span>{t('noApi')}</span></div>}
  </section>;
}

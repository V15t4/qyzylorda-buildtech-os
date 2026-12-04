import { useEffect, useMemo, useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import { Activity, ArrowRight, Bell, Building2, CheckCircle2, ChevronDown, CircleDot, Clock3, MapPin, ShieldCheck, TriangleAlert, Wind } from 'lucide-react';
import type { CSSProperties } from 'react';
import 'leaflet/dist/leaflet.css';
import ViolationScanner from './components/ViolationScanner';
import { translate } from './i18n/translations';
import type { Language } from './services/violationAnalyzer';
import type { ConstructionStage, InspectionResult, SiteContext } from './services/violationAnalyzer';

const STORE_KEY = 'qyzylorda-buildtech-site-v1';
type StageVerdicts = Partial<Record<ConstructionStage, InspectionResult['status']>>;
interface StoredSite extends SiteContext { riskIndex: number; stageVerdicts: StageVerdicts; lastInspectionAt: string | null; }

const initialSite: StoredSite = {
  siteId: 'kzo-17', siteName: 'Сырдария · жилой квартал', scheduleVarianceDays: 0, ppeCompliance: 98, windSpeedMps: 8.4, openCriticalItems: 0,
  telemetryUpdatedAt: new Date().toISOString(), riskIndex: 42, stageVerdicts: {}, lastInspectionAt: null
};

function loadSite(): StoredSite {
  try { const saved = localStorage.getItem(STORE_KEY); return saved ? { ...initialSite, ...JSON.parse(saved) as Partial<StoredSite> } : initialSite; }
  catch { return initialSite; }
}

function RiskMap({ lang, site, color }: { lang: Language; site: StoredSite; color: string }) {
  const center: [number, number] = [44.8488, 65.4823];
  return <div className="map-frame"><MapContainer center={center} zoom={14} scrollWheelZoom={false} zoomControl={false}>
    <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <CircleMarker center={center} radius={17} pathOptions={{ color, weight: 2, fillColor: color, fillOpacity: .25 }}><Popup>{lang === 'ru' ? 'Индекс риска' : 'Қауіп индексі'}: {site.riskIndex} / 100</Popup></CircleMarker>
    <CircleMarker center={[44.8532,65.4894]} radius={6} pathOptions={{ color:'#74b7ff',weight:2,fillColor:'#74b7ff',fillOpacity:.7 }}><Popup>{lang === 'ru' ? 'Контрольная зона' : 'Бақылау аймағы'}</Popup></CircleMarker>
    <CircleMarker center={[44.8414,65.4727]} radius={5} pathOptions={{ color:'#ffc96b',weight:1,fillColor:'#ffc96b',fillOpacity:.8 }}><Popup>{lang === 'ru' ? 'Логистика площадки' : 'Алаң логистикасы'}</Popup></CircleMarker>
  </MapContainer><div className="map-coordinate mono"><MapPin size={12} />44.8488° N · 65.4823° E</div><div className="map-scale"><span>{lang === 'ru' ? 'НИЗКИЙ' : 'ТӨМЕН'}</span><i style={{ background: `linear-gradient(90deg,#b7f36c 0%,#ffc96b 55%,${color} 100%)` }} /><span>{lang === 'ru' ? 'ВЫСОКИЙ' : 'ЖОҒАРЫ'}</span></div></div>;
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => { try { return localStorage.getItem('qbt-lang') === 'ru' ? 'ru' : 'kz'; } catch { return 'kz'; } });
  const [site, setSite] = useState<StoredSite>(loadSite);
  const [activeStage, setActiveStage] = useState<ConstructionStage>('foundation');
  const [toast, setToast] = useState(false);
  const t = (key: Parameters<typeof translate>[1]) => translate(lang, key);
  const currentTime = useMemo(() => new Intl.DateTimeFormat(lang === 'ru' ? 'ru-RU' : 'kk-KZ', { hour: '2-digit', minute: '2-digit' }).format(new Date()), [lang]);
  const riskColor = site.riskIndex >= 70 ? '#ff6b64' : site.riskIndex >= 45 ? '#ffc96b' : '#b7f36c';

  useEffect(() => { try { localStorage.setItem(STORE_KEY, JSON.stringify(site)); } catch { /* browser storage may be disabled */ } }, [site]);
  useEffect(() => { try { localStorage.setItem('qbt-lang', lang); } catch { /* browser storage may be disabled */ } }, [lang]);
  useEffect(() => { if (!toast) return; const timeout = window.setTimeout(() => setToast(false), 3200); return () => window.clearTimeout(timeout); }, [toast]);

  const pushRisk = (stage: ConstructionStage, result: InspectionResult) => {
    const impact = result.findings.reduce((sum, f) => sum + f.scheduleImpactDays, 0);
    const severityLift = result.status === 'BLOCKED' ? 18 : result.status === 'WARNING' ? 8 : -4;
    setSite(previous => ({
      ...previous,
      scheduleVarianceDays: Math.max(0, previous.scheduleVarianceDays + impact),
      riskIndex: Math.max(0, Math.min(100, previous.riskIndex + severityLift + Math.min(12, Math.ceil(impact / 2)))),
      openCriticalItems: Math.max(0, previous.openCriticalItems + (result.status === 'BLOCKED' ? 1 : result.status === 'APPROVED' && result.findings.every(f => f.severity === 'PASS') ? -1 : 0)),
      stageVerdicts: { ...previous.stageVerdicts, [stage]: result.status }, lastInspectionAt: result.analyzedAt,
      telemetryUpdatedAt: new Date().toISOString()
    }));
    setToast(true);
  };

  const stageList: Array<{ key: ConstructionStage; label: Parameters<typeof translate>[1] }> = [
    { key: 'foundation', label: 'foundation' }, { key: 'masonry', label: 'masonry' }, { key: 'mep', label: 'mep' }, { key: 'safety', label: 'safetyStage' }
  ];

  return <div className="app-shell">
    <header className="topbar">
      <a className="brand" href="#top" aria-label="Qyzylorda BuildTech OS"><span className="brand-mark"><Building2 size={18} /></span><span><b>{t('brand')}</b><small>{t('workstation')}</small></span></a>
      <div className="site-selector"><span className="site-selector-dot" /><span>{t('site')}</span><ChevronDown size={14} /></div>
      <div className="topbar-right"><div className="connection"><i />{t('localState')}</div><div className="top-time mono"><Clock3 size={13} />{currentTime} · KZO</div><button className="bell-button" aria-label={lang === 'ru' ? 'Уведомления' : 'Хабарландырулар'}><Bell size={16} /><i /></button><div className="language-switch" aria-label={lang === 'ru' ? 'Язык интерфейса' : 'Интерфейс тілі'}><button className={lang === 'ru' ? 'language-active' : ''} onClick={() => setLang('ru')}>{t('langRu')}</button><button className={lang === 'kz' ? 'language-active' : ''} onClick={() => setLang('kz')}>{t('langKz')}</button></div></div>
    </header>

    <main id="top" className="workstation">
      <div className="breadcrumb"><span>{t('brand')}</span><ArrowRight size={12} /><span>{lang === 'ru' ? 'ПРОИЗВОДСТВО' : 'ӨНДІРІС'}</span><ArrowRight size={12} /><strong>{lang === 'ru' ? 'ТЕХНИЧЕСКИЙ НАДЗОР' : 'ТЕХНИКАЛЫҚ ҚАДАҒАЛАУ'}</strong></div>
      <section className="site-strip">
        <div className="site-identity"><div className="site-icon"><Building2 size={20} /></div><div><h2>{t('site')}</h2><p><MapPin size={12} />{t('district')} <span className="site-code mono">KZO-17</span></p></div></div>
        <div className="site-metrics">
          <div className="site-metric"><span><Wind size={13} />{t('weather')}</span><strong className="mono">{site.windSpeedMps.toFixed(1)}<small> m/s</small></strong></div>
          <div className="site-metric"><span><ShieldCheck size={13} />{t('ppe')}</span><strong className="mono">{site.ppeCompliance}<small>%</small></strong></div>
          <div className="site-metric"><span><Activity size={13} />{t('schedule')}</span><strong className="mono metric-amber">+{site.scheduleVarianceDays}<small> {t('days')}</small></strong></div>
        <div className="risk-index" style={{ '--risk-color': riskColor } as CSSProperties}><span>{t('risk')}</span><strong className="mono">{site.riskIndex}<small>/100</small></strong></div>
        </div>
      </section>

      <div className="content-grid">
        <div className="main-column">
          <ViolationScanner lang={lang} siteContext={{ ...site, siteName: t('site') }} stage={activeStage} onStageChange={setActiveStage} onPushRisk={pushRisk} />
          <section className="stage-ledger" aria-label={t('gate')}>
            <div className="ledger-heading"><div><span className="micro-label">{t('gate')}</span><h2>{lang === 'ru' ? 'Состояние подписания' : 'Қол қою күйі'}</h2></div><span className="ledger-count mono">{Object.keys(site.stageVerdicts).length.toString().padStart(2,'0')} / 04</span></div>
            <div className="stage-ledger-list">{stageList.map(item => {
              const status = site.stageVerdicts[item.key];
              return <button key={item.key} className={`ledger-stage ${status ? `ledger-${status.toLowerCase()}` : ''} ${activeStage === item.key ? 'ledger-selected' : ''}`} onClick={() => { setActiveStage(item.key); document.getElementById('scanner')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }}><span className="ledger-stage-icon">{status === 'APPROVED' ? <CheckCircle2 size={15} /> : status === 'BLOCKED' ? <TriangleAlert size={15} /> : <CircleDot size={15} />}</span><span className="ledger-stage-name">{t(item.label)}</span><span className="ledger-stage-state mono">{status === 'APPROVED' ? (lang === 'ru' ? 'ПРИНЯТ' : 'ҚАБЫЛДАНДЫ') : status === 'BLOCKED' ? (lang === 'ru' ? 'БЛОК' : 'БҰҒАТ') : status === 'WARNING' ? (lang === 'ru' ? 'ПРОВЕРКА' : 'ТЕКСЕРУ') : (lang === 'ru' ? 'ОЖИДАНИЕ' : 'КҮТУ')}</span><ArrowRight size={14} /></button>;
            })}</div>
          </section>
        </div>
        <aside className="map-column">
          <section className="map-panel">
            <div className="map-heading"><div><span className="micro-label">{t('mapTitle')}</span><h2>{t('site')}</h2></div><div className="map-risk-score mono" style={{ color: riskColor }}>{site.riskIndex}<small>/100</small></div></div>
            <p className="map-subtitle">{t('mapSub')}</p>
            <RiskMap lang={lang} site={site} color={riskColor} />
            <div className="map-footer"><span><span className="map-legend-dot" style={{ background: riskColor }} />{lang === 'ru' ? 'Активная площадка' : 'Белсенді алаң'}</span><span className="mono"><Activity size={12} />{lang === 'ru' ? 'РИСК' : 'ҚАУІП'} {site.riskIndex}</span></div>
          </section>
          <section className="site-log-panel"><div className="site-log-heading"><span className="micro-label">{lang === 'ru' ? 'ПОСЛЕДНЕЕ СОБЫТИЕ' : 'СОҢҒЫ ОҚИҒА'}</span><span className="mono">{site.lastInspectionAt ? new Date(site.lastInspectionAt).toLocaleTimeString(lang === 'ru' ? 'ru-RU' : 'kk-KZ', { hour:'2-digit', minute:'2-digit' }) : '— — : — —'}</span></div>
            <div className="log-state"><div className={`log-state-symbol ${site.lastInspectionAt ? `log-${site.stageVerdicts[activeStage]?.toLowerCase() ?? 'warning'}` : ''}`}>{site.lastInspectionAt ? <CheckCircle2 size={17} /> : <Clock3 size={17} />}</div><div><strong>{site.lastInspectionAt ? (lang === 'ru' ? 'Инспекция передана в журнал' : 'Тексеру журналға енгізілді') : (lang === 'ru' ? 'Ожидается первая инспекция' : 'Алғашқы тексеру күтілуде')}</strong><p>{site.lastInspectionAt ? `${t('schedule')} +${site.scheduleVarianceDays} ${t('days')} · ${lang === 'ru' ? 'индекс риска' : 'қауіп индексі'} ${site.riskIndex}` : t('siteTelemetry')}</p></div></div>
          </section>
        </aside>
      </div>
      <footer className="page-footer"><span>{t('footer')}</span><span><i />{t('localMode')} · <span className="mono">{site.siteId.toUpperCase()}</span></span></footer>
    </main>
    <div className={`toast ${toast ? 'toast-visible' : ''}`} role="status"><CheckCircle2 size={17} />{t('pushed')}</div>
  </div>;
}

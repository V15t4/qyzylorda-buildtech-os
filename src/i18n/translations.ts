import type { Language } from '../services/violationAnalyzer';

export const translations = {
  ru: {
    brand: 'QYZYLORDA / BUILDTECH OS', workstation: 'Пульт строительного контроля', live: 'ОБЪЕКТ В РАБОТЕ', site: 'Демо-объект «Сырдарья»', district: 'Кызылорда · демонстрационная площадка', weather: 'ВЕТЕР НА ПЛОЩАДКЕ', ppe: 'СИЗ В СМЕНЕ', schedule: 'ОТСТАВАНИЕ ГРАФИКА', risk: 'ИНДЕКС РИСКА',
    scannerTitle: 'Технический надзор', scannerSub: 'Визуальная проверка этапа строительства', stage: 'ЭТАП ПРОВЕРКИ', foundation: 'Фундамент и монолит', masonry: 'Кладка и несущие стены', mep: 'MEP и инженерные сети', safetyStage: 'Охрана труда и периметр',
    dropTitle: 'Добавьте фото или видео с площадки', dropHelp: 'JPG, PNG, WebP · MP4, WebM, MOV · до 60 МБ', browse: 'Выбрать файл', drag: 'или перетащите сюда',
    demos: 'БЫСТРЫЕ ПРИМЕРЫ', demoCritical: 'Дефект монолита', demoSafety: 'СИЗ и периметр', demoCompliant: 'Этап принят', demoNote: 'Учебные кадры · можно заменить своей съёмкой',
    scan: 'Анализировать кадр', capture: 'Захватить кадр и проверить', analyzing: 'Проверяем кадр и телеметрию…', removeFile: 'Удалить файл', framePosition: 'ПОЗИЦИЯ КАДРА', selectedImage: 'ИЗОБРАЖЕНИЕ К ОБРАБОТКЕ',
    noResult: 'Загрузите снимок с площадки или захватите кадр видео. Результат будет учитывать выбранный этап, изображение и текущую телеметрию объекта.',
    result: 'ВЕРДИКТ ТЕХНАДЗОРА', verdictBlocked: 'ПОДПИСАНИЕ ЭТАПА ЗАБЛОКИРОВАНО', verdictWarning: 'ТРЕБУЕТСЯ ПРОВЕРКА', verdictApproved: 'ЭТАП ГОТОВ К ПРИЁМКЕ', confidence: 'УВЕРЕННОСТЬ', mode: 'РЕЖИМ', liveAi: 'LIVE AI', offline: 'ОФЛАЙН-РЕЗЕРВ',
    critical: 'КРИТИЧНО', high: 'ВЫСОКИЙ', medium: 'СРЕДНИЙ', pass: 'СООТВЕТСТВУЕТ', quality: 'ДЕФЕКТ КАЧЕСТВА', snip: 'ОТКЛОНЕНИЕ СН/СП', safety: 'БЕЗОПАСНОСТЬ / СИЗ', scheduleRisk: 'РИСК ГРАФИКА', evidence: 'ВИЗУАЛЬНОЕ СВИДЕТЕЛЬСТВО', reference: 'НОРМАТИВНАЯ ССЫЛКА', consequence: 'ПОСЛЕДСТВИЕ', action: 'НЕОБХОДИМОЕ ДЕЙСТВИЕ', impact: 'ВЛИЯНИЕ НА СРОК', days: 'дн.', noFindings: 'Отклонений не найдено.',
    pushRisk: 'Закрыть этап и передать риск объекту', pushed: 'Вердикт внесён в журнал объекта', scheduleSim: 'Симулятор календарного риска', scheduleSimSub: 'Сценарий после текущей инспекции', currentDelay: 'Отставание сейчас', projectedDelay: 'После этой инспекции', schedulePath: 'Этап / критический путь', gate: 'ШЛЮЗ ПРИЁМКИ ЭТАПА', gateOpen: 'МОЖНО ПОДПИСЫВАТЬ', gateReview: 'НУЖНА ПРОВЕРКА', gateLocked: 'ПОДПИСАНИЕ ЗАПРЕЩЕНО', mapTitle: 'Риск на карте объекта', mapSub: 'Индекс меняется после передачи вердикта',
    siteTelemetry: 'ТЕЛЕМЕТРИЯ ПЛОЩАДКИ', telemetryUpdated: 'Обновлено', openItems: 'Открытых критических пунктов', mapLoading: 'Загрузка карты…', mapAttribution: '© OpenStreetMap', langRu: 'RU', langKz: 'KZ', footer: 'ДАННЫЕ ОБЪЕКТА СОХРАНЯЮТСЯ ЛОКАЛЬНО В ЭТОМ БРАУЗЕРЕ',
    demoLabel: 'УЧЕБНЫЙ КАДР', selectedFile: 'ЗАГРУЖЕННЫЙ ФАЙЛ', videoHint: 'Поставьте видео на кадр, который нужно проверить.', noApi: 'Vision API не настроен: работает офлайн-резерв. Для локального запуска задайте ключ в .env.local; для публичного сайта подключите безопасный серверный proxy.', onTrack: 'БЕЗ ОТСТАВАНИЯ', localState: 'ДЕМО-ДАННЫЕ · ЛОКАЛЬНО', localMode: 'ДЕМО',
    severityCritical: 'КРИТИЧНО', severityHigh: 'ВЫСОКИЙ', severityMedium: 'СРЕДНИЙ', severityPass: 'СООТВЕТСТВУЕТ',
  },
  kz: {
    brand: 'QYZYLORDA / BUILDTECH OS', workstation: 'Құрылыс бақылау пульті', live: 'НЫСАНДА ЖҰМЫС ЖҮРІП ЖАТЫР', site: '«Сырдария» демо нысаны', district: 'Қызылорда · көрсетілім алаңы', weather: 'АЛАҢДАҒЫ ЖЕЛ', ppe: 'АУЫСЫМДАҒЫ ЖҚҚ', schedule: 'КЕСТЕДЕН КЕШІГУ', risk: 'ҚАУІП ИНДЕКСІ',
    scannerTitle: 'Техникалық қадағалау', scannerSub: 'Құрылыс кезеңін көрнекі тексеру', stage: 'ТЕКСЕРУ КЕЗЕҢІ', foundation: 'Іргетас және монолит', masonry: 'Қалау және көтергіш қабырғалар', mep: 'MEP және инженерлік желілер', safetyStage: 'Еңбек қауіпсіздігі және периметр',
    dropTitle: 'Алаңнан фото не бейне қосыңыз', dropHelp: 'JPG, PNG, WebP · MP4, WebM, MOV · 60 МБ дейін', browse: 'Файл таңдау', drag: 'немесе осы жерге сүйреп әкеліңіз',
    demos: 'ЖЫЛДАМ МЫСАЛДАР', demoCritical: 'Монолит ақауы', demoSafety: 'ЖҚҚ және периметр', demoCompliant: 'Кезең қабылданды', demoNote: 'Оқу кадрлары · жеке түсіріліммен ауыстыруға болады',
    scan: 'Кадрды талдау', capture: 'Кадрды түсіріп, тексеру', analyzing: 'Кадр мен телеметрия тексерілуде…', removeFile: 'Файлды өшіру', framePosition: 'КАДР ОРНЫ', selectedImage: 'ТАЛДАУҒА АРНАЛҒАН СУРЕТ',
    noResult: 'Алаңнан фото жүктеңіз не бейнеден кадр түсіріңіз. Нәтиже таңдалған кезеңді, суретті және нысанның ағымдағы телеметриясын ескереді.',
    result: 'ТЕХНИКАЛЫҚ ҚАДАҒАЛАУ ҮКІМІ', verdictBlocked: 'КЕЗЕҢГЕ ҚОЛ ҚОЮ БҰҒАТТАЛДЫ', verdictWarning: 'ТЕКСЕРУ ҚАЖЕТ', verdictApproved: 'КЕЗЕҢ ҚАБЫЛДАУҒА ДАЙЫН', confidence: 'СЕНІМДІЛІК', mode: 'РЕЖИМ', liveAi: 'LIVE AI', offline: 'ОФЛАЙН РЕЗЕРВ',
    critical: 'СЫНДЫ', high: 'ЖОҒАРЫ', medium: 'ОРТАША', pass: 'СӘЙКЕС', quality: 'САПА АҚАУЫ', snip: 'ҚН/СП АУЫТҚУЫ', safety: 'ҚАУІПСІЗДІК / ЖҚҚ', scheduleRisk: 'КЕСТЕ ҚАУПІ', evidence: 'КӨРНЕКІ ДӘЛЕЛ', reference: 'НОРМАТИВТІК СІЛТЕМЕ', consequence: 'САЛДАРЫ', action: 'ҚАЖЕТ ӘРЕКЕТ', impact: 'МЕРЗІМГЕ ӘСЕРІ', days: 'күн', noFindings: 'Ауытқулар табылмады.',
    pushRisk: 'Кезеңді бекітіп, қауіпті нысанға жіберу', pushed: 'Үкім нысан журналына енгізілді', scheduleSim: 'Күнтізбелік қауіп симуляторы', scheduleSimSub: 'Ағымдағы тексеруден кейінгі сценарий', currentDelay: 'Қазір кешігу', projectedDelay: 'Осы тексеруден кейін', schedulePath: 'Кезең / критикалық жол', gate: 'КЕЗЕҢДІ ҚАБЫЛДАУ ШЛЮЗІ', gateOpen: 'ҚОЛ ҚОЮҒА БОЛАДЫ', gateReview: 'ТЕКСЕРУ ҚАЖЕТ', gateLocked: 'ҚОЛ ҚОЮҒА ТЫЙЫМ САЛЫНҒАН', mapTitle: 'Нысан картасындағы қауіп', mapSub: 'Үкім жіберілгеннен кейін индекс өзгереді',
    siteTelemetry: 'АЛАҢ ТЕЛЕМЕТРИЯСЫ', telemetryUpdated: 'Жаңартылды', openItems: 'Ашық сындарлы тармақтар', mapLoading: 'Карта жүктелуде…', mapAttribution: '© OpenStreetMap', langRu: 'RU', langKz: 'KZ', footer: 'НЫСАН ДЕРЕКТЕРІ ОСЫ БРАУЗЕРДЕ ЖЕРГІЛІКТІ САҚТАЛАДЫ',
    demoLabel: 'ОҚУ КАДРЫ', selectedFile: 'ЖҮКТЕЛГЕН ФАЙЛ', videoHint: 'Тексерілетін кадрға бейнені қойыңыз.', noApi: 'Vision API бапталмаған: офлайн резерв жұмыс істейді. Жергілікті іске қосу үшін .env.local ішіне кілт енгізіңіз; жария сайтқа қауіпсіз серверлік proxy қосыңыз.', onTrack: 'КЕШІГУ ЖОҚ', localState: 'ДЕМО ДЕРЕК · ЖЕРГІЛІКТІ', localMode: 'ДЕМО',
    severityCritical: 'СЫНДЫ', severityHigh: 'ЖОҒАРЫ', severityMedium: 'ОРТАША', severityPass: 'СӘЙКЕС',
  }
} as const;

export type TranslationKey = keyof typeof translations.ru;
export const translate = (lang: Language, key: TranslationKey): string => translations[lang][key];

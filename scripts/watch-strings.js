// Writes the Watch app's and the complication's Localizable.strings (targets/*/<lang>.lproj) from the
// phone's dictionaries, so the Watch says the same words in every language the app ships.
// Run `node scripts/watch-strings.js` after changing any of the words listed below.
const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const root = path.join(__dirname, '..');
const load = (lang) => {
  const src = fs.readFileSync(path.join(root, 'src/i18n/locales', `${lang}.ts`), 'utf8');
  const js = ts.transpileModule(src.replace(/^import.*$/m, ''), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const m = { exports: {} };
  new Function('module', 'exports', 'require', js)(m, m.exports, () => ({}));
  return m.exports.default;
};
const NEW = {
  saved: {
    en: 'Saved on your watch. Your iPhone gets it when it is near.',
    de: 'Auf deiner Uhr gespeichert. Dein iPhone bekommt es, sobald es in der Nähe ist.',
    es: 'Guardado en tu reloj. Tu iPhone lo recibirá cuando esté cerca.',
    fr: "Enregistré sur votre montre. Votre iPhone le recevra dès qu'il sera à proximité.",
    it: "Salvato sull'orologio. Il tuo iPhone lo riceve quando è vicino.",
    ja: 'ウォッチに保存しました。iPhoneが近くにあるときに届きます。',
    ko: '워치에 저장했어요. iPhone이 가까이 있으면 전달돼요.',
    nl: 'Opgeslagen op je horloge. Je iPhone krijgt het zodra hij in de buurt is.',
    pt: 'Salvo no seu relógio. Seu iPhone recebe quando estiver por perto.',
    zh: '已保存在手表上。iPhone 在附近时会收到。',
  },
  about: {
    en: 'Time since the last feed, or the feed being timed.',
    de: 'Zeit seit der letzten Mahlzeit oder die laufende Mahlzeit.',
    es: 'Tiempo desde la última toma, o la toma en curso.',
    fr: 'Temps depuis la dernière tétée, ou la tétée en cours.',
    it: "Tempo dall'ultima poppata, o la poppata in corso.",
    ja: '前回の授乳からの時間、または計測中の授乳。',
    ko: '마지막 수유 후 지난 시간, 또는 진행 중인 수유.',
    nl: 'Tijd sinds de laatste voeding, of de voeding die nu loopt.',
    pt: 'Tempo desde a última mamada, ou a mamada em andamento.',
    zh: '距上次喂奶的时间，或正在计时的喂奶。',
  },
};
// key on the Watch: [phone key, with {side} turned into %@]
const fromPhone = (k) => [k.replace('{side}', '%@'), k];
const WATCH = ['left', 'right', 'Left', 'Right', 'Done', 'Baby', 'Next feed in', 'Since the last feed started', 'No feeds yet', 'Sent to your iPhone',
  'Paused on the {side}', 'Feeding on the {side}', 'Ended on the {side}'].map(fromPhone);
const WIDGET = ['left', 'right', 'Baby', 'No feeds yet', 'Since last feed', 'Paused on the {side}', 'Feeding on the {side}', 'Start on the {side}'].map(fromPhone);
const LPROJ = { en: 'en', de: 'de', es: 'es', fr: 'fr', it: 'it', ja: 'ja', ko: 'ko', nl: 'nl', pt: 'pt', zh: 'zh-Hans' };
const esc = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
for (const [lang, dir] of Object.entries(LPROJ)) {
  const dict = lang === 'en' ? {} : load(lang);
  const word = (phoneKey) => {
    if (lang === 'en') return phoneKey.replace('{side}', '%@');
    const v = dict[phoneKey];
    if (!v) throw new Error(`${lang} is missing ${phoneKey}`);
    return v.replace('{side}', '%@');
  };
  const write = (target, pairs, extra) => {
    const lines = pairs.map(([k, pk]) => `"${esc(k)}" = "${esc(word(pk))}";`);
    for (const [k, v] of extra) lines.push(`"${esc(k)}" = "${esc(v)}";`);
    const out = path.join(root, 'targets', target, `${dir}.lproj`);
    fs.mkdirSync(out, { recursive: true });
    fs.writeFileSync(path.join(out, 'Localizable.strings'), `/* Made from the phone's translations by the Watch strings script. */\n${lines.join('\n')}\n`);
  };
  write('watch', WATCH, [[NEW.saved.en, NEW.saved[lang]]]);
  write('watch-widget', WIDGET, [[NEW.about.en, NEW.about[lang]], ['Nuzzle', 'Nuzzle']]);
}
console.log('ok');

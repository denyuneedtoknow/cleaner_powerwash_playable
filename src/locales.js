/**
 * Локалізації. Ключ — код мови (з webpack DefinePlugin: language).
 * У компонентах: localizationMap.get(lang).key або fallback localizationMap.get("en").
 */
const data = {
  en: {
    title: "Clean Up\nYour\nMails",
  },
  sp: {
    title: "Limpia\nTus\nCorreos",
  },
};

const localizationMap = new Map(Object.entries(data));
export default localizationMap;

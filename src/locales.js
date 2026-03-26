/**
 * Локалізації. Ключ — код мови (з webpack DefinePlugin: language).
 * У компонентах: localizationMap.get(lang).key або fallback localizationMap.get("en").
 */
const data = {
  en: {
    title: "Clean Up\nYour\nMails",
    dragHint: "Drag to clean your device",
    cta: "Clean My Device",
    winTitle: "Looks easy? It is.",
  },
  sp: {
    title: "Limpia\nTus\nCorreos",
    dragHint: "Arrastra para limpiar tu dispositivo",
    cta: "Limpiar Mi Dispositivo",
    winTitle: "¿Parece fácil? Lo es.",
  },
};

const localizationMap = new Map(Object.entries(data));
export default localizationMap;

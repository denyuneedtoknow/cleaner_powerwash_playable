/**
 * Локалізації для AppleStorage. Ключ — код мови (language з webpack DefinePlugin).
 * Використання: storageLocalization.get(lang) або fallback .get("en").
 */
const data = {
  en: {
    title: "iPhone",
    summaryUsed: "{{used}} GB of {{total}} GB Used",
    summaryFree: "{{free}} GB Free",
    segmentApps: "Apps",
    segmentSystemData: "iOs",
    segmentMedia: "Media",
    segmentMessages: "Messages",
    segmentFree: "Free",
  },
  sp: {
    title: "iPhone",
    summaryUsed: "{{used}} GB de {{total}} GB usados",
    summaryFree: "{{free}} GB libres",
    segmentApps: "Apps",
    segmentSystemData: "iOs",
    segmentMedia: "Medios",
    segmentMessages: "Mensajes",
    segmentFree: "Libre",
  },
};

const storageLocalizationMap = new Map(Object.entries(data));
export default storageLocalizationMap;

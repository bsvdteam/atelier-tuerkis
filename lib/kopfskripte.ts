/** Läuft im <head> vor dem ersten Bild: gespeicherten Look setzen, damit nichts aufblitzt. Standard ist Papier (weiss), Türkis nur wenn gewählt, die Verwaltung ist immer Papier. */
export const LOOK_SKRIPT = `try{if(!location.pathname.startsWith("/verwaltung")&&localStorage.getItem("at-look")==="tuerkis")document.documentElement.dataset.theme="tuerkis"}catch(e){}`;

/** Browserleiste (theme-color) je Look: Papier ist der Grund der Seite, Türkis der Grund des türkisen Looks. */
export const BROWSERFARBE = { papier: "#F6F4EF", tuerkis: "#C4EEE6" } as const;

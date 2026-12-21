/** Läuft im <head> vor dem ersten Bild: gespeicherten Look setzen, damit nichts aufblitzt. Standard ist Türkis, die Verwaltung ist immer Papier. */
export const LOOK_SKRIPT = `try{if(location.pathname.startsWith("/verwaltung")||localStorage.getItem("at-look")==="papier")delete document.documentElement.dataset.theme}catch(e){}`;

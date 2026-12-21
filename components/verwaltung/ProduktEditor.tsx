"use client";

import clsx from "clsx";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { ProduktInhalt } from "@/components/shop/ProduktKachel";
import { useAufklappen } from "@/components/ui/Auswahl";
import { Ico } from "@/components/ui/Ico";
import type { Darstellung, Product, ProduktBlock, Sichtbarkeit, Verfuegbarkeit, Vorlage } from "@/lib/data/types";
import { slugify } from "@/lib/slug";
import { kontaktAnsicht } from "@/lib/kontakt";
import { personVonId } from "@/lib/techniken";
import { BLOCK, BLOCK_TYPEN, blockVoll, leeresProdukt, mitVorlage, neuerBlock, VORLAGE_ZU, VORLAGEN, WIRKUNG_ZU } from "@/lib/verwaltung/vorlagen";
import { KATEGORIEN, STAND_FARBE, weitereWerke, werkDetail, werkKarte } from "@/lib/werke";
import { Abschnitt, Flaeche, Leer, PersonWahl, SchalterZeile, useZiehen, VorschauLabel, Wahlknopf, ZahlFeld, ZeilenKnoepfe } from "./bausteine";
import { BilderFeld } from "./BilderFeld";
import { Bauplan, EditorRahmen } from "./EditorRahmen";
import { Speicherleiste } from "./Speicherleiste";
import { useEntwurf, useKrume } from "./useEntwurf";
import { useLoeschen } from "./useLoeschen";
import { useVerwaltung } from "./Verwaltung";
import { Vorschau } from "./Vorschau";

const FORMATE = [
  ["auto", "auto", "h-[26px] w-[20px]"],
  ["3 / 4", "hoch", "h-[26px] w-[20px]"],
  ["1 / 1", "quadrat", "size-[26px]"],
  ["4 / 3", "quer", "h-[20px] w-[26px]"],
  ["5 / 7", "karte", "h-[26px] w-[19px]"],
] as const;
const WIRKUNGEN: Darstellung[] = ["paper", "obj", "plain"];
const STAENDE: Verfuegbarkeit[] = ["frei", "reserviert", "verkauft"];

export function ProduktEditor({ id }: { id?: string }) {
  const t = useTranslations("verwaltung.produkt");
  const { store } = useVerwaltung();
  const da = store.products.find((p) => p.id === id);
  if (id && !da) {
    return (
      <Flaeche titel={t("bearbeiten")} text="">
        <Leer bild="etikett" titel={t("gibtsNicht")} text="">
          <Link className="btn btn-tq btn-a" href="/verwaltung/produkte">
            <span>{t("zurListe")}</span>
          </Link>
        </Leer>
      </Flaeche>
    );
  }
  return <Formular vorlage={da} key={id ?? "neu"} />;
}

function Formular({ vorlage }: { vorlage?: Product }) {
  const t = useTranslations("verwaltung.produkt");
  const f = useTranslations("verwaltung.produkt.feld");
  const ed = useTranslations("verwaltung.editor");
  const d = useTranslations("daten");
  const { store, heute, tun, melden, verlassen } = useVerwaltung();
  const router = useRouter();
  const loeschen = useLoeschen();
  const { e, setze, aendere, gespeichert, adresseGeben, offen } = useEntwurf<Product>(() => vorlage ?? leeresProdukt());
  const [titelFehlt, setTitelFehlt] = useState(false);
  const [vorschau, setVorschau] = useState(false);
  const { auf, setAuf, ref: menuRef } = useAufklappen();
  const ziehen = useZiehen(e.blocks, (blocks) => setze({ blocks }));

  const imStore = store.products.find((p) => p.id === e.id);
  const neu = !imStore;
  useKrume(e.title || t("neu"));

  const blockName = (b: Pick<ProduktBlock, "t">) => t(`block.${b.t}.name`);
  const blockSetzen = (i: number, teil: Partial<ProduktBlock>) => setze({ blocks: e.blocks.map((x, j) => (j === i ? { ...x, ...teil } : x)) });
  const blockWert = (b: ProduktBlock) => {
    if (b.t === "artist") return personVonId(b.who).name;
    const masse = [b.b, b.h, b.tt].filter(Boolean).join(" × ");
    return b.t === "masse" ? masse && `${masse} cm` : b.text.trim();
  };
  const vorlageWaehlen = (tpl: Vorlage, teil: Partial<Product> = {}) => {
    aendere((alt) => ({ ...mitVorlage({ ...alt, ...teil }, tpl), ...teil }));
    if (tpl !== e.tpl) melden(t("vorlageNeu", { name: t(`vorlage.${tpl}.name`) }));
  };

  const speichern = async (status: Sichtbarkeit) => {
    if (!e.title.trim()) {
      setTitelFehlt(true);
      melden(f("nameFehlt"));
      const feld = document.getElementById("werk-titel");
      feld?.scrollIntoView({ block: "center", behavior: "smooth" });
      feld?.focus({ preventScroll: true });
      return;
    }
    setTitelFehlt(false);
    const produkt: Product = { ...e, title: e.title.trim(), status };
    aendere((alt) => ({ ...alt, title: alt.title.trim(), status }));
    if (!(await tun({ art: "produkt.speichern", produkt }))) return;
    gespeichert(produkt);
    if (neu) adresseGeben("/verwaltung/produkte");
    melden(status === "on" ? t("gespeichert") : ed("entwurfGespeichert"));
  };

  const karte = werkKarte(e, d);
  const online = store.products.filter((p) => p.status === "on");
  const technik = werkDetail(e, d).technik;
  const passenderKurs = store.courses.filter((c) => c.status === "on" && c.date >= heute && c.tech === technik).sort((a, b) => a.date.localeCompare(b.date))[0];

  return (
    <>
      <Flaeche titel={t(neu ? "neu" : "bearbeiten")} text={t("text")}>
        <EditorRahmen
          vorschau={
            <>
              <VorschauLabel text={t("aufbau")} />
              <Bauplan typ="produkt" />
              <VorschauLabel text={t("imShop")} live={ed("jetzt")} />
              <div className="pv-card s-shop" data-zc="karte">
                <button type="button" className="pc w-full border-0 bg-transparent p-0 text-left" onClick={() => setVorschau(true)}>
                  <ProduktInhalt w={{ ...karte, meta: karte.meta || t("metaLeer") }} />
                </button>
              </div>
              <VorschauLabel text={t("imDetail")} />
              <div className="pvp" data-zc="inhalt">
                {e.blocks.map((b) => (
                  <div className={clsx("pvp-r", !blockWert(b) && "is-empty")} key={b.id}>
                    <small>{blockName(b)}</small>
                    <span>{blockWert(b) || t("nochLeer")}</span>
                  </div>
                ))}
              </div>
              <button type="button" className="btn btn-ghost btn-a btn-block" onClick={() => setVorschau(true)}>
                <Ico n="vergroessern" s={15} />
                <span>{ed("ganzeSeite")}</span>
              </button>
            </>
          }
        >
          <Abschnitt nr={1} zonen="kopf karte" titel={t("grund.titel")} text={t("grund.text")} wo={t("grund.wo")}>
            <div className="fg">
              <label className="f full">
                <span>{f("name")}</span>
                <input id="werk-titel" className={clsx("in", titelFehlt && "err")} type="text" maxLength={80} value={e.title} onChange={(ev) => setze({ title: ev.target.value })} placeholder={f("namePh")} aria-invalid={titelFehlt} autoFocus={neu} />
                {titelFehlt && !e.title.trim() && <span className="errt">{f("nameFehlt")}</span>}
              </label>
              <div className="f full" role="group" aria-label={f("kategorie")}>
                <span>
                  {f("kategorie")} <small>{f("kategorieInfo")}</small>
                </span>
                <div className="segs">
                  {KATEGORIEN.map((c) => (
                    <Wahlknopf an={e.cat === c} onWahl={() => c !== e.cat && vorlageWaehlen(VORLAGE_ZU[c], { cat: c, look: e.look === WIRKUNG_ZU[e.cat] ? WIRKUNG_ZU[c] : e.look })} key={c}>
                      {d(`kategorie.${c}`)}
                    </Wahlknopf>
                  ))}
                </div>
              </div>
              <label className="f">
                <span>{f("preis")}</span>
                <ZahlFeld chf wert={e.price} onWert={(price) => setze({ price })} placeholder="0" />
              </label>
              <div className="f" role="group" aria-label={f("verfuegbar")}>
                <span>{f("verfuegbar")}</span>
                <div className="segs segs-eq">
                  {STAENDE.map((a) => (
                    <Wahlknopf an={e.avail === a} farbe={STAND_FARBE[a]} onWahl={() => setze({ avail: a })} key={a}>
                      {d(`stand.${a}`)}
                    </Wahlknopf>
                  ))}
                </div>
              </div>
            </div>
            <SchalterZeile cls="trow-top" an={e.unikat} onWechsel={() => setze({ unikat: !e.unikat })} titel={f("unikat")} text={f("unikatText")} />
          </Abschnitt>

          <Abschnitt nr={2} zonen="karte" titel={t("darstellung.titel")} text={t("darstellung.text")} wo={t("darstellung.wo")}>
            <div className="f full" role="group" aria-label={f("format")}>
              <span>{f("format")}</span>
              <div className="fmts">
                {FORMATE.map(([ar, key, cls]) => (
                  <button type="button" className={clsx("fmt", ar === "auto" && "is-auto", e.ar === ar && "is-on")} aria-pressed={e.ar === ar} onClick={() => setze({ ar })} key={ar}>
                    <span className="fmt-v">
                      <i className={cls} />
                    </span>
                    <b>{t(`format.${key}.name`)}</b>
                    <small>{t(`format.${key}.text`)}</small>
                  </button>
                ))}
              </div>
            </div>
            <div className="f full" role="group" aria-label={f("wirkung")}>
              <span>{f("wirkung")}</span>
              <div className="fmts fmts-3">
                {WIRKUNGEN.map((w) => (
                  <button type="button" className={clsx("fmt", e.look === w && "is-on")} aria-pressed={e.look === w} onClick={() => setze({ look: w })} key={w}>
                    <span className="fmt-v">
                      <i className={`lk lk-${w}`} />
                    </span>
                    <b>{t(`wirkung.${w}.name`)}</b>
                    <small>{t(`wirkung.${w}.text`)}</small>
                  </button>
                ))}
              </div>
            </div>
          </Abschnitt>

          <Abschnitt nr={3} zonen="bild karte" titel={t("bilder.titel")} text={t("bilder.text")} wo={t("bilder.wo")}>
            <BilderFeld bilder={e.imgs} onNeu={(fn) => aendere((alt) => ({ ...alt, imgs: fn(alt.imgs) }))} />
          </Abschnitt>

          <Abschnitt nr={4} zonen="inhalt" titel={t("inhalt.titel")} text={t("inhalt.text")} wo={t("inhalt.wo")}>
            <div className="f mb-2">
              <span>{f("vorlage")}</span>
            </div>
            <div className="tpl">
              {VORLAGEN.map((v) => (
                <button type="button" className={clsx(e.tpl === v && "is-on")} aria-pressed={e.tpl === v} onClick={() => vorlageWaehlen(v)} key={v}>
                  <b>{t(`vorlage.${v}.name`)}</b>
                  <small>{t(`vorlage.${v}.text`)}</small>
                </button>
              ))}
            </div>
            <div className="f blk-lab">
              <span>
                {f("bloecke")} <small>{f("ausgefuellt", { n: e.blocks.filter(blockVoll).length, total: e.blocks.length })}</small>
              </span>
            </div>
            <div className="blocks">
              {e.blocks.map((b, i) => (
                <div className={clsx("blk", blockVoll(b) && "is-filled")} key={b.id} {...ziehen.zeile(i)}>
                  <div className="blk-h">
                    <span className="grip" {...ziehen.griff(i)} title={ed("ziehen")}>
                      <Ico n="griff" s={14} />
                    </span>
                    <span className="bi">
                      <Ico n={BLOCK[b.t].ico} s={15} />
                    </span>
                    <span className="blk-t">
                      <b>{blockName(b)}</b>
                      <small>{t(`block.${b.t}.text`)}</small>
                    </span>
                    <ZeilenKnoepfe
                      liste={e.blocks}
                      i={i}
                      onNeu={(blocks) => setze({ blocks })}
                      onWeg={() => {
                        setze({ blocks: e.blocks.filter((_, j) => j !== i) });
                        melden(t("blockWeg", { name: blockName(b) }));
                      }}
                    />
                  </div>
                  <div className="blk-b" style={{ "--cols": b.t === "masse" ? 3 : 1 }}>
                    {b.t === "artist" ? (
                      <div className="f">
                        <span>{t("block.artist.feld.who")}</span>
                        <PersonWahl wert={b.who} onWahl={(who) => blockSetzen(i, { who })} />
                      </div>
                    ) : (
                      BLOCK[b.t].felder.map(({ k, art }) => {
                        const ph = t(`block.${b.t}.ph.${k}`);
                        return (
                          <label className="f" key={k}>
                            <span>{t(`block.${b.t}.feld.${k}`)}</span>
                            {art === "zahl" ? (
                              <ZahlFeld wert={b[k]} onWert={(w) => blockSetzen(i, { [k]: w })} placeholder={ph} />
                            ) : art === "area" ? (
                              <textarea className="in" rows={3} maxLength={2000} value={b[k]} onChange={(ev) => blockSetzen(i, { [k]: ev.target.value })} placeholder={ph} />
                            ) : (
                              <input className="in" type="text" maxLength={300} value={b[k]} onChange={(ev) => blockSetzen(i, { [k]: ev.target.value })} placeholder={ph} />
                            )}
                          </label>
                        );
                      })
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="bm-w" ref={menuRef}>
              <button type="button" className="addl" onClick={() => setAuf(!auf)} aria-expanded={auf} disabled={BLOCK_TYPEN.every((x) => e.blocks.some((b) => b.t === x))}>
                <Ico n="plus" s={14} />
                <span>{f("blockNeu")}</span>
              </button>
              {auf && (
                <div className="bmenu">
                  {BLOCK_TYPEN.map((x) => {
                    const da = e.blocks.some((b) => b.t === x);
                    return (
                      <button
                        type="button"
                        className={clsx("bm-i", da && "is-used")}
                        disabled={da}
                        onClick={() => {
                          setze({ blocks: [...e.blocks, neuerBlock(x)] });
                          setAuf(false);
                        }}
                        key={x}
                      >
                        <span className="bi">
                          <Ico n={BLOCK[x].ico} s={15} />
                        </span>
                        <span>
                          <b>{t(`block.${x}.name`)}</b>
                          <small>{t(`block.${x}.text`)}</small>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </Abschnitt>
        </EditorRahmen>
      </Flaeche>
      <Speicherleiste
        neu={neu}
        offen={offen}
        live={imStore?.status === "on" ? `/shop/${imStore.slug}` : null}
        speichern={t("speichern")}
        onSpeichern={() => speichern("on")}
        onEntwurf={() => speichern("draft")}
        onVorschau={() => setVorschau(true)}
        onLoeschen={() => (neu ? verlassen(() => router.push("/verwaltung/produkte")) : loeschen({ typ: "produkt", produkt: imStore }, "/verwaltung/produkte"))}
      />
      {vorschau && (
        <Vorschau
          entwurf={{ typ: "werk", produkt: e, weitere: weitereWerke(e, online), kurs: passenderKurs ?? null, wa: kontaktAnsicht(store.contact).wa }}
          pfad={`/shop/${slugify(e.title) || "neu"}`}
          text={t("vorschau")}
          onZu={() => setVorschau(false)}
        />
      )}
    </>
  );
}

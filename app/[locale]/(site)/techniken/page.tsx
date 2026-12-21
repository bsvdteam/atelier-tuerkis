import clsx from "clsx";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { KursKachel } from "@/components/kurse/KursKachel";
import { AnfrageHinweis } from "@/components/ui/AnfrageHinweis";
import { Bild } from "@/components/ui/Bild";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { TechnikZeichnung } from "@/components/ui/TechnikZeichnung";
import { Link } from "@/i18n/navigation";
import { kursKarten } from "@/lib/data/repo";
import { seo } from "@/lib/seo";
import { TECHNIKEN } from "@/lib/techniken";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("techniken");
  return seo({ titel: t("techniken"), beschreibung: t("dieseFuenfTechnikenBieten"), pfad: "/techniken" });
}

export default async function TechnikenPage() {
  const [t, kurse] = await Promise.all([getTranslations("techniken"), kursKarten()]);
  const besonders = kurse.filter((c) => c.dated && (c.kind === "saison" || c.kind === "spezial")).slice(0, 4);
  return (
    <main className="s-techniken" id="inhalt">
      <section className="ph">
        <div className="wrap">
          <div className="ph-grid">
            <div>
              <span className="label sec-label">
                <b>{t("techniken")}</b>
                <i />
                {t("dasGanzeJahr")}
              </span>
              <h1 className="serif h1 enter">{t.rich("wasMoechtestDuAusprobieren", rich)}</h1>
            </div>
            <div className="enter">
              <p className="intro">{t("dieseFuenfTechnikenBieten")}</p>
            </div>
          </div>
        </div>
      </section>
      <section className="tsec">
        <div className="wrap">
          <div className="tiles">
            {TECHNIKEN.map((x, i) => {
              const naechster = kurse.find((c) => c.dated && c.tech === x.id);
              return (
                <Link className={clsx("tile rv", i < 2 && "big")} style={{ "--c": x.farbe }} href={`/techniken/${x.slug}`} key={x.id}>
                  <span className="tile-vis">
                    <TechnikZeichnung id={x.id} />
                    <span className="label tile-num">{`0${i + 1}`}</span>
                  </span>
                  <span className="tile-body">
                    <span className="serif tile-name">{x.name}</span>
                    <span className="tile-desc">{t(`kurz.${x.id}`)}</span>
                  </span>
                  <span className="tile-foot">
                    <span>
                      <i className="dot" style={{ background: x.farbe }} />
                      {naechster ? t("naechsterKurs", { datum: naechster.datumKurz }) : t("buehne.terminFolgt")}
                    </span>
                    <span className="go">
                      <Ico n="pfeil" s={14} />
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="sec-s">
        <div className="wrap">
          <div className="sec-top">
            <span className="label sec-label">
              <b>{t("mehr")}</b>
              <i />
              {t("ohneFesteTechnik")}
            </span>
            <h2 className="serif h2 rv">{t.rich("saisonalUndBesonders", rich)}</h2>
            <p className="mute rv">{t("mancheKurseGibtEs")}</p>
          </div>
          {besonders.length > 0 && (
            <div className={besonders.length > 3 ? "cards4" : "cards3"}>
              {besonders.map((c) => (
                <KursKachel c={c} key={c.id} />
              ))}
            </div>
          )}
          <Link className="kwm rv" href="/kreativwerkstatt">
            <figure className="crop size-20 flex-none min-[1001px]:size-[120px]">
              <Bild k="kreativ" sizes="120px" />
            </figure>
            <span className="kwm-b">
              <span className="label">{t("fuerKinderJedenMittwoch")}</span>
              <span className="serif">{t("kreativwerkstatt")}</span>
              <span className="mute">{t("jedeWocheEinNeues")}</span>
            </span>
            <span className="go">
              <Ico n="pfeil" s={14} />
            </span>
          </Link>
          <AnfrageHinweis titel={t("nichtSicherWasZu")} text={t("schreibUnsWoraufDu")} knopf={t("kursAnfragen")} />
        </div>
      </section>
    </main>
  );
}

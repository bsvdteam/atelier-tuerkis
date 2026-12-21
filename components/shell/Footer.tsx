import { getTranslations } from "next-intl/server";
import { Ico } from "@/components/ui/Ico";
import { rich } from "@/components/ui/rich";
import { Link } from "@/i18n/navigation";
import { kontakt } from "@/lib/data/repo";
import { buildTelUrl, buildWhatsAppUrl } from "@/lib/whatsapp";
import { CookieLink, KlangLink, NachOben } from "./FussKnoepfe";
import { JetztInDegersheim } from "./JetztInDegersheim";
import { Skulptur } from "./Skulptur";

const ANGEBOT = ["kurse", "kreativwerkstatt", "techniken", "auszeit", "raeume", "firmen", "gutscheine"];

export async function Footer() {
  const t = await getTranslations("huelle");
  const k = await kontakt();
  const waHallo = buildWhatsAppUrl(k.wa, t("waHallo"));
  const [strasse, ort] = k.addr.split(/,\s*/);
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-head">
          <h2 className="serif foot-q rv">{t.rich("bisBald", rich)}</h2>
          <div className="rv">
            <p>{t("bisBaldText")}</p>
            <div className="actions">
              <Link className="btn btn-paper" href="/kurse">
                <span>{t("kursFinden")}</span>
                <Ico n="pfeil" s={14} />
              </Link>
              <a className="btn btn-line-d" href={waHallo} target="_blank" rel="noopener">
                <Ico n="whatsapp" s={15} />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
        <Skulptur />
        <div className="foot-cols">
          <nav className="fcol" aria-label={t("nav.angebot")}>
            <span className="label">{t("nav.angebot")}</span>
            {ANGEBOT.map((x) => (
              <Link href={`/${x}`} key={x}>
                {t(`nav.${x}`)}
              </Link>
            ))}
          </nav>
          <nav className="fcol" aria-label={t("nav.atelier")}>
            <span className="label">{t("nav.atelier")}</span>
            <Link href="/atelier">{t("ueberUns")}</Link>
            <Link href="/shop">{t("nav.shop")}</Link>
            <Link href="/anfrage">{t("kursAnfragen")}</Link>
            <Link href="/">{t("startseite")}</Link>
          </nav>
          <div className="fcol">
            <span className="label">{t("kontakt")}</span>
            <span>{t("atelierTuerkis")}</span>
            <span className="m">
              {strasse}
              {ort && (
                <>
                  <br />
                  {ort}
                </>
              )}
            </span>
            <a href={waHallo} target="_blank" rel="noopener">
              <Ico n="whatsapp" s={14} />
              <span>WhatsApp</span>
            </a>
            <a href={`mailto:${k.mail}`}>
              <Ico n="mail" s={14} />
              <span>{t("eMail")}</span>
            </a>
            <a href={buildTelUrl(k.wa)}>
              <Ico n="telefon" s={14} />
              <span>{k.wa}</span>
            </a>
            {k.insta && (
              <a href={k.insta.startsWith("http") ? k.insta : `https://instagram.com/${k.insta.replace(/^@/, "")}`} target="_blank" rel="noopener">
                <Ico n="instagram" s={14} />
                <span>Instagram</span>
              </a>
            )}
          </div>
          <JetztInDegersheim adresse={k.addr} />
        </div>
        <div className="foot-bot">
          <span>{t("copyright", { jahr: String(new Date().getFullYear()) })}</span>
          <div className="foot-legal">
            <Link href="/impressum">{t("impressum")}</Link>
            <Link href="/datenschutz">{t("datenschutz")}</Link>
            <Link href="/agb">{t("agb")}</Link>
            <CookieLink />
            <KlangLink />
          </div>
          <NachOben />
        </div>
      </div>
    </footer>
  );
}

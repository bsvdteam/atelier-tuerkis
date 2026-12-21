import "react";

// CSS-Variablen im style-Attribut erlauben: style={{ "--k": farbe }}
declare module "react" {
  interface CSSProperties {
    [key: `--${string}`]: string | number | undefined;
  }
}

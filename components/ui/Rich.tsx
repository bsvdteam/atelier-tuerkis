import { Fragment } from "react";

/**
 * Text aus dem Admin mit kleiner Auszeichnung:
 * *Wort* → farbig unterstrichen (bzw. wackelnd bei Kindern), Zeilenumbruch → <br>.
 */
export function Rich({ text, kids }: { text: string; kids?: boolean }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {line.split(/(\*[^*]+\*)/g).map((part, j) =>
            /^\*[^*]+\*$/.test(part) ? (
              kids
                ? <span key={j} className="wiggle rich-kids">{part.slice(1, -1)}</span>
                : <span key={j} className="squiggle-word">{part.slice(1, -1)}</span>
            ) : (
              <Fragment key={j}>{part}</Fragment>
            ),
          )}
        </Fragment>
      ))}
    </>
  );
}

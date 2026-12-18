import { wordParts } from '../../data/trickyWords';

/** The word with its tricky part underlined, the way the school's readers print it. */
export function TrickyWordText({ parts }: { parts: string }) {
  return (
    <>
      {wordParts(parts).map((part, i) =>
        part.tricky ? (
          <span key={i} className="tricky-part">
            {part.text}
          </span>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}

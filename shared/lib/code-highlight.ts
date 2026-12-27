export type CodeToken = { from: number; to: number; kind: string };

const KEYWORDS = "and|async|await|break|case|catch|class|const|continue|def|do|else|elseif|end|export|extends|finally|for|from|function|if|import|in|interface|let|local|new|not|or|return|switch|then|throw|try|type|var|while|yield";

const PATTERN = new RegExp(
  [
    String.raw`(?<comment>(?<![^\s])(?:\/\/|--(?=\s)|#(?=[\s!]))[^\r\n]*|\/\*[\s\S]*?\*\/)`,
    String.raw`(?<string>"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|${"`"}(?:[^${"`"}\\]|\\.)*${"`"})`,
    String.raw`(?<variable>\$\{?[A-Za-z_]\w*\}?)`,
    String.raw`(?<keyword>(?<![\w-])(?:${KEYWORDS})(?![\w-]))`,
    String.raw`(?<number>(?<![\w-])(?:\d+(?:\.\d+)?|true|false|null|nil|undefined)(?![\w-]))`,
    String.raw`(?<function>\b[A-Za-z_]\w*(?=\())`,
    String.raw`(?<property>(?<=[{,]\s*)\b[A-Za-z_]\w*(?=\s*(?::|=(?!=))))`,
    String.raw`(?<operator>\.\.|[=!<>~]=|=|&&|\|\||(?<=\s)[-+*/<>](?=\s))`,
  ].join("|"),
  "g",
);

export function codeTokens(code: string): CodeToken[] {
  return [...code.matchAll(PATTERN)].map((match) => ({
    from: match.index,
    to: match.index + match[0].length,
    kind: Object.entries(match.groups!).find(([, value]) => value !== undefined)![0],
  }));
}

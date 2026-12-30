export const escape = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const TOKENS =
  /("(?:[^"\\]|\\.)*"(?=:))|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`[^`]*`)|(\/\/.*$|\/\*.*\*\/)|\b(import|from|export|const|new|async|await|function|return|if|type)\b(?!:)/g;

const paint = (text: string) => {
  let html = "";
  let end = 0;
  for (const match of text.matchAll(TOKENS)) {
    const [token, key, string, comment] = match;
    const kind = key ? "key" : string ? "str" : comment ? "com" : "kw";
    html += `${escape(text.slice(end, match.index))}<span class="${kind}">${escape(token)}</span>`;
    end = match.index + token.length;
  }
  return html + escape(text.slice(end));
};

const indent = (text: string) => Math.max(0, text.search(/\S/));

const line = (text: string, changed: boolean, colour = true) =>
  `<span class="line${changed ? " changed" : ""}" style="--in:${indent(text)}">${colour ? paint(text) : escape(text)}\n</span>`;

/** Marks each line of `now` that `base` does not have. The example text is no part of a feature. */
export function added(now: string[], base: string[]): boolean[] {
  const key = (text: string) => (text.trim().startsWith("content:") ? "content:" : text);
  const a = now.map(key);
  const b = base.map(key);
  // Longest common subsequence: same[i][j] counts the equal lines in a[i…] and b[j…].
  const same = Array.from({ length: a.length + 1 }, () => Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      same[i][j] = a[i] === b[j] ? same[i + 1][j + 1] + 1 : Math.max(same[i + 1][j], same[i][j + 1]);
  const marks: boolean[] = [];
  let j = 0;
  a.forEach((text, i) => {
    while (j < b.length && text !== b[j] && same[i][j + 1] > same[i + 1][j]) j++;
    const equal = j < b.length && text === b[j];
    if (equal) j++;
    marks.push(!equal && text.trim() !== "");
  });
  return marks;
}

/** The lines of an output that differ from `before`, as one block. */
export function changed(now: string[], before: string[]): boolean[] {
  let top = 0;
  while (top < now.length && now[top] === before[top]) top++;
  let bottom = 0;
  while (
    bottom < Math.min(now.length, before.length) - top &&
    now.at(-1 - bottom) === before.at(-1 - bottom)
  )
    bottom++;
  return now.map((_, i) => i >= top && i < now.length - bottom);
}

export const plain = (lines: string[], marks: boolean[], colour = true) =>
  lines.map((text, i) => line(text, marks[i], colour)).join("");

const fold = (label: string, lines: string[], marks: boolean[]) =>
  `<button type="button" class="fold${marks[0] ? " changed" : ""}" aria-expanded="false" data-label="${escape(label)}">Show ${escape(label)}</button><span hidden>${plain(lines, marks)}</span>`;

/** The complete file, with the unchanged parts and the long helper folded. */
export function folded(
  lines: string[],
  marks: boolean[],
  helper?: { from: string; label: string },
) {
  const end = helper ? lines.findIndex((text) => text.startsWith(helper.from)) : lines.length;
  const keep = marks.slice(0, end);
  // The first line names the other package that the file needs.
  keep[0] = true;
  // Also keep the line that each added block belongs to, such as `Hyperlink.configure({`.
  marks.slice(0, end).forEach((mark, i) => {
    if (!mark || marks[i - 1]) return;
    for (let up = i - 1; up >= 0; up--)
      if (lines[up].trim() && indent(lines[up]) < indent(lines[i])) {
        keep[up] = true;
        break;
      }
  });
  let html = "";
  for (let i = 0; i < end; ) {
    let next = i;
    while (next < end && keep[next] === keep[i]) next++;
    const part = lines.slice(i, next);
    const long = part.filter((text) => text.trim()).length > 3;
    html +=
      !keep[i] && long
        ? fold(`${part.length} lines from Basics`, part, marks.slice(i, next))
        : plain(part, marks.slice(i, next));
    i = next;
  }
  if (helper)
    html += fold(`${lines.length - end} added lines: ${helper.label}`, lines.slice(end), marks.slice(end));
  return html;
}

/** "14, 24 to 34", for people who cannot see the colour. */
export const ranges = (marks: boolean[]) => {
  const parts: string[] = [];
  for (let i = 0; i < marks.length; i++) {
    if (!marks[i]) continue;
    const from = i + 1;
    while (marks[i + 1]) i++;
    parts.push(from === i + 1 ? `${from}` : `${from} to ${i + 1}`);
  }
  return parts.join(", ");
};

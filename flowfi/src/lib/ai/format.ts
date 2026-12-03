export function stripMarkdownFormatting(value: string): string {
  let text = value;

  text = text.replace(/\*\*(.+?)\*\*/g, "$1");
  text = text.replace(/__(.+?)__/g, "$1");
  text = text.replace(/\*\*/g, "");
  text = text.replace(/__/g, "");

  return text;
}

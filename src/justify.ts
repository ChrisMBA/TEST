export function justifyText(input: string, width: number): string {
  const words = normalizeWords(input, width);
  if (words.length === 0) {
    return ''.padEnd(width, ' ');
  }

  const lines: string[] = [];
  let currentWords: string[] = [];
  let currentLength = 0;

  const pushLine = (wordsInLine: string[], isLastLine: boolean) => {
    lines.push(formatLine(wordsInLine, width, isLastLine));
  };

  for (const word of words) {
    const additionalLength = word.length + (currentWords.length === 0 ? 0 : 1);
    if (currentLength + additionalLength > width) {
      pushLine(currentWords, false);
      currentWords = [word];
      currentLength = word.length;
    } else {
      currentWords.push(word);
      currentLength += additionalLength;
    }
  }

  if (currentWords.length > 0) {
    pushLine(currentWords, true);
  }

  return lines.join('\n');
}

function normalizeWords(input: string, width: number): string[] {
  const rawWords = input
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 0);

  const normalized: string[] = [];
  for (const word of rawWords) {
    if (word.length <= width) {
      normalized.push(word);
      continue;
    }

    let start = 0;
    while (start < word.length) {
      normalized.push(word.slice(start, start + width));
      start += width;
    }
  }

  return normalized;
}

function formatLine(words: string[], width: number, isLastLine: boolean): string {
  if (words.length === 0) {
    return ''.padEnd(width, ' ');
  }

  if (words.length === 1) {
    return words[0].padEnd(width, ' ');
  }

  if (isLastLine) {
    return words.join(' ').padEnd(width, ' ');
  }

  const totalChars = words.reduce((sum, word) => sum + word.length, 0);
  const totalSpaces = width - totalChars;
  const slots = words.length - 1;
  const baseSpace = Math.floor(totalSpaces / slots);
  let extraSpaces = totalSpaces % slots;

  let line = '';
  for (let i = 0; i < words.length - 1; i += 1) {
    line += words[i];
    const spacesToInsert = baseSpace + (extraSpaces > 0 ? 1 : 0);
    line += ' '.repeat(spacesToInsert);
    if (extraSpaces > 0) {
      extraSpaces -= 1;
    }
  }

  line += words[words.length - 1];
  return line;
}

export function countWords(input: string): number {
  const words = input
    .split(/\s+/)
    .map((word) => word.trim())
    .filter((word) => word.length > 0);
  return words.length;
}

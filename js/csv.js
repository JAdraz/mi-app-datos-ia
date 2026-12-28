export function* csvRecords(csv) {
  // Los campos entrecomillados pueden contener comas, comillas escapadas y saltos de línea.
  const recordTokens = /"(?:[^"]|"")*"|\r\n|[\r\n]|[^"\r\n]+|"/g;
  let recordStart = 0;

  for (const token of csv.matchAll(recordTokens)) {
    if (token[0] === "\n" || token[0] === "\r" || token[0] === "\r\n") {
      if (csv.slice(recordStart, token.index).trim()) {
        yield csv.slice(recordStart, token.index);
      }
      recordStart = token.index + token[0].length;
    }
  }

  if (csv.slice(recordStart).trim()) {
    yield csv.slice(recordStart);
  }
}

export function countDataRows(csv) {
  return Math.max(0, Array.from(csvRecords(csv)).length - 1);
}

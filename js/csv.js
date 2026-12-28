export function countDataRows(csv) {
  // Los campos entrecomillados pueden contener comas, comillas escapadas y saltos de línea.
  const recordTokens = /"(?:[^"]|"")*"|\r\n|[\r\n]|[^"\r\n]+|"/g;
  let recordStart = 0;
  let records = 0;

  for (const token of csv.matchAll(recordTokens)) {
    if (token[0] === "\n" || token[0] === "\r" || token[0] === "\r\n") {
      if (csv.slice(recordStart, token.index).trim()) {
        records += 1;
      }
      recordStart = token.index + token[0].length;
    }
  }

  if (csv.slice(recordStart).trim()) {
    records += 1;
  }

  return Math.max(0, records - 1);
}

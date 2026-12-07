export function getAddedLines(patch) {
  const addedLines = new Set();

  if (!patch || typeof patch !== "string") {
    return addedLines;
  }

  let newLine = 0;

  for (const line of patch.split("\n")) {
    if (line.startsWith("@@")) {
      const match = line.match(/\+(\d+)(?:,(\d+))?/);

      if (!match) {
        newLine = 0;
        continue;
      }

      newLine = Number(match[1]);
      continue;
    }

    if (line.startsWith("+++")) {
      continue;
    }

    if (line.startsWith("---")) {
      continue;
    }

    if (line.startsWith("+")) {
      if (newLine > 0) {
        addedLines.add(newLine);
        newLine++;
      }
      continue;
    }

    if (line.startsWith("-")) {
      continue;
    }

    if (line.startsWith("\\")) {
      continue;
    }

    if (line.startsWith(" ")) {
      if (newLine > 0) {
        newLine++;
      }
    }
  }

  return addedLines;
}

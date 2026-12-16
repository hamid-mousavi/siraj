function splitLongChunk(text: string, maxChars: number): string[] {
  const trimmed = text.trim()
  if (!trimmed) return []
  if (trimmed.length <= maxChars) return [trimmed]

  const words = trimmed.split(/\s+/)
  const chunks: string[] = []
  let current = ''

  for (const word of words) {
    if (!current) {
      current = word
      continue
    }
    if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`
    } else {
      chunks.push(current)
      current = word
    }
  }

  if (current) {
    chunks.push(current)
  }

  return chunks
}

export function splitLongTextToBulkLines(
  rawText: string,
  maxCharsPerSlide = 110,
  coupletMode = false,
): string {
  const rawLines = rawText
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  if (rawLines.length === 0) return ''

  if (coupletMode) {
    const result: string[] = []
    let pendingFirstHemistich: string | null = null

    for (const line of rawLines) {
      if (line.includes('//') || line.includes('|')) {
        if (pendingFirstHemistich) {
          result.push(pendingFirstHemistich)
          pendingFirstHemistich = null
        }
        result.push(line)
        continue
      }

      if (pendingFirstHemistich === null) {
        pendingFirstHemistich = line
      } else {
        result.push(`${pendingFirstHemistich} // ${line}`)
        pendingFirstHemistich = null
      }
    }

    if (pendingFirstHemistich !== null) {
      result.push(pendingFirstHemistich)
    }

    return result.join('\n')
  }

  const outputLines: string[] = []

  for (const line of rawLines) {
    if (line.includes('|')) {
      outputLines.push(line)
      continue
    }

    if (line.length <= maxCharsPerSlide) {
      outputLines.push(line)
      continue
    }

    // First split by major sentence/clause punctuation while keeping punctuation attached
    const segments = line
      .split(/(?<=[.!?؟؛،])\s+/)
      .map((part) => part.trim())
      .filter(Boolean)

    let buffer = ''
    for (const seg of segments) {
      if (seg.length > maxCharsPerSlide) {
        if (buffer) {
          outputLines.push(buffer)
          buffer = ''
        }
        outputLines.push(...splitLongChunk(seg, maxCharsPerSlide))
        continue
      }

      if (!buffer) {
        buffer = seg
      } else if (buffer.length + 1 + seg.length <= maxCharsPerSlide) {
        buffer = `${buffer} ${seg}`
      } else {
        outputLines.push(buffer)
        buffer = seg
      }
    }

    if (buffer) {
      outputLines.push(buffer)
    }
  }

  return outputLines.join('\n')
}

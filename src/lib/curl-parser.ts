export const parseCurl = (curlCommand: string) => {
  const result = {
    method: 'GET',
    url: '',
    headers: [] as { key: string; value: string }[],
    data: '',
  };

  if (!curlCommand) return result;

  // 1. Normalize: Multi-line commands ko ek line mein laayein
  const normalized = curlCommand.replace(/\\\n/g, ' ').trim();

  // 2. Extract URL (First string starting with http)
  const urlMatch = normalized.match(/(?:https?:\/\/[^\s'"]+)/);
  if (urlMatch) result.url = urlMatch[0];

  // 3. Advanced Tokenizer: Quotes ke logic ko handle karne ke liye
  const args: string[] = [];
  let current = '';
  let inQuotes: string | null = null;

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];
    if (
      (char === '"' || char === "'") &&
      (i === 0 || normalized[i - 1] !== '\\')
    ) {
      if (inQuotes === char) inQuotes = null;
      else if (!inQuotes) inQuotes = char;
      else current += char;
    } else if (char === ' ' && !inQuotes) {
      if (current) args.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  if (current) args.push(current);

  // 4. Extract Method, Headers, and Data from tokens
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    // Method
    if (arg === '-X' || arg === '--request') {
      result.method = args[i + 1]?.toUpperCase() || 'GET';
    }
    // Headers
    else if (arg === '-H' || arg === '--header') {
      const headerStr = args[i + 1];
      if (headerStr) {
        const colonIndex = headerStr.indexOf(':');
        if (colonIndex !== -1) {
          result.headers.push({
            key: headerStr.substring(0, colonIndex).trim(),
            value: headerStr.substring(colonIndex + 1).trim(),
          });
        }
      }
    }
    // Body Data
    else if (arg === '-d' || arg === '--data' || arg === '--data-raw') {
      result.data = args[i + 1] || '';
      if (result.method === 'GET') result.method = 'POST';
    }
  }

  return result;
};

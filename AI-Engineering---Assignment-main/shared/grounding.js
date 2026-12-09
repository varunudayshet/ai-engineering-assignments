// Code-level checks so that only URLs actually returned by search reach the client.

const URL_PATTERN = /https?:\/\/[^\s<>"'`\]\[]+/g;

/** Inspect Tavily tool messages: how many searches worked or failed, and which URLs came back. */
export function collectSearchEvidence(messages, toolName = "tavily_search") {
  const evidence = { succeeded: 0, failed: 0, urls: [] };

  for (const message of messages) {
    if (message.type !== "tool" || message.name !== toolName) continue;

    let results = [];
    try {
      results = JSON.parse(message.content).results ?? [];
    } catch {
      // A non-JSON tool message is an error report.
    }

    const urls = results.map((result) => result.url).filter(Boolean);
    if (urls.length === 0) {
      evidence.failed += 1;
      continue;
    }
    evidence.succeeded += 1;
    for (const url of urls) {
      if (!evidence.urls.includes(url)) evidence.urls.push(url);
    }
  }
  return evidence;
}

/** Separate a URL from punctuation that follows it in prose or markdown. */
function splitTrailing(match) {
  let url = match;
  while (url) {
    const last = url.at(-1);
    const unbalancedParen = last === ")" && url.split(")").length > url.split("(").length;
    if (!unbalancedParen && !".,;:!?*_".includes(last)) break;
    url = url.slice(0, -1);
  }
  return [url, match.slice(url.length)];
}

const normalise = (url) => url.replace(/\/+$/, "");

/** Replace any URL that search did not return. */
export function removeUnverifiedUrls(text, retrievedUrls) {
  const allowed = new Set(retrievedUrls.map(normalise));
  let kept = 0;
  const cleaned = text.replace(URL_PATTERN, (match) => {
    const [url, trailing] = splitTrailing(match);
    if (allowed.has(normalise(url))) {
      kept += 1;
      return match;
    }
    return `[unverified link removed]${trailing}`;
  });
  return { text: cleaned, kept };
}

export function formatSources(urls, limit = 5) {
  return `Pages retrieved by search:\n${urls.slice(0, limit).map((url) => `- ${url}`).join("\n")}`;
}

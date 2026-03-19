const SAFE_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";

function randomIndex(max) {
  if (window?.crypto?.getRandomValues) {
    const values = new Uint32Array(1);
    window.crypto.getRandomValues(values);
    return values[0] % max;
  }

  return Math.floor(Math.random() * max);
}

function randomSegment(length = 4) {
  let output = "";
  for (let index = 0; index < length; index += 1) {
    output += SAFE_ALPHABET[randomIndex(SAFE_ALPHABET.length)];
  }

  return output;
}

export function generateMeetingId() {
  return `${randomSegment()}-${randomSegment()}-${randomSegment()}`;
}

export function normalizeMeetingId(input) {
  if (!input) {
    return "";
  }

  let value = String(input).trim();

  try {
    const parsedUrl = new URL(value);
    value = parsedUrl.pathname;
  } catch {
    // Keep raw value when input is not a URL.
  }

  const path = value.replace(/^\/+|\/+$/g, "");
  const pathParts = path.split("/").filter(Boolean);
  const meetingId = pathParts[pathParts.length - 1] || "";

  if (!meetingId) {
    return "";
  }

  const isValid = /^[a-zA-Z0-9-]{6,64}$/.test(meetingId);
  return isValid ? meetingId : "";
}

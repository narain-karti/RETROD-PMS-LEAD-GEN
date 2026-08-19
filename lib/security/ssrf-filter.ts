// SSRF Protection Layer for Web Crawler & External Page Fetching
// Prevents requests to localhost, internal IP ranges, AWS/GCP metadata endpoints, and non-HTTP protocols.

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
  '::1',
  'metadata.google.internal',
  '169.254.169.254', // AWS/GCP/Azure instance metadata
  'instance-data',
  'local',
  'internal',
]);

const PRIVATE_IP_RANGES = [
  /^127\./,                         // Loopback
  /^10\./,                          // Class A private
  /^172\.(1[6-9]|2[0-9]|3[0-1])\./, // Class B private
  /^192\.168\./,                    // Class C private
  /^169\.254\./,                    // Link-local / Metadata
  /^fc00:/i,                        // IPv6 unique local
  /^fe80:/i,                        // IPv6 link-local
];

export interface SSRFValidationResult {
  isValid: boolean;
  sanitizedUrl?: string;
  error?: string;
}

export function validateUrlForSSRF(rawUrl: string): SSRFValidationResult {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return { isValid: false, error: 'URL must be a non-empty string' };
  }

  let parsed: URL;
  try {
    // Add protocol if missing
    const urlToParse = rawUrl.startsWith('http://') || rawUrl.startsWith('https://') 
      ? rawUrl 
      : `https://${rawUrl}`;
    parsed = new URL(urlToParse);
  } catch {
    return { isValid: false, error: 'Malformed URL format' };
  }

  // 1. Only allow HTTP and HTTPS
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return { isValid: false, error: `Disallowed protocol: ${parsed.protocol}. Only http: and https: are permitted.` };
  }

  const hostname = parsed.hostname.toLowerCase();

  // 2. Check exact blocked hostnames
  if (BLOCKED_HOSTNAMES.has(hostname)) {
    return { isValid: false, error: `Access to restricted host '${hostname}' is blocked for security.` };
  }

  // 3. Check for private/reserved IP patterns
  for (const regex of PRIVATE_IP_RANGES) {
    if (regex.test(hostname)) {
      return { isValid: false, error: `Access to private/internal IP range '${hostname}' is blocked.` };
    }
  }

  // 4. Block common internal ports (unless standard 80/443)
  if (parsed.port && parsed.port !== '80' && parsed.port !== '443') {
    const portNum = parseInt(parsed.port, 10);
    if (portNum < 1024 || portNum === 3000 || portNum === 5000 || portNum === 8000 || portNum === 8080 || portNum === 5432 || portNum === 6379) {
      return { isValid: false, error: `Access to port ${parsed.port} is prohibited.` };
    }
  }

  return {
    isValid: true,
    sanitizedUrl: parsed.toString(),
  };
}

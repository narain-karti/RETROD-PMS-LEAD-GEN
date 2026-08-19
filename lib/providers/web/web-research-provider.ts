import { validateUrlForSSRF } from '@/lib/security/ssrf-filter';
import { sanitizeUntrustedWebContent } from '@/lib/security/prompt-guard';

export interface WebPageResult {
  url: string;
  statusCode: number;
  title?: string;
  extractedText: string;
  detectedSignatures: string[];
  bookingEngineClues: string[];
  roomCountClues: string[];
  ownershipClues: string[];
}

export interface WebResearchProvider {
  name: string;
  researchHotelWebsite(domainOrUrl: string, maxPages?: number): Promise<WebPageResult[]>;
}

export class SafeWebResearchProvider implements WebResearchProvider {
  name = 'Secure Web Research Engine (SSRF-Protected)';

  async researchHotelWebsite(domainOrUrl: string, maxPages = 5): Promise<WebPageResult[]> {
    const cleanUrl = domainOrUrl.startsWith('http') ? domainOrUrl : `https://${domainOrUrl}`;
    
    // Validate target URL against SSRF
    const ssrfCheck = validateUrlForSSRF(cleanUrl);
    if (!ssrfCheck.isValid || !ssrfCheck.sanitizedUrl) {
      console.warn(`SSRF Blocked URL ${domainOrUrl}: ${ssrfCheck.error}`);
      return [];
    }

    try {
      // Fetch main page
      const response = await fetch(ssrfCheck.sanitizedUrl, {
        headers: {
          'User-Agent': 'RetrodPMSLeadGen-ResearchBot/1.0 (+https://retrod.ai)',
          'Accept': 'text/html,application/xhtml+xml',
        },
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        return [];
      }

      const html = await response.text();
      const sanitized = sanitizeUntrustedWebContent(html, 6000);

      // Deterministic signature extraction from HTML
      const detectedSignatures: string[] = [];
      const bookingEngineClues: string[] = [];
      const roomCountClues: string[] = [];
      const ownershipClues: string[] = [];

      const lowerHtml = html.toLowerCase();

      // Technology & PMS signatures
      if (lowerHtml.includes('opera') || lowerHtml.includes('oracle hospitality') || lowerHtml.includes('opera cloud')) {
        detectedSignatures.push('Opera / Oracle PMS signature');
      }
      if (lowerHtml.includes('cloudbeds') || lowerHtml.includes('hotels.cloudbeds.com')) {
        detectedSignatures.push('Cloudbeds booking widget');
        bookingEngineClues.push('Cloudbeds');
      }
      if (lowerHtml.includes('mews') || lowerHtml.includes('mews.li') || lowerHtml.includes('app.mews.com')) {
        detectedSignatures.push('Mews Hospitality engine');
        bookingEngineClues.push('Mews');
      }
      if (lowerHtml.includes('ezeetechnosys') || lowerHtml.includes('ezee reservation') || lowerHtml.includes('live.ipms247.com')) {
        detectedSignatures.push('eZee Technosys / Absolute PMS');
        bookingEngineClues.push('eZee Reservation');
      }
      if (lowerHtml.includes('hotelogix') || lowerHtml.includes('stay.hotelogix.com')) {
        detectedSignatures.push('Hotelogix Cloud PMS');
        bookingEngineClues.push('Hotelogix');
      }
      if (lowerHtml.includes('idsnext') || lowerHtml.includes('ids next') || lowerHtml.includes('fortune pms')) {
        detectedSignatures.push('IDS Next Fortune PMS');
      }
      if (lowerHtml.includes('synxis') || lowerHtml.includes('sabrehospitality.com')) {
        bookingEngineClues.push('SynXis Booking Engine');
      }
      if (lowerHtml.includes('staah') || lowerHtml.includes('secure-staah.com')) {
        bookingEngineClues.push('STAAH Booking Engine');
      }

      // Room count pattern match
      const roomRegex = /(\d{2,3})\s*(?:guest\s*)?(?:rooms|keys|suites|luxurious rooms)/gi;
      let match;
      while ((match = roomRegex.exec(sanitized)) !== null && roomCountClues.length < 3) {
        roomCountClues.push(match[0]);
      }

      // Ownership clues
      if (lowerHtml.includes('independent') || lowerHtml.includes('family owned') || lowerHtml.includes('boutique property')) {
        ownershipClues.push('Independent / Private property notice');
      }
      if (lowerHtml.includes('unit of') || lowerHtml.includes('a venture of') || lowerHtml.includes('managed by')) {
        ownershipClues.push('Parent management entity identified in footer');
      }

      return [{
        url: ssrfCheck.sanitizedUrl,
        statusCode: response.status,
        title: 'Hotel Official Web Page',
        extractedText: sanitized,
        detectedSignatures,
        bookingEngineClues,
        roomCountClues,
        ownershipClues,
      }];
    } catch (err) {
      console.warn(`Web extraction failed for ${cleanUrl}:`, err);
      return [];
    }
  }
}

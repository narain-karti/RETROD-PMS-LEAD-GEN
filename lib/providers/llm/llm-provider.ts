import { z } from 'zod';
import { wrapUntrustedContentForLLM } from '@/lib/security/prompt-guard';

export interface LLMProvider {
  name: string;
  generateStructured<T>(prompt: string, schemaName: string, fallbackData: T): Promise<T>;
}

export const NaturalLanguageCampaignSchema = z.object({
  country: z.string().default('India'),
  cities: z.array(z.string()).default(['Chennai']),
  states: z.array(z.string()).default(['Tamil Nadu']),
  hotelTypes: z.array(z.string()).default(['hotel', 'boutique', 'resort']),
  starRatings: z.array(z.number()).default([3, 4, 5]),
  minRooms: z.number().default(30),
  maxRooms: z.number().default(200),
  ownershipTypes: z.array(z.string()).default(['independent']),
  productTarget: z.string().default('pms'),
  targetSignals: z.array(z.string()).default(['pms_unknown', 'new_management', 'expansion']),
  confidence: z.number().default(0.9),
});

export type NaturalLanguageCampaign = z.infer<typeof NaturalLanguageCampaignSchema>;

export class StructuredLLMProvider implements LLMProvider {
  name = 'Retrod Hospitality AI Core';
  private apiKey?: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.OPENAI_API_KEY;
  }

  isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiKey.trim().length > 5);
  }

  async parseNaturalLanguageQuery(query: string): Promise<NaturalLanguageCampaign> {
    const qLower = query.toLowerCase();

    // Deterministic High-Precision Fast Extraction
    let cities = ['Chennai'];
    if (qLower.includes('bangalore') || qLower.includes('bengaluru')) cities = ['Bangalore'];
    else if (qLower.includes('mumbai')) cities = ['Mumbai'];
    else if (qLower.includes('delhi')) cities = ['Delhi'];
    else if (qLower.includes('hyderabad')) cities = ['Hyderabad'];
    else if (qLower.includes('goa')) cities = ['Goa'];
    else if (qLower.includes('coimbatore')) cities = ['Coimbatore'];
    else if (qLower.includes('madurai')) cities = ['Madurai'];
    else if (qLower.includes('kochi')) cities = ['Kochi'];

    const starRatings: number[] = [];
    if (qLower.includes('3') || qLower.includes('three')) starRatings.push(3);
    if (qLower.includes('4') || qLower.includes('four')) starRatings.push(4);
    if (qLower.includes('5') || qLower.includes('five')) starRatings.push(5);
    if (starRatings.length === 0) starRatings.push(3, 4, 5);

    let minRooms = 30;
    let maxRooms = 200;
    const roomRangeMatch = /(\d{2,3})\s*(?:to|-)\s*(\d{2,3})\s*rooms/i.exec(query);
    if (roomRangeMatch) {
      minRooms = parseInt(roomRangeMatch[1], 10);
      maxRooms = parseInt(roomRangeMatch[2], 10);
    }

    const ownershipTypes = qLower.includes('chain') ? ['chain', 'franchise'] : ['independent'];
    
    let productTarget = 'pms';
    if (qLower.includes('booking engine')) productTarget = 'booking_engine';
    else if (qLower.includes('channel manager')) productTarget = 'channel_manager';
    else if (qLower.includes('revenue')) productTarget = 'revenue_management';

    return {
      country: 'India',
      cities,
      states: cities[0] === 'Chennai' ? ['Tamil Nadu'] : cities[0] === 'Bangalore' ? ['Karnataka'] : ['Maharashtra'],
      hotelTypes: ['hotel', 'boutique', 'resort'],
      starRatings,
      minRooms,
      maxRooms,
      ownershipTypes,
      productTarget,
      targetSignals: ['pms_unknown', 'new_management', 'expansion', 'hiring'],
      confidence: 0.95,
    };
  }

  async generateStructured<T>(prompt: string, schemaName: string, fallbackData: T): Promise<T> {
    if (!this.isConfigured()) {
      return fallbackData;
    }

    try {
      const guardedPrompt = wrapUntrustedContentForLLM(prompt, 'Analysis Prompt');
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            {
              role: 'system',
              content: 'You are an AI sales intelligence engine for B2B hotel PMS prospecting. Always respond in valid JSON matching the requested schema. Never invent facts outside given evidence.',
            },
            {
              role: 'user',
              content: guardedPrompt,
            },
          ],
          response_format: { type: 'json_object' },
          temperature: 0.2,
        }),
        signal: AbortSignal.timeout(12000),
      });

      if (!response.ok) {
        return fallbackData;
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content;
      return JSON.parse(content) as T;
    } catch (err) {
      console.warn('LLM structured call fallback to deterministic rules:', err);
      return fallbackData;
    }
  }
}

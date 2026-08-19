import { Lead, LeadStage, Activity } from '@/types';

export interface CreateLeadParams {
  hotelId: string;
  contactId?: string;
  stage?: LeadStage;
  priority?: 'urgent' | 'high' | 'medium' | 'low';
  ownerId?: string;
  ownerName?: string;
  nextAction?: string;
  dealValueEst?: number;
  notes?: string;
}

export interface CRMProvider {
  name: string;
  createLead(params: CreateLeadParams): Promise<Lead>;
  updateLeadStage(leadId: string, newStage: LeadStage, reason?: string): Promise<Lead>;
  logActivity(leadId: string, hotelId: string, type: string, title: string, description: string): Promise<Activity>;
}

export class InternalCRMProvider implements CRMProvider {
  name = 'Internal Retrod CRM Pipeline';

  async createLead(params: CreateLeadParams): Promise<Lead> {
    const leadId = `lead_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    return {
      id: leadId,
      hotelId: params.hotelId,
      contactId: params.contactId,
      stage: params.stage || 'qualified',
      priority: params.priority || 'high',
      ownerId: params.ownerId || 'u_narain',
      ownerName: params.ownerName || 'Narain P.',
      nextAction: params.nextAction || 'Call General Manager for discovery',
      nextActionAt: new Date(Date.now() + 86400000).toISOString(),
      status: 'open',
      dealValueEst: params.dealValueEst || 3500,
      notes: params.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async updateLeadStage(leadId: string, newStage: LeadStage): Promise<Lead> {
    return {
      id: leadId,
      hotelId: '',
      stage: newStage,
      priority: 'high',
      nextAction: newStage === 'meeting' ? 'Prepare demo deck & quote' : newStage === 'contacted' ? 'Follow up via call' : 'Review intelligence',
      status: newStage === 'won' ? 'closed_won' : newStage === 'lost' ? 'closed_lost' : 'open',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  async logActivity(leadId: string, hotelId: string, type: string, title: string, description: string): Promise<Activity> {
    return {
      id: `act_${Date.now()}`,
      leadId,
      hotelId,
      type: type as Activity['type'],
      title,
      description,
      performedBy: 'Narain P. (Sales Lead)',
      createdAt: new Date().toISOString(),
    };
  }
}

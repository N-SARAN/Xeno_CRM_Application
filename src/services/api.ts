import { Customer, Order, Segment, Campaign, CommunicationLog, ApiResponse } from '../types';

// Mock data
const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'Mohit Sharma',
    email: 'mohit@example.com',
    totalSpend: 15000,
    visits: 12,
    lastVisit: new Date('2024-01-15'),
    createdAt: new Date('2023-06-15'),
  },
  {
    id: '2',
    name: 'Priya Singh',
    email: 'priya@example.com',
    totalSpend: 8500,
    visits: 6,
    lastVisit: new Date('2024-01-20'),
    createdAt: new Date('2023-08-10'),
  },
  {
    id: '3',
    name: 'Raj Patel',
    email: 'raj@example.com',
    totalSpend: 25000,
    visits: 25,
    lastVisit: new Date('2024-01-22'),
    createdAt: new Date('2023-03-20'),
  },
  {
    id: '4',
    name: 'Ananya Gupta',
    email: 'ananya@example.com',
    totalSpend: 5000,
    visits: 3,
    lastVisit: new Date('2023-10-15'),
    createdAt: new Date('2023-09-05'),
  },
  {
    id: '5',
    name: 'Vikram Kumar',
    email: 'vikram@example.com',
    totalSpend: 12000,
    visits: 8,
    lastVisit: new Date('2024-01-18'),
    createdAt: new Date('2023-05-12'),
  },
];

const mockOrders: Order[] = [
  {
    id: '1',
    customerId: '1',
    amount: 2500,
    createdAt: new Date('2024-01-15'),
    status: 'completed',
  },
  {
    id: '2',
    customerId: '2',
    amount: 1200,
    createdAt: new Date('2024-01-20'),
    status: 'completed',
  },
  {
    id: '3',
    customerId: '3',
    amount: 3500,
    createdAt: new Date('2024-01-22'),
    status: 'completed',
  },
];

let mockSegments: Segment[] = [];
let mockCampaigns: Campaign[] = [];
let mockCommunicationLogs: CommunicationLog[] = [];

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Customer APIs
export const customerApi = {
  getAll: async (): Promise<ApiResponse<Customer[]>> => {
    await delay(500);
    return { success: true, data: mockCustomers };
  },

  create: async (customer: Omit<Customer, 'id' | 'createdAt'>): Promise<ApiResponse<Customer>> => {
    await delay(300);
    const newCustomer: Customer = {
      ...customer,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    mockCustomers.push(newCustomer);
    return { success: true, data: newCustomer };
  },

  update: async (id: string, customer: Partial<Customer>): Promise<ApiResponse<Customer>> => {
    await delay(300);
    const index = mockCustomers.findIndex(c => c.id === id);
    if (index === -1) {
      return { success: false, error: 'Customer not found' };
    }
    mockCustomers[index] = { ...mockCustomers[index], ...customer };
    return { success: true, data: mockCustomers[index] };
  },
};

// Order APIs
export const orderApi = {
  getAll: async (): Promise<ApiResponse<Order[]>> => {
    await delay(500);
    return { success: true, data: mockOrders };
  },

  create: async (order: Omit<Order, 'id' | 'createdAt'>): Promise<ApiResponse<Order>> => {
    await delay(300);
    const newOrder: Order = {
      ...order,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    mockOrders.push(newOrder);
    return { success: true, data: newOrder };
  },
};

// Segment APIs
export const segmentApi = {
  getAll: async (): Promise<ApiResponse<Segment[]>> => {
    await delay(500);
    return { success: true, data: mockSegments };
  },

  create: async (segment: Omit<Segment, 'id' | 'createdAt'>): Promise<ApiResponse<Segment>> => {
    await delay(300);
    const newSegment: Segment = {
      ...segment,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    mockSegments.push(newSegment);
    return { success: true, data: newSegment };
  },

  calculateAudienceSize: async (rules: any): Promise<ApiResponse<number>> => {
    await delay(200);
    // Simulate audience calculation logic
    const size = Math.floor(Math.random() * mockCustomers.length) + 1;
    return { success: true, data: size };
  },
};

// Campaign APIs
export const campaignApi = {
  getAll: async (): Promise<ApiResponse<Campaign[]>> => {
    await delay(500);
    return { success: true, data: mockCampaigns.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()) };
  },

  create: async (campaignData: { segmentId: string; message: string }): Promise<ApiResponse<Campaign>> => {
    await delay(300);
    
    const segment = mockSegments.find(s => s.id === campaignData.segmentId);
    if (!segment) {
      return { success: false, error: 'Segment not found' };
    }

    const newCampaign: Campaign = {
      id: Date.now().toString(),
      name: `Campaign for ${segment.name}`,
      segmentId: campaignData.segmentId,
      segment,
      message: campaignData.message,
      status: 'sending',
      audienceSize: segment.audienceSize,
      sentCount: 0,
      failedCount: 0,
      deliveryRate: 0,
      createdAt: new Date(),
    };

    mockCampaigns.push(newCampaign);

    // Simulate campaign delivery
    setTimeout(() => {
      simulateCampaignDelivery(newCampaign.id);
    }, 1000);

    return { success: true, data: newCampaign };
  },
};

// Communication Log APIs
export const communicationLogApi = {
  getByCampaign: async (campaignId: string): Promise<ApiResponse<CommunicationLog[]>> => {
    await delay(500);
    const logs = mockCommunicationLogs.filter(log => log.campaignId === campaignId);
    return { success: true, data: logs };
  },
};

// Vendor API simulation
export const vendorApi = {
  sendMessage: async (customerId: string, message: string): Promise<{ success: boolean; status: 'sent' | 'failed' }> => {
    await delay(100 + Math.random() * 200);
    
    // Simulate 90% success rate
    const success = Math.random() > 0.1;
    return {
      success,
      status: success ? 'sent' : 'failed',
    };
  },
};

// Delivery Receipt API
export const deliveryReceiptApi = {
  updateStatus: async (logId: string, status: 'sent' | 'failed'): Promise<ApiResponse<void>> => {
    await delay(100);
    
    const logIndex = mockCommunicationLogs.findIndex(log => log.id === logId);
    if (logIndex !== -1) {
      mockCommunicationLogs[logIndex].status = status;
      mockCommunicationLogs[logIndex].deliveredAt = new Date();
    }
    
    return { success: true };
  },
};

// AI API simulation
export const aiApi = {
  parseNaturalLanguage: async (query: string): Promise<ApiResponse<any>> => {
    await delay(1000);
    
    // Simulate AI parsing of natural language queries
    const rules = {
      id: Date.now().toString(),
      operator: 'AND' as const,
      type: 'group' as const,
      children: [
        {
          id: Date.now().toString() + '1',
          field: 'totalSpend',
          operator: '>',
          value: 10000,
          type: 'condition' as const,
        },
        {
          id: Date.now().toString() + '2',
          field: 'visits',
          operator: '<',
          value: 3,
          type: 'condition' as const,
        },
      ],
    };
    
    return { success: true, data: rules };
  },

  generateCampaignInsights: async (campaign: Campaign): Promise<ApiResponse<string>> => {
    await delay(800);
    
    const insights = `Your campaign "${campaign.name}" reached ${campaign.audienceSize} users. ${campaign.sentCount} messages were delivered successfully with a ${campaign.deliveryRate.toFixed(1)}% delivery rate. ${campaign.failedCount} messages failed to deliver. Based on the audience characteristics, this campaign performed ${campaign.deliveryRate > 85 ? 'exceptionally well' : 'within normal ranges'}.`;
    
    return { success: true, data: insights };
  },

  generateMessageSuggestions: async (objective: string, audienceType: string): Promise<ApiResponse<string[]>> => {
    await delay(1200);
    
    const suggestions = [
      `Hi {{name}}, we miss you! Here's 10% off your next order to welcome you back.`,
      `{{name}}, your exclusive offer awaits - 15% off premium products just for you!`,
      `Special offer for {{name}} - Get 20% off when you spend over ₹5,000. Limited time!`,
    ];
    
    return { success: true, data: suggestions };
  },
};

// Campaign delivery simulation
const simulateCampaignDelivery = async (campaignId: string) => {
  const campaign = mockCampaigns.find(c => c.id === campaignId);
  if (!campaign) return;

  // Create communication logs for each customer in the audience
  const targetCustomers = mockCustomers.slice(0, campaign.audienceSize);
  
  for (const customer of targetCustomers) {
    const log: CommunicationLog = {
      id: Date.now().toString() + Math.random().toString(),
      campaignId,
      customerId: customer.id,
      customer,
      message: campaign.message.replace('{{name}}', customer.name),
      status: 'pending',
      deliveryAttempts: 1,
      createdAt: new Date(),
    };
    
    mockCommunicationLogs.push(log);

    // Simulate vendor API call
    setTimeout(async () => {
      const result = await vendorApi.sendMessage(customer.id, log.message);
      await deliveryReceiptApi.updateStatus(log.id, result.status);
      
      // Update campaign stats
      if (result.status === 'sent') {
        campaign.sentCount++;
      } else {
        campaign.failedCount++;
      }
      
      campaign.deliveryRate = (campaign.sentCount / campaign.audienceSize) * 100;
      
      // Mark campaign as completed when all messages are processed
      if (campaign.sentCount + campaign.failedCount === campaign.audienceSize) {
        campaign.status = 'completed';
        campaign.completedAt = new Date();
      }
    }, Math.random() * 2000 + 500);
  }
};
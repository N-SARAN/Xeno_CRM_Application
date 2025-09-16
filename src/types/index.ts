export interface Customer {
  id: string;
  name: string;
  email: string;
  totalSpend: number;
  visits: number;
  lastVisit: Date;
  createdAt: Date;
}

export interface Order {
  id: string;
  customerId: string;
  amount: number;
  createdAt: Date;
  status: 'completed' | 'pending' | 'cancelled';
}

export interface Rule {
  id: string;
  field: string;
  operator: string;
  value: string | number;
  type: 'condition';
}

export interface RuleGroup {
  id: string;
  operator: 'AND' | 'OR';
  type: 'group';
  children: (Rule | RuleGroup)[];
}

export interface Segment {
  id: string;
  name: string;
  description: string;
  rules: RuleGroup;
  audienceSize: number;
  createdAt: Date;
}

export interface Campaign {
  id: string;
  name: string;
  segmentId: string;
  segment: Segment;
  message: string;
  status: 'draft' | 'sending' | 'completed' | 'failed';
  audienceSize: number;
  sentCount: number;
  failedCount: number;
  deliveryRate: number;
  createdAt: Date;
  completedAt?: Date;
}

export interface CommunicationLog {
  id: string;
  campaignId: string;
  customerId: string;
  customer: Customer;
  message: string;
  status: 'pending' | 'sent' | 'failed';
  deliveryAttempts: number;
  createdAt: Date;
  deliveredAt?: Date;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
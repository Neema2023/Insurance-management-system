// types/insurance.ts
export interface InsurancePolicy {
  id: string
  type: 'general_liability' | 'auto_mobile' | 'health' | 'property' | 'life'
  policyNumber: string
  holderName: string
  contact: string
  provider: string
  coverage: number
  premium: number
  startDate: string
  endDate: string
  status: 'active' | 'pending' | 'expired' | 'cancelled'
  attachments: string[]
}

export interface InsuranceProvider {
  id: string
  name: string
  type: string
  icon: string
  color: string
}

export interface Claim {
  id: string
  policyId: string
  title: string
  description: string
  amount: number
  status: 'submitted' | 'in_review' | 'approved' | 'rejected'
  submittedDate: string
  processedDate?: string
}
// server/api/policies.get.ts
export default defineEventHandler(async (event) => {
  // Use inline mock data instead of importing
  const mockPolicies = [
    {
      id: '1',
      type: 'general_liability',
      policyNumber: 'GL-2023-001',
      holderName: 'Cameron Williamson',
      contact: '(480) 555-003',
      provider: 'Alergi Kingston Garnell.Com',
      coverage: 14000,
      premium: 450,
      startDate: '2023-03-12',
      endDate: '2023-09-12',
      status: 'active',
      attachments: ['policy_document.pdf']
    },
    {
      id: '2',
      type: 'auto_mobile',
      policyNumber: 'AUTO-2023-002',
      holderName: 'Cameron Williamson',
      contact: '(480) 555-003',
      provider: 'Telai Link',
      coverage: 200000,
      premium: 120,
      startDate: '2023-03-12',
      endDate: '2024-03-12',
      status: 'active',
      attachments: ['auto_policy.pdf', 'vehicle_registration.pdf']
    },
    {
      id: '3',
      type: 'health',
      policyNumber: 'HLTH-2023-003',
      holderName: 'Cameron Williamson',
      contact: '(480) 555-003',
      provider: 'INSTORWIDE INSURANCE',
      coverage: 50000,
      premium: 200,
      startDate: '2023-01-01',
      endDate: '2023-12-31',
      status: 'active',
      attachments: ['health_policy.pdf']
    }
  ]

  const mockProviders = [
    {
      id: '1',
      name: 'INSTORWIDE INSURANCE',
      type: 'Health Insurance',
      icon: 'mdi:heart-pulse',
      color: 'green'
    },
    {
      id: '2',
      name: 'Alergi Kingston',
      type: 'General Liability',
      icon: 'mdi:shield-check',
      color: 'blue'
    },
    {
      id: '3',
      name: 'Telai Link',
      type: 'Auto Insurance',
      icon: 'mdi:car',
      color: 'purple'
    }
  ]

  const mockClaims = [
    {
      id: '1',
      policyId: '3',
      title: 'Medical Checkup',
      description: 'Routine health examination',
      amount: 150,
      status: 'approved',
      submittedDate: '2023-06-15',
      processedDate: '2023-06-20'
    },
    {
      id: '2',
      policyId: '2',
      title: 'Car Accident Repair',
      description: 'Front bumper damage repair',
      amount: 1200,
      status: 'in_review',
      submittedDate: '2023-07-10'
    }
  ]

  return {
    policies: mockPolicies,
    providers: mockProviders,
    claims: mockClaims,
    stats: {
      totalPolicies: mockPolicies.length,
      activePolicies: mockPolicies.filter(p => p.status === 'active').length,
      totalCoverage: mockPolicies.reduce((sum, policy) => sum + policy.coverage, 0),
      pendingClaims: mockClaims.filter(c => c.status === 'submitted' || c.status === 'in_review').length,
      renewalsDue: mockPolicies.filter(p => {
        const endDate = new Date(p.endDate)
        const today = new Date()
        const diffTime = endDate.getTime() - today.getTime()
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
        return diffDays <= 30 && diffDays > 0
      }).length
    }
  }
})
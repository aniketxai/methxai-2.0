export const mockMedicines = [
  { name: 'Metformin', dosage: '500mg', expiry: '2026-08-15', quantity: 45, status: 'safe' },
  { name: 'Lisinopril', dosage: '10mg', expiry: '2026-11-30', quantity: 12, status: 'warning' },
  { name: 'Atorvastatin', dosage: '20mg', expiry: '2025-06-01', quantity: 6, status: 'danger' },
  { name: 'Amlodipine', dosage: '5mg', expiry: '2027-12-20', quantity: 30, status: 'safe' },
  { name: 'Omeprazole', dosage: '20mg', expiry: '2026-03-10', quantity: 18, status: 'safe' },
  { name: 'Aspirin', dosage: '75mg', expiry: '2025-09-05', quantity: 8, status: 'warning' },
  { name: 'Glimepiride', dosage: '2mg', expiry: '2027-07-22', quantity: 22, status: 'safe' },
  { name: 'Losartan', dosage: '50mg', expiry: '2025-05-15', quantity: 3, status: 'danger' },
];

export const mockInteractions = [
  {
    drug1: 'Aspirin',
    drug2: 'Lisinopril',
    risk: 'high',
    message: 'NSAIDs can reduce ACE inhibitor effectiveness and increase renal risk.',
  },
  {
    drug1: 'Metformin',
    drug2: 'Prednisone',
    risk: 'medium',
    message: 'May reduce glycemic control. Monitor blood glucose closely.',
  },
  {
    drug1: 'Atorvastatin',
    drug2: 'Amlodipine',
    risk: 'low',
    message: 'Minor interaction. Monitor for muscle symptoms at higher doses.',
  },
];

export const mockSchedules = [
  { medicine: 'Metformin', times: ['08:00'], dosage: '500mg after breakfast' },
  { medicine: 'Lisinopril', times: ['09:00'], dosage: '10mg once daily' },
  { medicine: 'Atorvastatin', times: ['21:00'], dosage: '20mg at night' },
  { medicine: 'Aspirin', times: ['13:00'], dosage: '75mg after lunch' },
];

export const mockVitals = [
  { temperature: 36.9, spo2: 98, heart_rate: 76, risk: 'low' },
  { temperature: 37.8, spo2: 95, heart_rate: 102, risk: 'medium' },
  { temperature: 39.1, spo2: 88, heart_rate: 124, risk: 'high' },
];

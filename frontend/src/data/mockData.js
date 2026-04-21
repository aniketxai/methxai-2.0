export const systemStatus = {
  online: true,
  uptime: '14h 23m',
  lastSync: '2 min ago',
  espStatus: 'CONNECTED',
  motorStatus: 'READY',
};

export const dashboardStats = {
  totalMedicines: 24,
  activeAlerts: 3,
  expiryWarnings: 2,
  dispensedToday: 8,
};

export const inventory = [
  { id: 1, name: 'Metformin', dosage: '500mg', expiry: '2025-08-15', qty: 45, status: 'safe', slot: 'A' },
  { id: 2, name: 'Lisinopril', dosage: '10mg', expiry: '2024-11-30', qty: 12, status: 'warning', slot: 'B' },
  { id: 3, name: 'Atorvastatin', dosage: '20mg', expiry: '2024-06-01', qty: 6, status: 'dangerous', slot: 'C' },
  { id: 4, name: 'Amlodipine', dosage: '5mg', expiry: '2025-12-20', qty: 30, status: 'safe', slot: 'D' },
  { id: 5, name: 'Omeprazole', dosage: '20mg', expiry: '2025-03-10', qty: 18, status: 'safe', slot: 'A' },
  { id: 6, name: 'Aspirin', dosage: '75mg', expiry: '2024-09-05', qty: 8, status: 'warning', slot: 'B' },
  { id: 7, name: 'Glimepiride', dosage: '2mg', expiry: '2025-07-22', qty: 22, status: 'safe', slot: 'C' },
  { id: 8, name: 'Losartan', dosage: '50mg', expiry: '2024-05-15', qty: 3, status: 'dangerous', slot: 'D' },
];

export const alerts = [
  {
    id: 1,
    drugA: 'Metformin',
    drugB: 'Lisinopril',
    severity: 'moderate',
    description: 'Concurrent use may increase risk of hypoglycemia. Monitor blood glucose levels closely.',
    timestamp: '2024-01-15 09:23',
  },
  {
    id: 2,
    drugA: 'Aspirin',
    drugB: 'Lisinopril',
    severity: 'high',
    description: 'NSAIDs can reduce the antihypertensive effect of ACE inhibitors. Avoid concurrent use.',
    timestamp: '2024-01-15 08:45',
  },
  {
    id: 3,
    drugA: 'Atorvastatin',
    drugB: 'Amlodipine',
    severity: 'low',
    description: 'Amlodipine may slightly increase atorvastatin plasma levels. No dose adjustment required.',
    timestamp: '2024-01-14 22:10',
  },
];

export const vendingSlots = [
  { id: 'A', medicine: 'Metformin 500mg', qty: 45, status: 'ready', motor: 'IDLE', safe: true },
  { id: 'B', medicine: 'Lisinopril 10mg', qty: 12, status: 'ready', motor: 'IDLE', safe: false },
  { id: 'C', medicine: 'Atorvastatin 20mg', qty: 6, status: 'low', motor: 'IDLE', safe: false },
  { id: 'D', medicine: 'Amlodipine 5mg', qty: 30, status: 'ready', motor: 'IDLE', safe: true },
];

export const schedule = [
  {
    id: 1,
    time: 'morning',
    label: '08:00 AM',
    medicines: [
      { name: 'Metformin', dosage: '500mg', taken: true },
      { name: 'Lisinopril', dosage: '10mg', taken: true },
    ],
  },
  {
    id: 2,
    time: 'afternoon',
    label: '01:00 PM',
    medicines: [
      { name: 'Omeprazole', dosage: '20mg', taken: false },
      { name: 'Aspirin', dosage: '75mg', taken: false },
    ],
  },
  {
    id: 3,
    time: 'night',
    label: '09:00 PM',
    medicines: [
      { name: 'Atorvastatin', dosage: '20mg', taken: false },
      { name: 'Amlodipine', dosage: '5mg', taken: false },
      { name: 'Glimepiride', dosage: '2mg', taken: false },
    ],
  },
];

export const ocrSample = {
  medicineName: 'Metformin Hydrochloride',
  dosage: '500mg',
  expiryDate: '2025-08-15',
  manufacturer: 'Sun Pharma',
  batchNo: 'MF2408X',
  quantity: 1,
  status: 'safe',
};

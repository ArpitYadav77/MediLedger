export const users = [
  { id: '1', name: 'PharmaCorp Inc.', role: 'Manufacturer', email: 'admin@pharmacorp.com' },
  { id: '2', name: 'Global Logistics', role: 'Distributor', email: 'dispatch@globallogistics.com' },
  { id: '3', name: 'City Health Pharmacy', role: 'Pharmacy', email: 'store@cityhealth.com' },
  { id: '4', name: 'FDA Compliance', role: 'Regulator', email: 'audit@fda.gov' },
];

export const stats = {
  Manufacturer: [
    { label: 'Total Batches Created', value: '1,248', change: '+12%', trend: 'up' },
    { label: 'Active Shipments', value: '42', change: '+5%', trend: 'up' },
    { label: 'Expiring Soon', value: '8', change: '-2%', trend: 'down' },
    { label: 'Verification Success', value: '99.8%', change: '+0.1%', trend: 'up' },
  ],
  Distributor: [
    { label: 'Incoming Shipments', value: '18', change: '+4%', trend: 'up' },
    { label: 'In-Transit Batches', value: '56', change: '+15%', trend: 'up' },
    { label: 'Delayed Shipments', value: '3', change: '-1', trend: 'down' },
    { label: 'Delivered Today', value: '12', change: '+2', trend: 'up' },
  ],
  Pharmacy: [
    { label: 'Received Inventory', value: '840', change: '+120', trend: 'up' },
    { label: 'Available Stock', value: '3,200', change: '-50', trend: 'down' },
    { label: 'Expiring Soon', value: '15', change: '+3', trend: 'up' },
    { label: 'Suspicious Scans', value: '0', change: '0', trend: 'neutral' },
  ],
  Regulator: [
    { label: 'Flagged Batches', value: '4', change: '+1', trend: 'up' },
    { label: 'Counterfeit Alerts', value: '2', change: '-1', trend: 'down' },
    { label: 'Compliance Score', value: '98/100', change: '+2', trend: 'up' },
    { label: 'Pending Audits', value: '7', change: '+3', trend: 'up' },
  ],
};

export const batches = [
  {
    id: 'BAT-2024-8991',
    drugName: 'Amoxicillin 500mg',
    manufacturer: 'PharmaCorp Inc.',
    mfgDate: '2024-01-15',
    expDate: '2025-01-15',
    currentOwner: 'City Health Pharmacy',
    status: 'Delivered',
    verification: 'Verified',
  },
  {
    id: 'BAT-2024-8992',
    drugName: 'Lisinopril 20mg',
    manufacturer: 'PharmaCorp Inc.',
    mfgDate: '2024-02-10',
    expDate: '2026-02-10',
    currentOwner: 'Global Logistics',
    status: 'In Transit',
    verification: 'Pending',
  },
  {
    id: 'BAT-2024-8993',
    drugName: 'Atorvastatin 40mg',
    manufacturer: 'MedLife Ltd.',
    mfgDate: '2023-11-05',
    expDate: '2024-05-05',
    currentOwner: 'PharmaCorp Inc.',
    status: 'Flagged',
    verification: 'Counterfeit',
  },
  {
    id: 'BAT-2024-8994',
    drugName: 'Metformin 1000mg',
    manufacturer: 'PharmaCorp Inc.',
    mfgDate: '2024-03-01',
    expDate: '2027-03-01',
    currentOwner: 'PharmaCorp Inc.',
    status: 'Manufactured',
    verification: 'Verified',
  },
  {
    id: 'BAT-2024-8995',
    drugName: 'Ibuprofen 400mg',
    manufacturer: 'HealthCare Solutions',
    mfgDate: '2023-08-20',
    expDate: '2025-08-20',
    currentOwner: 'City Health Pharmacy',
    status: 'Delivered',
    verification: 'Verified',
  },
];

export const alerts = [
  { id: 1, type: 'Counterfeit', message: 'Suspicious duplicate scan detected for BAT-2024-8993 in New York.', severity: 'High', date: '2 hrs ago' },
  { id: 2, type: 'Expiry', message: 'Batch BAT-2023-1120 (Aspirin) is expiring in 15 days.', severity: 'Medium', date: '5 hrs ago' },
  { id: 3, type: 'Delay', message: 'Shipment TRK-882 delayed due to weather conditions. Expected +2 days.', severity: 'Low', date: '1 day ago' },
];

export const timelineEvents = [
  { id: 1, status: 'Batch Created', actor: 'PharmaCorp Inc.', location: 'New Jersey Facility', timestamp: '2024-03-10 08:00 AM', completed: true },
  { id: 2, status: 'Quality Checked', actor: 'PharmaCorp QA', location: 'New Jersey Facility', timestamp: '2024-03-11 10:30 AM', completed: true },
  { id: 3, status: 'Picked by Distributor', actor: 'Global Logistics', location: 'NJ Distribution Hub', timestamp: '2024-03-12 14:15 PM', completed: true },
  { id: 4, status: 'In Transit', actor: 'Global Logistics', location: 'En Route to NY', timestamp: '2024-03-13 09:00 AM', completed: true },
  { id: 5, status: 'Delivered to Pharmacy', actor: 'City Health Pharmacy', location: 'New York Store', timestamp: '2024-03-14 11:45 AM', completed: false },
  { id: 6, status: 'Verified by Customer', actor: 'End Consumer', location: 'Pending', timestamp: '-', completed: false },
];

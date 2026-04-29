export enum Role {
  MANUFACTURER = 'Manufacturer',
  DISTRIBUTOR = 'Distributor',
  PHARMACY = 'Pharmacy',
  REGULATOR = 'Regulator',
}

export enum BatchStatus {
  CREATED = 'created',
  ASSIGNED = 'assigned',
  IN_TRANSIT = 'in_transit',
  DELIVERED = 'delivered',
  VERIFIED = 'verified',
  FLAGGED = 'flagged',
  EXPIRED = 'expired',
}

export enum VerificationStatus {
  GENUINE = 'genuine',
  EXPIRED = 'expired',
  COUNTERFEIT = 'counterfeit',
  DUPLICATE = 'duplicate',
  UNVERIFIED = 'unverified',
}

export enum AlertSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

export enum AlertStatus {
  OPEN = 'open',
  INVESTIGATING = 'investigating',
  RESOLVED = 'resolved',
  FALSE_POSITIVE = 'false_positive',
}

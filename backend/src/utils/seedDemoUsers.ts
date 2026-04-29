import { User } from '../models/User';
import { Role } from '../types';

const DEMO_USERS = [
  {
    fullName: 'Demo Manufacturer',
    email: 'demo@mediledger.com',
    password: 'demo@123',
    role: Role.MANUFACTURER,
    companyName: 'PharmaCorp Ltd.',
    complianceStatus: 'approved',
  },
  {
    fullName: 'Demo Distributor',
    email: 'distributor@mediledger.com',
    password: 'demo@123',
    role: Role.DISTRIBUTOR,
    companyName: 'Global MedDistrib',
    complianceStatus: 'approved',
  },
  {
    fullName: 'Demo Pharmacy',
    email: 'pharmacy@mediledger.com',
    password: 'demo@123',
    role: Role.PHARMACY,
    companyName: 'CityPharm Retail',
    complianceStatus: 'approved',
  },
  {
    fullName: 'Demo Regulator',
    email: 'regulator@mediledger.com',
    password: 'demo@123',
    role: Role.REGULATOR,
    companyName: 'National Drug Authority',
    complianceStatus: 'approved',
  },
];

/**
 * Seeds demo users on server start if they do not already exist.
 * Passwords are hashed by the User model pre-save hook — no manual bcrypt here.
 */
export const seedDemoUsers = async (): Promise<void> => {
  try {
    for (const userData of DEMO_USERS) {
      const exists = await User.findOne({ email: userData.email });
      if (!exists) {
        await User.create(userData);
        console.log(`✅ Demo user seeded: ${userData.email} (${userData.role})`);
      }
    }
  } catch (err: any) {
    // Non-fatal — app still runs even if seeding fails
    console.warn('⚠  Demo user seeding failed:', err.message);
  }
};

import dns from 'node:dns';
import mongoose from 'mongoose';
import { env } from './env';

const DNS_ERROR_CODES = new Set(['EBADRESP', 'ECONNREFUSED', 'ESERVFAIL', 'ETIMEOUT']);

function isSrvDnsError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: string; syscall?: string };
  return err.syscall === 'querySrv' || (err.code !== undefined && DNS_ERROR_CODES.has(err.code));
}

export async function connectDatabase(uri?: string): Promise<void> {
  const connectionUri = uri ?? env.MONGODB_URI;

  if (!connectionUri) {
    throw new Error('MONGODB_URI is not configured. Check your server/.env file.');
  }

  mongoose.set('strictQuery', true);
  const options = { serverSelectionTimeoutMS: 10_000 };

  try {
    await mongoose.connect(connectionUri, options);
  } catch (error) {
    if (connectionUri.startsWith('mongodb+srv://') && isSrvDnsError(error)) {
      console.warn('DNS SRV lookup failed with system DNS. Retrying with public DNS (8.8.8.8, 1.1.1.1)...');
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      await mongoose.connect(connectionUri, options);
      return;
    }
    throw error;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}

export function getDatabaseStatus(): 'connected' | 'disconnected' | 'connecting' {
  switch (mongoose.connection.readyState) {
    case 1:
      return 'connected';
    case 2:
      return 'connecting';
    default:
      return 'disconnected';
  }
}

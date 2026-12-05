import 'dotenv/config';
import { target } from './safety.cjs';
export const env = target(process.env.BASE_URL, process.env.ALLOW_LOCAL_TESTS === 'true');
export const recordEvidence = env.localEnabled && process.env.RECORD_LOCAL_EVIDENCE === 'true';

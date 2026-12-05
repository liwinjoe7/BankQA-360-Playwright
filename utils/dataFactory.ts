import { randomUUID } from 'node:crypto';
export function customer() {
  const suffix = randomUUID().replace(/-/g, '').slice(0, 12);
  return { firstName: 'QA', lastName: 'Synthetic', street: '100 Test Avenue', city: 'Test City',
    state: 'CA', zip: '00000', phone: '2025550100', ssn: '000000000',
    username: `qa_${suffix}`, password: `Test!${suffix}A9` };
}
export type Customer = ReturnType<typeof customer>;

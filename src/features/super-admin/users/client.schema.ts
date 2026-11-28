import { z } from 'zod'

export const clientSchema = z.object({
  username: z.string().trim().min(2, 'Enter at least 2 characters.').max(64),
  email: z.string().trim().email('Enter a valid email address.'),
  mobile: z
    .string()
    .trim()
    .min(8, 'Enter a valid mobile number.')
    .max(20, 'Mobile number must be 20 characters or fewer.')
    .regex(/^[0-9+()\s-]+$/, 'Enter a valid mobile number.'),
  broker: z.string().min(1, 'Select a broker.'),
  plan: z.string().min(1, 'Select an active plan.'),
  tradingEnabled: z.boolean(),
  isActive: z.boolean(),
  serviceEnd: z.string().min(1, 'Select a service end date.'),
})

export type ClientFormValues = z.infer<typeof clientSchema>

export interface ClientRecord extends ClientFormValues {
  id: string
  createdBy: string
  createdAt: string
}

import { z } from 'zod';

export const newAccountSchema = z.object({
  name: z.string().min(3, { message: 'El nombre debe tener al menos 3 caracteres.' }),
  type: z.enum(['Challenge', 'Real', 'Demo'], { required_error: 'El tipo de cuenta es obligatorio.' }),
  initialCapital: z.coerce.number().min(1, { message: 'El capital inicial debe ser un número positivo.' }),
  phases: z.string().optional(),
  phase1Target: z.coerce.number().optional(),
  phase2Target: z.coerce.number().optional(),
  phase3Target: z.coerce.number().optional(),
  dailyRisk: z.coerce.number().optional(),
  totalRisk: z.coerce.number().optional(),
  notes: z.string().optional(),
}).refine(data => {
  if (data.type === 'Challenge') {
    const phases = parseInt(data.phases ?? '0', 10);
    if (phases === 1) return data.phase1Target != null;
    if (phases === 2) return data.phase1Target != null && data.phase2Target != null;
    if (phases === 3) return data.phase1Target != null && data.phase2Target != null && data.phase3Target != null;
    return data.dailyRisk != null && data.totalRisk != null;
  }
  return true;
}, {
  message: 'Las cuentas de desafío requieren los objetivos y riesgos correspondientes.',
  path: ['type'],
});

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export const newTradeSchema = z.object({
    ticker: z.string().min(3, "El ticker debe tener al menos 3 caracteres.").toUpperCase(),
    entryPrice: z.coerce.number().positive("El precio de entrada debe ser positivo."),
    exitPrice: z.coerce.number().positive("El precio de salida debe ser positivo."),
    size: z.coerce.number().positive("El tamaño debe ser positivo."),
    operationType: z.enum(['buy', 'sell'], { required_error: "El tipo de operación es obligatorio." }),
    resultType: z.enum(['TP', 'SL'], { required_error: "El tipo de resultado es obligatorio." }),
    resultUSD: z.coerce.number().positive("El resultado en USD debe ser un número positivo."),
    notes: z.string().optional(),
    image: z
        .any()
        .refine((files) => !files || (files instanceof FileList && files.length > 0), "Se requiere una imagen.")
        .refine((files) => !files || (files instanceof FileList && files?.[0]?.size <= MAX_FILE_SIZE), `El tamaño máximo es 5MB.`)
        .refine(
            (files) => !files || (files instanceof FileList && ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type)),
            "Solo se aceptan .jpg, .jpeg, .png y .webp."
        )
        .optional(),
});

export const newWithdrawalSchema = z.object({
    amount: z.coerce.number().positive("El monto del retiro debe ser un número positivo."),
});

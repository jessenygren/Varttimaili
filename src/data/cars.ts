import { ALL_200_CARS } from './carsCatalog';
import { CarModel } from '../types';

export const PAINT_COLORS = [
  { name: 'Kirsikanpunainen', hex: '#dc2626' },
  { name: 'Salpausselän sininen', hex: '#2563eb' },
  { name: 'Kujalan musta', hex: '#1e293b' },
  { name: 'Laadan beige', hex: '#d6c3a5' },
  { name: 'Vesijärven turkoosi', hex: '#0d9488' },
  { name: 'Kulta-okra', hex: '#d97706' },
  { name: 'Havu-vihreä', hex: '#15803d' },
  { name: 'Kromivalkoinen', hex: '#e2e8f0' },
  { name: 'Neon-oranssi', hex: '#ea580c' },
  { name: 'Ametisti', hex: '#7c3aed' },
];

export const CAR_MODELS: CarModel[] = ALL_200_CARS;

export function getCarModel(modelId: string): CarModel {
  const found = CAR_MODELS.find((c) => c.id === modelId);
  return found ?? CAR_MODELS[0];
}

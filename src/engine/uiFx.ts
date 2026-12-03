import { audioEngine } from './audioEngine';

export type UiFxKind =
  | 'sleep'
  | 'eat'
  | 'drink_beer'
  | 'drink_coffee'
  | 'sauna'
  | 'wrench'
  | 'paint'
  | 'fuel'
  | 'cash'
  | 'magazine'
  | 'cruising';

export interface UiFxEvent {
  id: number;
  kind: UiFxKind;
  title: string;
  subtitle?: string;
  accentColor?: string;
}

type UiFxListener = (evt: UiFxEvent) => void;

const listeners = new Set<UiFxListener>();
let nextFxId = 1;

export function subscribeUiFx(listener: UiFxListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function triggerUiFx(params: Omit<UiFxEvent, 'id'>) {
  // Play matching procedural Web Audio SFX
  switch (params.kind) {
    case 'sleep':
      audioEngine.playRoosterCrow();
      break;
    case 'eat':
      audioEngine.playEatSfx();
      break;
    case 'drink_beer':
      audioEngine.playDrinkSfx('beer');
      break;
    case 'drink_coffee':
      audioEngine.playDrinkSfx('coffee');
      break;
    case 'sauna':
      audioEngine.playSaunaSizzle();
      break;
    case 'wrench':
      audioEngine.playWrenchSfx();
      break;
    case 'paint':
      audioEngine.playSprayPaintSfx();
      break;
    case 'fuel':
      audioEngine.playFuelPumpSfx();
      break;
    case 'cash':
    case 'cruising':
      audioEngine.playCashRegisterSfx();
      break;
    case 'magazine':
      audioEngine.playPageFlipSfx();
      break;
  }

  const event: UiFxEvent = {
    id: nextFxId++,
    ...params,
  };
  for (const listener of listeners) {
    listener(event);
  }
}

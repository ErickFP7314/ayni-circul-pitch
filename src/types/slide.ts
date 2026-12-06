export type DeckStyleId = 'ayni-noir' | 'aurora' | 'editorial' | 'neon';

export interface SpeakerCue {
  timeRange: string;
  pace: string;
  tone: string;
  devices: string[];
  talkingPoints: string[];
  deliveryNote: string;
  transition: string;
}

export interface SlideDefinition {
  id: string;
  number: string;
  section: string;
  title: string;
  subtitle: string;
  badge: string;
  durationHint: string;
  speakerCue: SpeakerCue;
}

export interface DeckStylePreset {
  id: DeckStyleId;
  name: string;
  tagline: string;
  isLight: boolean;
}

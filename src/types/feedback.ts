export type FeedbackMood = 'sweet' | 'heart' | 'spicy' | 'touching' | 'sparkle';

export interface LoveFeedback {
  id: string;
  characterId: string;
  characterName: string;
  senderName: string;
  mood: FeedbackMood;
  rating: number;
  message: string;
  createdAt: number;
}

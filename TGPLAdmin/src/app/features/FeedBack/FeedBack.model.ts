import { Base } from '../../core/shared/base.model';
export interface FeedBack extends Base {
  email: string;
  cellNumber: string;
  appVersion: string;
  device: string;
  platform: string;
  comments: string;
  rating: number;
  category: string;
  categoryId: number;
  reply?: string; // ← add
  status?: number | string;
  documents?: File[];
}

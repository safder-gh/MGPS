import { Base } from './base.model';

// column.model.ts
export interface GenericActions<T = Base> {
  label: string; // Button text
  icon?: string; // Bootstrap icon or similar
  class?: string; // Custom CSS classes
  tooltip?: string; // Optional tooltip text
  show?: (item: T) => boolean; // Optional condition to show/hide
  onClick?: (item: T) => void; // Event handler
  eventName?: 'edit' | 'delete' | 'forwordto' | any;
}

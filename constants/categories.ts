export type Category = {
  id: string;
  label: string;
  icon: string;
  color: string;
};

export const CATEGORIES: Category[] = [
  { id: 'personal',      label: 'Personal',      icon: 'person-outline',       color: '#4f46e5' },
  { id: 'social',        label: 'Social',         icon: 'people-outline',       color: '#db2777' },
  { id: 'work',          label: 'Work',           icon: 'briefcase-outline',    color: '#0284c7' },
  { id: 'finance',       label: 'Finance',        icon: 'card-outline',         color: '#059669' },
  { id: 'shopping',      label: 'Shopping',       icon: 'cart-outline',         color: '#d97706' },
  { id: 'entertainment', label: 'Entertainment',  icon: 'film-outline',         color: '#7c3aed' },
  { id: 'other',         label: 'Other',          icon: 'ellipsis-horizontal',  color: '#6b7280' },
];

export function getCategoryById(id?: string): Category | undefined {
  return CATEGORIES.find(c => c.id === id);
}

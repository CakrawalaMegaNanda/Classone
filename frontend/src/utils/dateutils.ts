export const dateUtils = {
  getCurrentDate: (): string => {
    return new Date().toISOString().split('T')[0];
  },

  getCurrentDateTime: (): string => {
    return new Date().toISOString();
  },

  addDays: (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  addMonths: (date: Date, months: number): Date => {
    const result = new Date(date);
    result.setMonth(result.getMonth() + months);
    return result;
  },

  isToday: (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  },

  isPast: (date: Date): boolean => {
    return date < new Date();
  },

  isFuture: (date: Date): boolean => {
    return date > new Date();
  },

  getDaysBetween: (start: Date, end: Date): number => {
    const oneDay = 24 * 60 * 60 * 1000;
    return Math.round(Math.abs((start.getTime() - end.getTime()) / oneDay));
  },

  formatForInput: (date: Date): string => {
    return date.toISOString().split('T')[0];
  },

  formatTimeForInput: (date: Date): string => {
    return date.toTimeString().split(' ')[0].substring(0, 5);
  },
};
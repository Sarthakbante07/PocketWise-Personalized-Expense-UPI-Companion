
export interface DateRange {
  startDate: string;
  endDate: string;
}

// Convert local calendar date boundary into UTC ISO timestamp.
const toUTCISOString = (date: Date): string => {
  return date.toISOString();
};

// Monday to Sunday. End date is exclusive.
export const getWeekRange = (date: Date): DateRange => {
  const start = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const daysFromMonday = (start.getDay() + 6) % 7;
  start.setDate(start.getDate() - daysFromMonday);

  const end = new Date(start);
  end.setDate(end.getDate() + 7);

  return {
    startDate: toUTCISOString(start),
    endDate: toUTCISOString(end),
  };
};

// Current calendar month.
export const getMonthRange = (date: Date): DateRange => {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 1);

  return {
    startDate: toUTCISOString(start),
    endDate: toUTCISOString(end),
  };
};

// Previous calendar week.
export const getPreviousWeekRange = (date: Date): DateRange => {
  const current = getWeekRange(date);

  const start = new Date(current.startDate);
  start.setDate(start.getDate() - 7);

  const end = new Date(current.startDate);

  return {
    startDate: toUTCISOString(start),
    endDate: toUTCISOString(end),
  };
};

// Previous calendar month.
export const getPreviousMonthRange = (date: Date): DateRange => {
  const start = new Date(date.getFullYear(), date.getMonth() - 1, 1);
  const end = new Date(date.getFullYear(), date.getMonth(), 1);

  return {
    startDate: toUTCISOString(start),
    endDate: toUTCISOString(end),
  };
};

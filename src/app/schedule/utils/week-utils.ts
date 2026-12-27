import { addDays, getISOWeek, getISOWeekYear, setISOWeek, startOfWeek } from 'date-fns';
import { Week } from '../models/schedule.model';

export const getCurrentWeek = () => getWeekForDate(new Date());

export const getWeekForDate = (date: Date): Week => {
    const monday = startOfWeek(date, { weekStartsOn: 1 });
    const sunday = addDays(monday, 6);
    // ISO 8601 week numbering ("KW"). Year and week number must be taken from the same system:
    // a week spanning a year boundary (e.g. 28.12.2026 – 03.01.2027) is 2026/53, not 2027/1.
    const year = getISOWeekYear(monday);
    const calendarWeek = getISOWeek(monday);
    const currentWeek = getCurrentWeekInfo();
    const isCurrentWeek = currentWeek.year === year && currentWeek.calendarWeek === calendarWeek;

    return {
        year,
        startDate: monday,
        endDate: sunday,
        calendarWeek,
        isCurrentWeek,
    };
};

export const getWeekByYearAndWeek = (year: number, week: number): Week => {
    // Jan 4 is always in ISO week 1 of its year, so it is a safe anchor to resolve (year, week).
    // Out-of-range weeks (e.g. week 53 of a 52-week year or week 0) roll over into the
    // neighbouring year, which the previous/next navigation relies on.
    const dateInWeek = setISOWeek(new Date(year, 0, 4), week);
    return getWeekForDate(dateInWeek);
};

const getCurrentWeekInfo = () => {
    const monday = startOfWeek(new Date(), { weekStartsOn: 1 });
    return {
        year: getISOWeekYear(monday),
        calendarWeek: getISOWeek(monday),
    };
};

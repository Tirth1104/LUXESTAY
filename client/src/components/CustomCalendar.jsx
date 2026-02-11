import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const CustomCalendar = ({ checkInDate, checkOutDate, onChange, unavailableDates = [] }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [hoverDate, setHoverDate] = useState(null);

    // Parse incoming dates to Date objects or null
    const startDate = checkInDate ? new Date(checkInDate) : null;
    const endDate = checkOutDate ? new Date(checkOutDate) : null;

    // Reset time parts for comparison
    if (startDate) startDate.setHours(0, 0, 0, 0);
    if (endDate) endDate.setHours(0, 0, 0, 0);

    // Simple static holidays for demonstration
    const holidays = {
        '0-1': 'New Year',
        '1-14': 'Valentine\'s',
        '2-17': 'St. Patrick\'s',
        '6-4': 'Independence',
        '9-31': 'Halloween',
        '10-26': 'Thanksgiving',
        '11-25': 'Christmas',
        '11-31': 'New Year\'s Eve',
    };

    const getHoliday = (date) => {
        if (!date) return null;
        const key = `${date.getMonth()}-${date.getDate()}`;
        return holidays[key];
    };

    const getDaysInMonth = (date) => {
        const year = date.getFullYear();
        const month = date.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const days = [];

        // Pad start days
        for (let i = 0; i < firstDay.getDay(); i++) {
            days.push(null);
        }

        // Add actual days
        for (let i = 1; i <= lastDay.getDate(); i++) {
            days.push(new Date(year, month, i));
        }

        return days;
    };

    const days = getDaysInMonth(currentDate);
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

    const handlePrevMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const isDateUnavailable = (date) => {
        if (!date) return false;
        const dateStr = date.toISOString().split('T')[0];
        return unavailableDates.includes(dateStr);
    };

    const isDateSelected = (date) => {
        if (!date) return false;
        date.setHours(0, 0, 0, 0);
        if (startDate && date.getTime() === startDate.getTime()) return true;
        if (endDate && date.getTime() === endDate.getTime()) return true;
        return false;
    };

    const isDateInRange = (date) => {
        if (!date || !startDate || !endDate) return false;
        date.setHours(0, 0, 0, 0);
        return date > startDate && date < endDate;
    };

    const isDateInHoverRange = (date) => {
        if (!date || !startDate || endDate || !hoverDate) return false;
        if (isDateUnavailable(date)) return false;

        date.setHours(0, 0, 0, 0);
        const hover = new Date(hoverDate);
        hover.setHours(0, 0, 0, 0);

        if (hover < startDate) return false; // Don't highlight backwards

        // Ensure no unavailable dates in between
        let runner = new Date(startDate);
        while (runner < hover) {
            runner.setDate(runner.getDate() + 1);
            if (isDateUnavailable(runner)) return false;
        }

        return date > startDate && date <= hover;
    };

    const handleDateClick = (date) => {
        if (!date || isDateUnavailable(date)) return;
        date.setHours(0, 0, 0, 0);

        // Format for parent component (YYYY-MM-DD)
        const offset = date.getTimezoneOffset();
        const adjustedDate = new Date(date.getTime() - (offset * 60 * 1000));
        const dateStr = adjustedDate.toISOString().split('T')[0];

        if (!checkInDate || (checkInDate && checkOutDate)) {
            // Start new selection
            onChange(dateStr, '');
        } else if (date < startDate) {
            // New start date if clicked before current start
            onChange(dateStr, '');
        } else {
            // Check if any unavailable dates in between
            let valid = true;
            let runner = new Date(startDate);
            while (runner < date) {
                runner.setDate(runner.getDate() + 1);
                if (isDateUnavailable(runner)) {
                    valid = false;
                    break;
                }
            }

            if (valid) {
                onChange(checkInDate, dateStr);
            } else {
                alert("Some dates in this range are unavailable.");
            }
        }
    };

    return (
        <section className="relative py-2">
            <div className="w-full max-w-7xl mx-auto">
                <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="flex items-center gap-4">
                        <h5 className="text-xl leading-8 font-semibold text-gray-900 dark:text-white">
                            {months[currentDate.getMonth()]} {currentDate.getFullYear()}
                        </h5>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={handlePrevMonth}
                                type="button"
                                className="flex py-2 pl-1.5 pr-3 rounded-md bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 items-center gap-1.5 text-xs font-medium text-gray-900 dark:text-gray-200 transition-all duration-500 hover:bg-gray-100 dark:hover:bg-white/10"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button
                                onClick={handleNextMonth}
                                type="button"
                                className="flex py-2 pl-1.5 pr-3 rounded-md bg-gray-50 dark:bg-white/5 border border-gray-300 dark:border-white/10 items-center gap-1.5 text-xs font-medium text-gray-900 dark:text-gray-200 transition-all duration-500 hover:bg-gray-100 dark:hover:bg-white/10"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="border border-gray-200 dark:border-white/10 rounded-xl overflow-hidden">
                    <div className="grid grid-cols-7 divide-gray-200 dark:divide-white/10 border-b border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="p-2 flex items-center justify-center">
                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{day}</span>
                            </div>
                        ))}
                    </div>

                    <div className="grid grid-cols-7 divide-y divide-gray-200 dark:divide-white/10 bg-white dark:bg-slate-900">
                        {days.map((date, index) => {
                            if (!date) return (
                                <div key={`empty-${index}`} className="p-2 h-10 sm:h-12 border-r border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/5 last:border-r-0"></div>
                            );

                            const selected = isDateSelected(date);
                            const inRange = isDateInRange(date);
                            const inHover = isDateInHoverRange(date);
                            const isToday = new Date().toDateString() === date.toDateString();
                            const holiday = getHoliday(date);
                            const unavailable = isDateUnavailable(date);

                            return (
                                <div
                                    key={date.toISOString()}
                                    onClick={() => handleDateClick(date)}
                                    onMouseEnter={() => setHoverDate(date)}
                                    onMouseLeave={() => setHoverDate(null)}
                                    className={`
                                        p-1 sm:p-2 border-r border-gray-200 dark:border-white/10 flex flex-col justify-between transition-all duration-300 relative last:border-r-0 group h-10 sm:h-12
                                        ${unavailable ? 'bg-gray-100 dark:bg-white/5 cursor-not-allowed opacity-50' : 'cursor-pointer'}
                                        ${selected ? 'bg-primary/10' : (!unavailable && 'hover:bg-gray-50 dark:hover:bg-white/5')}
                                        ${(inRange || inHover) ? 'bg-primary/5' : ''}
                                    `}
                                >
                                    {(inRange || inHover) && (
                                        <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                                    )}

                                    {unavailable && (
                                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                            <div className="w-full h-px bg-gray-400 dark:bg-gray-600 rotate-45 transform origin-center"></div>
                                        </div>
                                    )}

                                    <div className="flex justify-between items-start w-full">
                                        <span
                                            className={`
                                                text-xs font-semibold flex items-center justify-center w-6 h-6 rounded-full z-10
                                                ${selected ? 'bg-primary text-white' : ''}
                                                ${!selected && isToday ? 'bg-gray-900 dark:bg-white text-white dark:text-black' : ''}
                                                ${!selected && !isToday ? 'text-gray-900 dark:text-gray-300' : ''}
                                                ${unavailable ? 'text-gray-400 dark:text-gray-600' : ''}
                                            `}
                                        >
                                            {date.getDate()}
                                        </span>
                                        {holiday && !unavailable && (
                                            <span className="w-1.5 h-1.5 rounded-full bg-red-400 block sm:hidden" title={holiday}></span>
                                        )}
                                    </div>

                                    {selected && (
                                        <span className="text-[10px] font-medium text-primary hidden sm:block truncate self-start mt-1">
                                            {date.getTime() === startDate?.getTime() ? 'Check-in' : 'Check-out'}
                                        </span>
                                    )}

                                    {!selected && holiday && !unavailable && (
                                        <span className="text-[10px] font-medium text-red-400 hidden sm:block truncate self-start mt-1 max-w-full">
                                            {holiday}
                                        </span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default CustomCalendar;

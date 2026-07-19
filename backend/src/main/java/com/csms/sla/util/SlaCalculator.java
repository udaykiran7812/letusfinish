package com.csms.sla.util;

import com.csms.calendar.entity.BusinessHours;
import com.csms.calendar.entity.Holiday;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

@Component
public class SlaCalculator {

    public LocalDateTime calculateDeadline(LocalDateTime startDateTime, int limitMinutes, List<BusinessHours> bizHours, List<Holiday> holidays) {
        if (bizHours == null || bizHours.isEmpty()) {
            // Default to 24/7 calendar if business hours are not configured
            return startDateTime.plusMinutes(limitMinutes);
        }

        LocalDateTime current = startDateTime;
        int remainingMinutes = limitMinutes;
        int maxDaysToPreventInfiniteLoop = 365; // safety guard
        int dayCount = 0;

        while (remainingMinutes > 0 && dayCount < maxDaysToPreventInfiniteLoop) {
            // Check if current date is a holiday
            if (isHoliday(current.toLocalDate(), holidays)) {
                current = current.toLocalDate().plusDays(1).atStartOfDay();
                dayCount++;
                continue;
            }

            // Get business hours for current day of week (1 = Monday, 7 = Sunday)
            BusinessHours hours = getBusinessHoursForDay(current.getDayOfWeek().getValue(), bizHours);
            if (hours == null) {
                // No business hours configured (e.g., weekend), skip to next day
                current = current.toLocalDate().plusDays(1).atStartOfDay();
                dayCount++;
                continue;
            }

            LocalTime start = hours.getStartTime();
            LocalTime end = hours.getEndTime();

            // Adjust current time if it is before start of business day
            if (current.toLocalTime().isBefore(start)) {
                current = current.toLocalDate().atTime(start);
            } 
            // Adjust current time if it is after end of business day -> move to next day start
            else if (current.toLocalTime().isAfter(end) || current.toLocalTime().equals(end)) {
                current = current.toLocalDate().plusDays(1).atTime(start);
                dayCount++;
                continue;
            }

            // Calculate remaining business minutes in the current day
            long availableMinutesInDay = java.time.Duration.between(current.toLocalTime(), end).toMinutes();

            if (remainingMinutes <= availableMinutesInDay) {
                current = current.plusMinutes(remainingMinutes);
                remainingMinutes = 0;
            } else {
                remainingMinutes -= availableMinutesInDay;
                current = current.toLocalDate().plusDays(1).atTime(start);
                dayCount++;
            }
        }

        return current;
    }

    private boolean isHoliday(LocalDate date, List<Holiday> holidays) {
        if (holidays == null) return false;
        return holidays.stream()
                .anyMatch(h -> h.getHolidayDate().equals(date) && h.getActive());
    }

    private BusinessHours getBusinessHoursForDay(int dayOfWeek, List<BusinessHours> bizHours) {
        return bizHours.stream()
                .filter(h -> h.getDayOfWeek() == dayOfWeek && h.getActive())
                .findFirst()
                .orElse(null);
    }
}

package users

import (
	"fmt"
	"time"
)

// UserMetrics adds request-time security metrics to the source user record.
type UserMetrics struct {
	User
	DaysSincePasswordChange int `json:"daysSincePasswordChange"`
	DaysSinceLastAccess     int `json:"daysSinceLastAccess"`
}

// withMetrics uses one reference time for every record in the response.
func withMetrics(records []User, now time.Time) ([]UserMetrics, error) {
	result := make([]UserMetrics, 0, len(records))
	for _, user := range records {
		passwordAge, err := daysSince(user.PasswordChangedAt, now)
		if err != nil {
			return nil, fmt.Errorf("%s: invalid password change date: %w", user.Name, err)
		}
		inactivity, err := daysSince(user.LastAccessedAt, now)
		if err != nil {
			return nil, fmt.Errorf("%s: invalid last access date: %w", user.Name, err)
		}
		result = append(result, UserMetrics{
			User:                    user,
			DaysSincePasswordChange: passwordAge,
			DaysSinceLastAccess:     inactivity,
		})
	}
	return result, nil
}

// daysSince counts UTC calendar days, not elapsed local 24-hour periods.
func daysSince(date string, now time.Time) (int, error) {
	parsed, err := time.Parse(time.DateOnly, date)
	if err != nil {
		return 0, err
	}
	today := now.UTC().Truncate(24 * time.Hour)
	if parsed.After(today) {
		return 0, fmt.Errorf("date %s is in the future", date)
	}
	// Unix seconds avoid time.Duration overflow for very old dates.
	return int((today.Unix() - parsed.Unix()) / 86400), nil
}

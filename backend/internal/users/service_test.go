package users

import (
	"testing"
	"time"
)

func TestDaysSince(t *testing.T) {
	// One fixed UTC day ensures the test does not depend on the system clock.
	now := time.Date(2024, time.March, 1, 12, 0, 0, 0, time.UTC)
	tests := []struct {
		name    string
		date    string
		want    int
		wantErr bool
	}{
		{name: "today", date: "2024-03-01", want: 0},
		{name: "leap day", date: "2024-02-29", want: 1},
		{name: "across leap day", date: "2024-02-28", want: 2},
		{name: "year boundary", date: "2023-12-31", want: 61},
		{name: "invalid date", date: "2024-02-30", wantErr: true},
		{name: "empty date", date: "", wantErr: true},
		{name: "future date", date: "2024-03-02", wantErr: true},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := daysSince(tt.date, now)
			if (err != nil) != tt.wantErr {
				t.Fatalf("error = %v, want error = %v", err, tt.wantErr)
			}
			if !tt.wantErr && got != tt.want {
				t.Errorf("days = %d, want %d", got, tt.want)
			}
		})
	}
}

func TestDaysSinceUsesUTC(t *testing.T) {
	// It is still February locally, but already March 1 in UTC.
	now := time.Date(2024, time.February, 29, 19, 0, 0, 0, time.FixedZone("UTC-6", -6*60*60))
	got, err := daysSince("2024-02-29", now)
	if err != nil || got != 1 {
		t.Fatalf("days = %d, error = %v, want 1 with no error", got, err)
	}
}

func TestWithMetrics(t *testing.T) {
	now := time.Date(2025, time.January, 10, 12, 0, 0, 0, time.UTC)
	record := User{Name: "Example", PasswordChangedAt: "2025-01-01", LastAccessedAt: "2025-01-09", MFAEnabled: true}

	result, err := withMetrics([]User{record}, now)
	if err != nil {
		t.Fatal(err)
	}
	if len(result) != 1 {
		t.Fatalf("got %d records, want 1", len(result))
	}
	if result[0].User != record || result[0].DaysSincePasswordChange != 9 || result[0].DaysSinceLastAccess != 1 {
		t.Errorf("unexpected result: %+v", result[0])
	}
}

func TestWithMetricsRejectsInvalidRecord(t *testing.T) {
	now := time.Date(2025, time.January, 10, 0, 0, 0, 0, time.UTC)
	_, err := withMetrics([]User{{Name: "Example", PasswordChangedAt: "2025-01-01", LastAccessedAt: "bad-date"}}, now)
	if err == nil {
		t.Fatal("expected an error for an invalid last access date")
	}
}

package users

// User represents a human identity. Dates use the ISO 8601 date-only format (YYYY-MM-DD).
type User struct {
	Name                string `json:"name"`
	CreatedAt           string `json:"createdAt"`
	PasswordChangedAt   string `json:"passwordChangedAt"`
	LastAccessedAt      string `json:"lastAccessedAt"`
	MFAEnabled          bool   `json:"mfaEnabled"`
}

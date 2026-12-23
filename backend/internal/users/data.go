package users

// sampleUsers preserves the supplied records, including the original dates.
var sampleUsers = []User{
	{Name: "Foo Bar1", CreatedAt: "2020-10-01", PasswordChangedAt: "2021-10-01", LastAccessedAt: "2025-01-04", MFAEnabled: true},
	{Name: "Foo1 Bar1", CreatedAt: "2019-09-20", PasswordChangedAt: "2019-09-23", LastAccessedAt: "2025-02-08", MFAEnabled: false},
	{Name: "Foo2 Bar2", CreatedAt: "2022-02-03", PasswordChangedAt: "2022-02-03", LastAccessedAt: "2025-02-12", MFAEnabled: false},
	{Name: "Foo3 Bar3", CreatedAt: "2023-03-07", PasswordChangedAt: "2023-03-09", LastAccessedAt: "2022-01-03", MFAEnabled: true},
	{Name: "Foo Bar4", CreatedAt: "2018-04-08", PasswordChangedAt: "2020-04-12", LastAccessedAt: "2022-10-04", MFAEnabled: false},
	{Name: "Human1", CreatedAt: "2018-04-08", PasswordChangedAt: "2024-06-02", LastAccessedAt: "2025-01-03", MFAEnabled: true},
	{Name: "Human2", CreatedAt: "2018-04-08", PasswordChangedAt: "2022-08-22", LastAccessedAt: "2025-05-03", MFAEnabled: false},
	{Name: "Human3", CreatedAt: "2025-04-08", PasswordChangedAt: "2024-06-02", LastAccessedAt: "2025-05-23", MFAEnabled: true},
}

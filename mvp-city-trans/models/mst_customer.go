package models

type MstCustomer struct {
	BaseModel
	IdentityNumber string `gorm:"uniqueIndex;type:varchar(20)" json:"identity_number"`
	FullName       string `gorm:"type:varchar(100)" json:"full_name"`
	Email          string `gorm:"uniqueIndex;type:varchar(100)" json:"email"`
	IsActive       bool   `gorm:"default:true" json:"is_active"`
}

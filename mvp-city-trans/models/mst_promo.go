package models

import "time"

type MstPromo struct {
	BaseModel
	Code           string    `gorm:"uniqueIndex;not null" json:"code"`
	Name           string    `gorm:"not null" json:"name"`
	DiscountAmount float64   `gorm:"not null" json:"discount_amount"`
	StartDate      time.Time `gorm:"not null" json:"start_date"`
	EndDate        time.Time `gorm:"not null" json:"end_date"`
	IsActive       bool      `gorm:"default:true" json:"is_active"`
}

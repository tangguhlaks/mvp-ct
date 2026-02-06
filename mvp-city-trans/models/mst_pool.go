package models

type MstPool struct {
	BaseModel
	Code     string `gorm:"uniqueIndex;size:50" json:"code"`
	Name     string `json:"name"`
	City     string `json:"city"`
	IsActive bool   `gorm:"default:true" json:"is_active"`
}

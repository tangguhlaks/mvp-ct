package models

type MstDriver struct {
	BaseModel
	Code        string `gorm:"uniqueIndex;size:50" json:"code"`
	Name        string `json:"name"`
	WorkingDays string `gorm:"size:20" json:"working_days"` // contoh: "1,2,4"
	IsActive    bool   `gorm:"default:true" json:"is_active"`
}

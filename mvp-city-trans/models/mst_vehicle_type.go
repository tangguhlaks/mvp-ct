package models

type MstVehicleType struct {
	BaseModel
	Name     string `gorm:"uniqueIndex;size:50" json:"name"`
	Capacity int    `json:"capacity"`
	IsActive bool   `gorm:"default:true" json:"is_active"`
}

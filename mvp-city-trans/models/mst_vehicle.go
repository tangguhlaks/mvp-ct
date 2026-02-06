package models

type MstVehicle struct {
	BaseModel
	FleetNumber string `gorm:"uniqueIndex;size:50" json:"fleet_number"`
	Name        string `json:"name"`
	// Foreign Key
	VehicleTypeID uint           `json:"vehicle_type_id"`
	VehicleType   MstVehicleType `gorm:"foreignKey:VehicleTypeID" json:"vehicle_type"`
	IsActive      bool           `gorm:"default:true" json:"is_active"`
}

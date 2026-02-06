package models

import (
	"time"
)

type MstTravelTime struct {
	BaseModel
	DriverID  uint `json:"driver_id"`
	VehicleID uint `json:"vehicle_id"`
	RouteID   uint `json:"route_id"`

	Driver  MstDriver  `gorm:"foreignKey:DriverID" json:"driver"`
	Vehicle MstVehicle `gorm:"foreignKey:VehicleID" json:"vehicle"`
	Route   MstRoute   `gorm:"foreignKey:RouteID" json:"route"`

	DepartureTime time.Time `json:"departure_time"`
	ArrivalTime   time.Time `json:"arrival_time"`

	BasicPrice      float64 `json:"basic_price"`
	AdditionalPrice float64 `json:"additional_price"`
	IsActive        bool    `gorm:"default:true" json:"is_active"`

	Registrations []TrxRegistrationTravel `gorm:"foreignKey:TravelTimeID" json:"registrations,omitempty"`
}

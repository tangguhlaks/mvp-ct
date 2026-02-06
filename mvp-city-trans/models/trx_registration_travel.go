package models

import (
	"time"
)

type TrxRegistrationTravel struct {
	BaseModel
	TravelTimeID uint `json:"travel_time_id"`
	CustomerID   uint `json:"customer_id"`
	SeatNumber   int  `json:"seat_number"`

	TravelTime MstTravelTime `gorm:"foreignKey:TravelTimeID" json:"travel_time"`
	Customer   MstCustomer   `gorm:"foreignKey:CustomerID" json:"customer"`

	PaymentStatus     string     `gorm:"type:varchar(20);default:'Pending'" json:"payment_status"`
	PaymentVerifiedAt *time.Time `json:"payment_verified_at"`

	PromoID        *uint    `json:"promo_id"`
	Promo          MstPromo `gorm:"foreignKey:PromoID" json:"promo"`
	DiscountAmount float64  `gorm:"default:0" json:"discount_amount"`

	IsActive bool `gorm:"default:true" json:"is_active"`
}

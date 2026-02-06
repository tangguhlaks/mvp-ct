package services

import (
	"errors"
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"
	"time"

	"gorm.io/gorm"
)

type RegistrationTravelService struct{}

func NewRegistrationTravelService() *RegistrationTravelService {
	return &RegistrationTravelService{}
}

func (s *RegistrationTravelService) GetAll(filters map[string]interface{}, pagination *utils.Pagination) ([]models.TrxRegistrationTravel, error) {
	var registrations []models.TrxRegistrationTravel
	db := config.DB.
		Preload("TravelTime").
		Preload("TravelTime.Driver").
		Preload("TravelTime.Vehicle").
		Preload("TravelTime.Vehicle.VehicleType").
		Preload("TravelTime.Route").
		Preload("TravelTime.Route.FromPool").
		Preload("TravelTime.Route.ToPool").
		Preload("Customer")

	// Apply filters
	if travelTimeID, ok := filters["travel_time_id"].(uint); ok && travelTimeID > 0 {
		db = db.Where("travel_time_id = ?", travelTimeID)
	}
	if customerID, ok := filters["customer_id"].(uint); ok && customerID > 0 {
		db = db.Where("customer_id = ?", customerID)
	}
	if departureDate, ok := filters["departure_date"].(string); ok && departureDate != "" {
		db = db.Joins("JOIN mst_travel_times ON mst_travel_times.id = trx_registration_travels.travel_time_id").
			Where("DATE(mst_travel_times.departure_time) = ?", departureDate)
	}
	if year, ok := filters["year"].(int); ok && year > 0 {
		db = db.Joins("JOIN mst_travel_times tt_year ON tt_year.id = trx_registration_travels.travel_time_id").
			Where("EXTRACT(YEAR FROM tt_year.departure_time) = ?", year)
	}
	if month, ok := filters["month"].(int); ok && month > 0 {
		db = db.Joins("JOIN mst_travel_times tt_month ON tt_month.id = trx_registration_travels.travel_time_id").
			Where("EXTRACT(MONTH FROM tt_month.departure_time) = ?", month)
	}

	db = db.Order("id DESC")
	result := db.Scopes(utils.Paginate(&models.TrxRegistrationTravel{}, pagination, db)).Find(&registrations)
	return registrations, result.Error
}

func (s *RegistrationTravelService) CreateRegistration(reg *models.TrxRegistrationTravel, newCustomer *models.MstCustomer, promoCode string) error {
	return config.DB.Transaction(func(tx *gorm.DB) error {
		// 1. Handle Customer
		if reg.CustomerID == 0 && newCustomer != nil {
			// Check if customer already exists by email or identity number
			var existingCustomer models.MstCustomer
			if err := tx.Where("email = ? OR identity_number = ?", newCustomer.Email, newCustomer.IdentityNumber).First(&existingCustomer).Error; err == nil {
				reg.CustomerID = existingCustomer.ID
			} else {
				if err := tx.Create(newCustomer).Error; err != nil {
					return err
				}
				reg.CustomerID = newCustomer.ID
			}
		}

		// 2. Check Travel Time and Capacity
		var travelTime models.MstTravelTime
		if err := tx.Preload("Vehicle.VehicleType").First(&travelTime, reg.TravelTimeID).Error; err != nil {
			return errors.New("travel time not found")
		}

		var count int64
		tx.Model(&models.TrxRegistrationTravel{}).Where("travel_time_id = ? AND is_active = ?", reg.TravelTimeID, true).Count(&count)

		if int(count) >= travelTime.Vehicle.VehicleType.Capacity {
			return errors.New("this travel time is already full")
		}

		// 3. Check for Duplicate Customer
		var duplicateCustomer models.TrxRegistrationTravel
		if err := tx.Where("travel_time_id = ? AND customer_id = ? AND is_active = ?", reg.TravelTimeID, reg.CustomerID, true).First(&duplicateCustomer).Error; err == nil {
			return errors.New("customer is already registered for this travel time")
		}

		// 4. Check Seat Availability
		var existingReg models.TrxRegistrationTravel
		if err := tx.Where("travel_time_id = ? AND seat_number = ? AND is_active = ?", reg.TravelTimeID, reg.SeatNumber, true).First(&existingReg).Error; err == nil {
			return errors.New("selected seat is already occupied")
		}

		// 5. Handle Promo Code
		if promoCode != "" {
			var promo models.MstPromo
			now := time.Now()
			if err := tx.Where("code = ? AND is_active = ? AND start_date <= ? AND end_date >= ?", promoCode, true, now, now).First(&promo).Error; err != nil {
				return errors.New("invalid or expired promo code")
			}
			reg.PromoID = &promo.ID
			reg.DiscountAmount = promo.DiscountAmount
		}

		// 6. Save Registration
		return tx.Create(reg).Error
	})
}

func (s *RegistrationTravelService) GetOccupiedSeats(travelTimeID uint) ([]int, error) {
	var seats []int
	err := config.DB.Model(&models.TrxRegistrationTravel{}).
		Where("travel_time_id = ? AND is_active = ?", travelTimeID, true).
		Pluck("seat_number", &seats).Error
	return seats, err
}

func (s *RegistrationTravelService) Delete(id uint) error {
	return config.DB.Model(&models.TrxRegistrationTravel{}).Where("id = ?", id).Updates(map[string]interface{}{
		"is_active":      false,
		"payment_status": "Cancelled",
	}).Error
}

func (s *RegistrationTravelService) VerifyPayment(id uint) error {
	now := time.Now()
	return config.DB.Model(&models.TrxRegistrationTravel{}).
		Where("id = ?", id).
		Updates(map[string]interface{}{
			"payment_status":      "Paid",
			"payment_verified_at": &now,
		}).Error
}

func (s *RegistrationTravelService) SendInvoice(id uint) error {
	// Mock implementation for sending invoice to email
	// In a real application, you would integrate with an email service like SendGrid or SMTP
	var reg models.TrxRegistrationTravel
	if err := config.DB.Preload("Customer").First(&reg, id).Error; err != nil {
		return err
	}

	// Logic to send email to reg.Customer.Email
	return nil
}

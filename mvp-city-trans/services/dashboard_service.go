package services

import (
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"time"
)

type DashboardService struct{}

type DashboardStats struct {
	TotalVehicles       int64                          `json:"total_vehicles"`
	TotalDrivers        int64                          `json:"total_drivers"`
	TotalRoutes         int64                          `json:"total_routes"`
	TotalCustomers      int64                          `json:"total_customers"`
	TotalRevenue        float64                        `json:"total_revenue"`
	TotalRegistrations  int64                          `json:"total_registrations"`
	RecentRegistrations []models.TrxRegistrationTravel `json:"recent_registrations"`
	UpcomingTravels     []models.MstTravelTime         `json:"upcoming_travels"`
}

func NewDashboardService() *DashboardService {
	return &DashboardService{}
}

func (s *DashboardService) GetDashboardStats() (DashboardStats, error) {
	var stats DashboardStats

	// Count master data
	config.DB.Model(&models.MstVehicle{}).Where("is_active = ?", true).Count(&stats.TotalVehicles)
	config.DB.Model(&models.MstDriver{}).Where("is_active = ?", true).Count(&stats.TotalDrivers)
	config.DB.Model(&models.MstRoute{}).Where("is_active = ?", true).Count(&stats.TotalRoutes)
	config.DB.Model(&models.MstCustomer{}).Where("is_active = ?", true).Count(&stats.TotalCustomers)

	// Count transactions
	config.DB.Model(&models.TrxRegistrationTravel{}).Where("is_active = ?", true).Count(&stats.TotalRegistrations)

	// Calculate revenue (Sum of basic + additional price - discount_amount for each registration)
	var revenue float64
	queryRevenue := `
		SELECT COALESCE(SUM(tt.basic_price + tt.additional_price - reg.discount_amount), 0)
		FROM trx_registration_travels reg
		JOIN mst_travel_times tt ON tt.id = reg.travel_time_id
		WHERE reg.is_active = true AND reg.payment_status = 'Paid'
	`
	config.DB.Raw(queryRevenue).Scan(&revenue)
	stats.TotalRevenue = revenue

	// Fetch recent registrations
	config.DB.
		Preload("Customer").
		Preload("TravelTime.Route.FromPool").
		Preload("TravelTime.Route.ToPool").
		Where("is_active = ?", true).
		Order("id DESC").
		Limit(5).
		Find(&stats.RecentRegistrations)

	// Fetch upcoming travel times
	now := time.Now()
	config.DB.
		Preload("Driver").
		Preload("Vehicle").
		Preload("Route.FromPool").
		Preload("Route.ToPool").
		Where("departure_time > ? AND is_active = ?", now, true).
		Order("departure_time ASC").
		Limit(5).
		Find(&stats.UpcomingTravels)

	return stats, nil
}

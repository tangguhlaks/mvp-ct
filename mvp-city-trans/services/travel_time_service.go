package services

import (
	"math"
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"
	"time"

	"gorm.io/gorm"
)

type TravelTimeService struct{}

func NewTravelTimeService() *TravelTimeService {
	return &TravelTimeService{}
}

type TravelTimeReportItem struct {
	models.MstTravelTime
	CustomerCount int     `json:"customer_count"`
	TotalRevenue  float64 `json:"total_revenue"`
}

// GetAll retrieves filtered and paginated travel times with relationships
func (s *TravelTimeService) GetAll(filters map[string]interface{}, pagination *utils.Pagination) ([]models.MstTravelTime, error) {
	var travelTimes []models.MstTravelTime
	db := config.DB.
		Preload("Driver").
		Preload("Vehicle").
		Preload("Vehicle.VehicleType").
		Preload("Route").
		Preload("Route.FromPool").
		Preload("Route.ToPool").
		Preload("Route.Transits").
		Preload("Route.Transits.Pool")

	if year, ok := filters["year"].(int); ok && year > 0 {
		db = db.Where("EXTRACT(YEAR FROM departure_time) = ?", year)
	}
	if month, ok := filters["month"].(int); ok && month > 0 {
		db = db.Where("EXTRACT(MONTH FROM departure_time) = ?", month)
	}
	if driverID, ok := filters["driver_id"].(uint); ok && driverID > 0 {
		db = db.Where("driver_id = ?", driverID)
	}
	if vehicleID, ok := filters["vehicle_id"].(uint); ok && vehicleID > 0 {
		db = db.Where("vehicle_id = ?", vehicleID)
	}
	if routeID, ok := filters["route_id"].(uint); ok && routeID > 0 {
		db = db.Where("route_id = ?", routeID)
	}

	result := db.Scopes(utils.Paginate(&models.MstTravelTime{}, pagination, db)).Find(&travelTimes)
	return travelTimes, result.Error
}

// GetByID retrieves a travel time by ID with relationships
func (s *TravelTimeService) GetByID(id uint) (*models.MstTravelTime, error) {
	var travelTime models.MstTravelTime
	result := config.DB.
		Preload("Driver").
		Preload("Vehicle").
		Preload("Vehicle.VehicleType").
		Preload("Route").
		Preload("Route.FromPool").
		Preload("Route.ToPool").
		Preload("Route.Transits").
		Preload("Route.Transits.Pool").
		First(&travelTime, id)
	if result.Error != nil {
		return nil, result.Error
	}
	return &travelTime, nil
}

// GetByDriver retrieves all travel times for a specific driver
func (s *TravelTimeService) GetByDriver(driverID uint) ([]models.MstTravelTime, error) {
	var travelTimes []models.MstTravelTime
	result := config.DB.
		Preload("Driver").
		Preload("Vehicle").
		Preload("Vehicle.VehicleType").
		Preload("Route").
		Preload("Route.FromPool").
		Preload("Route.ToPool").
		Where("driver_id = ?", driverID).
		Find(&travelTimes)
	return travelTimes, result.Error
}

// GetByVehicle retrieves all travel times for a specific vehicle
func (s *TravelTimeService) GetByVehicle(vehicleID uint) ([]models.MstTravelTime, error) {
	var travelTimes []models.MstTravelTime
	result := config.DB.
		Preload("Driver").
		Preload("Vehicle").
		Preload("Vehicle.VehicleType").
		Preload("Route").
		Preload("Route.FromPool").
		Preload("Route.ToPool").
		Where("vehicle_id = ?", vehicleID).
		Find(&travelTimes)
	return travelTimes, result.Error
}

// GetByRoute retrieves all travel times for a specific route
func (s *TravelTimeService) GetByRoute(routeID uint) ([]models.MstTravelTime, error) {
	var travelTimes []models.MstTravelTime
	result := config.DB.
		Preload("Driver").
		Preload("Vehicle").
		Preload("Vehicle.VehicleType").
		Preload("Route").
		Preload("Route.FromPool").
		Preload("Route.ToPool").
		Where("route_id = ?", routeID).
		Find(&travelTimes)
	return travelTimes, result.Error
}

// GetByCombination retrieves travel times by driver, vehicle, and route combination
func (s *TravelTimeService) GetByCombination(driverID, vehicleID, routeID uint) ([]models.MstTravelTime, error) {
	var travelTimes []models.MstTravelTime
	result := config.DB.
		Preload("Driver").
		Preload("Vehicle").
		Preload("Vehicle.VehicleType").
		Preload("Route").
		Preload("Route.FromPool").
		Preload("Route.ToPool").
		Where("driver_id = ? AND vehicle_id = ? AND route_id = ?", driverID, vehicleID, routeID).
		Find(&travelTimes)
	return travelTimes, result.Error
}

// Create creates a new travel time
func (s *TravelTimeService) Create(travelTime *models.MstTravelTime) error {
	result := config.DB.Create(travelTime)
	return result.Error
}

// Update updates an existing travel time
func (s *TravelTimeService) Update(id uint, travelTime *models.MstTravelTime) error {
	result := config.DB.Model(&models.MstTravelTime{}).Where("id = ?", id).Updates(travelTime)
	return result.Error
}

// Delete soft deletes a travel time by setting IsActive to false
func (s *TravelTimeService) Delete(id uint) error {
	result := config.DB.Model(&models.MstTravelTime{}).Where("id = ?", id).Update("is_active", false)
	return result.Error
}

// HardDelete permanently deletes a travel time
func (s *TravelTimeService) HardDelete(id uint) error {
	result := config.DB.Delete(&models.MstTravelTime{}, id)
	return result.Error
}

// GetActiveTravelTimes retrieves all active travel times
func (s *TravelTimeService) GetActiveTravelTimes() ([]models.MstTravelTime, error) {
	var travelTimes []models.MstTravelTime
	result := config.DB.
		Preload("Driver").
		Preload("Vehicle").
		Preload("Vehicle.VehicleType").
		Preload("Route").
		Preload("Route.FromPool").
		Preload("Route.ToPool").
		Preload("Route.Transits").
		Preload("Route.Transits.Pool").
		Where("is_active = ?", true).
		Find(&travelTimes)
	return travelTimes, result.Error
}

// CopyPlanning duplicates all active assignments from a source period to a target period
func (s *TravelTimeService) CopyPlanning(sourceYear, sourceMonth, targetYear, targetMonth int) error {
	var sourceAssignments []models.MstTravelTime
	db := config.DB

	// Fetch all active assignments from the source period
	err := db.Where("EXTRACT(YEAR FROM departure_time) = ? AND EXTRACT(MONTH FROM departure_time) = ? AND is_active = ?",
		sourceYear, sourceMonth, true).Find(&sourceAssignments).Error
	if err != nil {
		return err
	}

	for _, sa := range sourceAssignments {
		newAssignment := sa
		newAssignment.ID = 0
		newAssignment.CreatedAt = time.Time{}
		newAssignment.UpdatedAt = time.Time{}

		// Base departure date in target period
		dep := sa.DepartureTime
		targetDep := time.Date(targetYear, time.Month(targetMonth), dep.Day(), dep.Hour(), dep.Minute(), dep.Second(), 0, dep.Location())

		// Calculate duration from original record to maintain it in target
		duration := sa.ArrivalTime.Sub(dep)

		newAssignment.DepartureTime = targetDep
		newAssignment.ArrivalTime = targetDep.Add(duration)

		if err := db.Create(&newAssignment).Error; err != nil {
			return err
		}
	}

	return nil
}

// GetTravelTimeReport retrieves aggregated travel time data for reporting
func (s *TravelTimeService) GetTravelTimeReport(filters map[string]interface{}, pagination *utils.Pagination) ([]TravelTimeReportItem, float64, int64, error) {
	reportItems := []TravelTimeReportItem{}
	var totalRevenue float64
	var totalCustomers int64

	// 1. Build base query with filters
	baseDB := config.DB.Table("mst_travel_times").
		Joins("LEFT JOIN trx_registration_travels ON trx_registration_travels.travel_time_id = mst_travel_times.id AND trx_registration_travels.is_active = true")

	if year, ok := filters["year"].(int); ok && year > 0 {
		baseDB = baseDB.Where("EXTRACT(YEAR FROM mst_travel_times.departure_time) = ?", year)
	}
	if month, ok := filters["month"].(int); ok && month > 0 {
		baseDB = baseDB.Where("EXTRACT(MONTH FROM mst_travel_times.departure_time) = ?", month)
	}
	if driverID, ok := filters["driver_id"].(uint); ok && driverID > 0 {
		baseDB = baseDB.Where("mst_travel_times.driver_id = ?", driverID)
	}
	if vehicleID, ok := filters["vehicle_id"].(uint); ok && vehicleID > 0 {
		baseDB = baseDB.Where("mst_travel_times.vehicle_id = ?", vehicleID)
	}
	if routeID, ok := filters["route_id"].(uint); ok && routeID > 0 {
		baseDB = baseDB.Where("mst_travel_times.route_id = ?", routeID)
	}

	// 2. Calculate overall totals using baseDB
	var summary struct {
		SumRevenue   float64
		SumCustomers int64
	}
	baseDB.Session(&gorm.Session{}).
		Select("COALESCE(SUM(CASE WHEN trx_registration_travels.is_active = true AND trx_registration_travels.payment_status = 'Paid' THEN (mst_travel_times.basic_price + mst_travel_times.additional_price - trx_registration_travels.discount_amount) ELSE 0 END), 0) as sum_revenue, COUNT(trx_registration_travels.id) as sum_customers").
		Scan(&summary)

	totalRevenue = summary.SumRevenue
	totalCustomers = summary.SumCustomers

	// 3. Build group query for the list
	listDB := baseDB.Session(&gorm.Session{}).
		Select("mst_travel_times.*, COUNT(trx_registration_travels.id) as customer_count, COALESCE(SUM(CASE WHEN trx_registration_travels.is_active = true AND trx_registration_travels.payment_status = 'Paid' THEN (mst_travel_times.basic_price + mst_travel_times.additional_price - trx_registration_travels.discount_amount) ELSE 0 END), 0) as total_revenue").
		Group("mst_travel_times.id")

	// Calculate total rows for pagination
	var totalRows int64
	config.DB.Table("(?) as grouped", listDB).Count(&totalRows)
	pagination.TotalRows = totalRows
	pagination.TotalPages = int(math.Ceil(float64(totalRows) / float64(pagination.GetLimit())))

	err := listDB.Scopes(func(db *gorm.DB) *gorm.DB {
		return db.Offset(pagination.GetOffset()).Limit(pagination.GetLimit()).Order("departure_time ASC")
	}).Scan(&reportItems).Error

	// Preload relationships for each report item
	for i := range reportItems {
		config.DB.Preload("Driver").
			Preload("Vehicle").
			Preload("Vehicle.VehicleType").
			Preload("Route").
			Preload("Route.FromPool").
			Preload("Route.ToPool").
			Preload("Registrations", "is_active = ?", true).
			Preload("Registrations.Customer").
			First(&reportItems[i].MstTravelTime, reportItems[i].ID)
	}

	return reportItems, totalRevenue, totalCustomers, err
}

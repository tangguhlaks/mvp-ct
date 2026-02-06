package services

import (
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"
)

type VehicleService struct{}

func NewVehicleService() *VehicleService {
	return &VehicleService{}
}

// GetAll retrieves all vehicles with pagination
func (s *VehicleService) GetAll(pagination *utils.Pagination) ([]models.MstVehicle, error) {
	var vehicles []models.MstVehicle
	db := config.DB.Preload("VehicleType")
	result := db.Scopes(utils.Paginate(&models.MstVehicle{}, pagination, db)).Find(&vehicles)
	return vehicles, result.Error
}

// GetByID retrieves a vehicle by ID
func (s *VehicleService) GetByID(id uint) (*models.MstVehicle, error) {
	var vehicle models.MstVehicle
	result := config.DB.Preload("VehicleType").First(&vehicle, id)
	if result.Error != nil {
		return nil, result.Error
	}
	return &vehicle, nil
}

// GetByFleetNumber retrieves a vehicle by fleet number
func (s *VehicleService) GetByFleetNumber(fleetNumber string) (*models.MstVehicle, error) {
	var vehicle models.MstVehicle
	result := config.DB.Where("fleet_number = ?", fleetNumber).Preload("VehicleType").First(&vehicle)
	if result.Error != nil {
		return nil, result.Error
	}
	return &vehicle, nil
}

// GetByType retrieves vehicles by type
func (s *VehicleService) GetByType(vehicleType string) ([]models.MstVehicle, error) {
	var vehicles []models.MstVehicle
	// Join with MstVehicleType to filter by name
	result := config.DB.Joins("VehicleType").Where("mst_vehicle_types.name = ?", vehicleType).Preload("VehicleType").Find(&vehicles)
	return vehicles, result.Error
}

// Create creates a new vehicle
func (s *VehicleService) Create(vehicle *models.MstVehicle) error {
	result := config.DB.Create(vehicle)
	return result.Error
}

// Update updates an existing vehicle
func (s *VehicleService) Update(id uint, vehicle *models.MstVehicle) error {
	result := config.DB.Model(&models.MstVehicle{}).Where("id = ?", id).Updates(vehicle)
	return result.Error
}

// Delete soft deletes a vehicle by setting IsActive to false
func (s *VehicleService) Delete(id uint) error {
	result := config.DB.Model(&models.MstVehicle{}).Where("id = ?", id).Update("is_active", false)
	return result.Error
}

// HardDelete permanently deletes a vehicle
func (s *VehicleService) HardDelete(id uint) error {
	result := config.DB.Delete(&models.MstVehicle{}, id)
	return result.Error
}

// GetActiveVehicles retrieves all active vehicles
func (s *VehicleService) GetActiveVehicles() ([]models.MstVehicle, error) {
	var vehicles []models.MstVehicle
	result := config.DB.Where("is_active = ?", true).Preload("VehicleType").Find(&vehicles)
	return vehicles, result.Error
}

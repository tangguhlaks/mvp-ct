package services

import (
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"
)

type DriverService struct{}

func NewDriverService() *DriverService {
	return &DriverService{}
}

// GetAll retrieves all drivers with pagination
func (s *DriverService) GetAll(pagination *utils.Pagination) ([]models.MstDriver, error) {
	var drivers []models.MstDriver
	db := config.DB
	result := db.Scopes(utils.Paginate(&models.MstDriver{}, pagination, db)).Find(&drivers)
	return drivers, result.Error
}

// GetByID retrieves a driver by ID
func (s *DriverService) GetByID(id uint) (*models.MstDriver, error) {
	var driver models.MstDriver
	result := config.DB.First(&driver, id)
	if result.Error != nil {
		return nil, result.Error
	}
	return &driver, nil
}

// GetByCode retrieves a driver by code
func (s *DriverService) GetByCode(code string) (*models.MstDriver, error) {
	var driver models.MstDriver
	result := config.DB.Where("code = ?", code).First(&driver)
	if result.Error != nil {
		return nil, result.Error
	}
	return &driver, nil
}

// Create creates a new driver
func (s *DriverService) Create(driver *models.MstDriver) error {
	result := config.DB.Create(driver)
	return result.Error
}

// Update updates an existing driver
func (s *DriverService) Update(id uint, driver *models.MstDriver) error {
	result := config.DB.Model(&models.MstDriver{}).Where("id = ?", id).Updates(driver)
	return result.Error
}

// Delete soft deletes a driver by setting IsActive to false
func (s *DriverService) Delete(id uint) error {
	result := config.DB.Model(&models.MstDriver{}).Where("id = ?", id).Update("is_active", false)
	return result.Error
}

// HardDelete permanently deletes a driver
func (s *DriverService) HardDelete(id uint) error {
	result := config.DB.Delete(&models.MstDriver{}, id)
	return result.Error
}

// GetActiveDrivers retrieves all active drivers
func (s *DriverService) GetActiveDrivers() ([]models.MstDriver, error) {
	var drivers []models.MstDriver
	result := config.DB.Where("is_active = ?", true).Find(&drivers)
	return drivers, result.Error
}

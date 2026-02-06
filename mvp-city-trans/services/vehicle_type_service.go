package services

import (
	"errors"

	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"
)

type VehicleTypeService struct{}

func NewVehicleTypeService() *VehicleTypeService {
	return &VehicleTypeService{}
}

func (s *VehicleTypeService) GetAll(pagination *utils.Pagination) ([]models.MstVehicleType, error) {
	var vehicleTypes []models.MstVehicleType
	db := config.DB
	result := db.Scopes(utils.Paginate(&models.MstVehicleType{}, pagination, db)).Find(&vehicleTypes)
	return vehicleTypes, result.Error
}

func (s *VehicleTypeService) GetByID(id uint) (*models.MstVehicleType, error) {
	var vehicleType models.MstVehicleType
	result := config.DB.First(&vehicleType, id)
	if result.Error != nil {
		return nil, errors.New("vehicle type not found")
	}
	return &vehicleType, nil
}

func (s *VehicleTypeService) Create(input *models.MstVehicleType) error {
	return config.DB.Create(input).Error
}

func (s *VehicleTypeService) Update(id uint, input *models.MstVehicleType) error {
	var vehicleType models.MstVehicleType
	if err := config.DB.First(&vehicleType, id).Error; err != nil {
		return errors.New("vehicle type not found")
	}

	vehicleType.Name = input.Name
	vehicleType.Capacity = input.Capacity
	vehicleType.IsActive = input.IsActive

	return config.DB.Save(&vehicleType).Error
}

func (s *VehicleTypeService) Delete(id uint) error {
	result := config.DB.Model(&models.MstVehicleType{}).Where("id = ?", id).Update("is_active", false)
	return result.Error
}

func (s *VehicleTypeService) GetActiveTypes() ([]models.MstVehicleType, error) {
	var types []models.MstVehicleType
	result := config.DB.Where("is_active = ?", true).Find(&types)
	return types, result.Error
}

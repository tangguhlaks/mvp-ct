package services

import (
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"
)

type PoolService struct{}

func NewPoolService() *PoolService {
	return &PoolService{}
}

// GetAll retrieves all pools with pagination
func (s *PoolService) GetAll(pagination *utils.Pagination) ([]models.MstPool, error) {
	var pools []models.MstPool
	db := config.DB
	result := db.Scopes(utils.Paginate(&models.MstPool{}, pagination, db)).Find(&pools)
	return pools, result.Error
}

// GetByID retrieves a pool by ID
func (s *PoolService) GetByID(id uint) (*models.MstPool, error) {
	var pool models.MstPool
	result := config.DB.First(&pool, id)
	if result.Error != nil {
		return nil, result.Error
	}
	return &pool, nil
}

// GetByCode retrieves a pool by code
func (s *PoolService) GetByCode(code string) (*models.MstPool, error) {
	var pool models.MstPool
	result := config.DB.Where("code = ?", code).First(&pool)
	if result.Error != nil {
		return nil, result.Error
	}
	return &pool, nil
}

// GetByCity retrieves pools by city
func (s *PoolService) GetByCity(city string) ([]models.MstPool, error) {
	var pools []models.MstPool
	result := config.DB.Where("city = ?", city).Find(&pools)
	return pools, result.Error
}

// Create creates a new pool
func (s *PoolService) Create(pool *models.MstPool) error {
	result := config.DB.Create(pool)
	return result.Error
}

// Update updates an existing pool
func (s *PoolService) Update(id uint, pool *models.MstPool) error {
	result := config.DB.Model(&models.MstPool{}).Where("id = ?", id).Updates(pool)
	return result.Error
}

// Delete soft deletes a pool by setting IsActive to false
func (s *PoolService) Delete(id uint) error {
	result := config.DB.Model(&models.MstPool{}).Where("id = ?", id).Update("is_active", false)
	return result.Error
}

// HardDelete permanently deletes a pool
func (s *PoolService) HardDelete(id uint) error {
	result := config.DB.Delete(&models.MstPool{}, id)
	return result.Error
}

// GetActivePools retrieves all active pools
func (s *PoolService) GetActivePools() ([]models.MstPool, error) {
	var pools []models.MstPool
	result := config.DB.Where("is_active = ?", true).Find(&pools)
	return pools, result.Error
}

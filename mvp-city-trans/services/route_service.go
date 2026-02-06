package services

import (
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"

	"gorm.io/gorm"
)

type RouteService struct{}

func NewRouteService() *RouteService {
	return &RouteService{}
}

// GetAll retrieves all routes with pagination
func (s *RouteService) GetAll(pagination *utils.Pagination) ([]models.MstRoute, error) {
	var routes []models.MstRoute
	db := config.DB.Preload("FromPool").Preload("ToPool").
		Preload("Transits").Preload("Transits.Pool")
	result := db.Scopes(utils.Paginate(&models.MstRoute{}, pagination, db)).Find(&routes)
	return routes, result.Error
}

// GetByID retrieves a route by ID with pool relationships
func (s *RouteService) GetByID(id uint) (*models.MstRoute, error) {
	var route models.MstRoute
	result := config.DB.Preload("FromPool").Preload("ToPool").
		Preload("Transits").Preload("Transits.Pool").
		First(&route, id)
	if result.Error != nil {
		return nil, result.Error
	}
	return &route, nil
}

// GetByPools retrieves routes between two pools
func (s *RouteService) GetByPools(fromPoolID, toPoolID uint) ([]models.MstRoute, error) {
	var routes []models.MstRoute
	result := config.DB.Preload("FromPool").Preload("ToPool").
		Preload("Transits").Preload("Transits.Pool").
		Where("from_pool_id = ? AND to_pool_id = ?", fromPoolID, toPoolID).
		Find(&routes)
	return routes, result.Error
}

// GetByFromPool retrieves all routes from a specific pool
func (s *RouteService) GetByFromPool(fromPoolID uint) ([]models.MstRoute, error) {
	var routes []models.MstRoute
	result := config.DB.Preload("FromPool").Preload("ToPool").
		Preload("Transits").Preload("Transits.Pool").
		Where("from_pool_id = ?", fromPoolID).
		Find(&routes)
	return routes, result.Error
}

// GetByToPool retrieves all routes to a specific pool
func (s *RouteService) GetByToPool(toPoolID uint) ([]models.MstRoute, error) {
	var routes []models.MstRoute
	result := config.DB.Preload("FromPool").Preload("ToPool").
		Preload("Transits").Preload("Transits.Pool").
		Where("to_pool_id = ?", toPoolID).
		Find(&routes)
	return routes, result.Error
}

// Create creates a new route
func (s *RouteService) Create(route *models.MstRoute) error {
	result := config.DB.Create(route)
	return result.Error
}

// Update updates an existing route
func (s *RouteService) Update(id uint, route *models.MstRoute) error {
	return config.DB.Transaction(func(tx *gorm.DB) error {
		// Update main route fields
		if err := tx.Model(&models.MstRoute{}).Where("id = ?", id).Updates(route).Error; err != nil {
			return err
		}

		// Always replace transits if they are provided in the payload
		// Even if empty, it means user removed all transits
		if err := tx.Where("route_id = ?", id).Delete(&models.MstRouteTransit{}).Error; err != nil {
			return err
		}

		for i := range route.Transits {
			route.Transits[i].RouteID = id
			if err := tx.Create(&route.Transits[i]).Error; err != nil {
				return err
			}
		}

		return nil
	})
}

// Delete soft deletes a route by setting IsActive to false
func (s *RouteService) Delete(id uint) error {
	result := config.DB.Model(&models.MstRoute{}).Where("id = ?", id).Update("is_active", false)
	return result.Error
}

// HardDelete permanently deletes a route
func (s *RouteService) HardDelete(id uint) error {
	result := config.DB.Delete(&models.MstRoute{}, id)
	return result.Error
}

// GetActiveRoutes retrieves all active routes
func (s *RouteService) GetActiveRoutes() ([]models.MstRoute, error) {
	var routes []models.MstRoute
	result := config.DB.Preload("FromPool").Preload("ToPool").
		Preload("Transits").Preload("Transits.Pool").
		Where("is_active = ?", true).
		Find(&routes)
	return routes, result.Error
}

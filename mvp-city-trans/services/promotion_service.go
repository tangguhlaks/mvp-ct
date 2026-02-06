package services

import (
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"
	"time"
)

type PromotionService struct{}

func NewPromotionService() *PromotionService {
	return &PromotionService{}
}

// GetAll retrieves all promotions with pagination
func (s *PromotionService) GetAll(pagination *utils.Pagination) ([]models.MstPromo, error) {
	var promos []models.MstPromo
	db := config.DB
	result := db.Scopes(utils.Paginate(&models.MstPromo{}, pagination, db)).Find(&promos)
	return promos, result.Error
}

func (s *PromotionService) GetByID(id uint) (*models.MstPromo, error) {
	var promo models.MstPromo
	result := config.DB.First(&promo, id)
	if result.Error != nil {
		return nil, result.Error
	}
	return &promo, nil
}

func (s *PromotionService) Create(promo *models.MstPromo) error {
	return config.DB.Create(promo).Error
}

func (s *PromotionService) Update(id uint, promo *models.MstPromo) error {
	return config.DB.Model(&models.MstPromo{}).Where("id = ?", id).Updates(promo).Error
}

func (s *PromotionService) Delete(id uint) error {
	// Soft delete by setting IsActive to false
	return config.DB.Model(&models.MstPromo{}).Where("id = ?", id).Update("is_active", false).Error
}
func (s *PromotionService) GetByCode(code string) (*models.MstPromo, error) {
	var promo models.MstPromo
	now := time.Now()
	result := config.DB.Where("code = ? AND is_active = ? AND start_date <= ? AND end_date >= ?", code, true, now, now).First(&promo)
	if result.Error != nil {
		return nil, result.Error
	}
	return &promo, nil
}

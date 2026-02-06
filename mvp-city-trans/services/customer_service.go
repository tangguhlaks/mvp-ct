package services

import (
	"mvp-city-trans/config"
	"mvp-city-trans/models"
	"mvp-city-trans/utils"
)

type CustomerService struct{}

func NewCustomerService() *CustomerService {
	return &CustomerService{}
}

func (s *CustomerService) GetAll(pagination *utils.Pagination) ([]models.MstCustomer, error) {
	var customers []models.MstCustomer
	db := config.DB
	result := db.Scopes(utils.Paginate(&models.MstCustomer{}, pagination, db)).Find(&customers)
	return customers, result.Error
}

func (s *CustomerService) GetByID(id uint) (*models.MstCustomer, error) {
	var customer models.MstCustomer
	result := config.DB.First(&customer, id)
	return &customer, result.Error
}

func (s *CustomerService) Create(customer *models.MstCustomer) error {
	return config.DB.Create(customer).Error
}

func (s *CustomerService) Update(id uint, customer *models.MstCustomer) error {
	return config.DB.Model(&models.MstCustomer{}).Where("id = ?", id).Updates(customer).Error
}

func (s *CustomerService) Delete(id uint) error {
	return config.DB.Model(&models.MstCustomer{}).Where("id = ?", id).Update("is_active", false).Error
}

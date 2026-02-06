package services

import (
	"mvp-city-trans/config"
	"mvp-city-trans/models"
)

type UserService struct{}

func NewUserService() *UserService {
	return &UserService{}
}

// GetAll retrieves all users
func (s *UserService) GetAll() ([]models.MstUser, error) {
	var users []models.MstUser
	result := config.DB.Find(&users)
	return users, result.Error
}

// GetByID retrieves a user by ID
func (s *UserService) GetByID(id uint) (*models.MstUser, error) {
	var user models.MstUser
	result := config.DB.First(&user, id)
	if result.Error != nil {
		return nil, result.Error
	}
	return &user, nil
}

// GetByUsername retrieves a user by username
func (s *UserService) GetByUsername(username string) (*models.MstUser, error) {
	var user models.MstUser
	result := config.DB.Where("username = ?", username).First(&user)
	if result.Error != nil {
		return nil, result.Error
	}
	return &user, nil
}

// Create creates a new user
func (s *UserService) Create(user *models.MstUser) error {
	result := config.DB.Create(user)
	return result.Error
}

// Update updates an existing user
func (s *UserService) Update(id uint, user *models.MstUser) error {
	result := config.DB.Model(&models.MstUser{}).Where("id = ?", id).Updates(user)
	return result.Error
}

// Delete soft deletes a user by setting IsActive to false
func (s *UserService) Delete(id uint) error {
	result := config.DB.Model(&models.MstUser{}).Where("id = ?", id).Update("is_active", false)
	return result.Error
}

// HardDelete permanently deletes a user
func (s *UserService) HardDelete(id uint) error {
	result := config.DB.Delete(&models.MstUser{}, id)
	return result.Error
}

// GetActiveUsers retrieves all active users
func (s *UserService) GetActiveUsers() ([]models.MstUser, error) {
	var users []models.MstUser
	result := config.DB.Where("is_active = ?", true).Find(&users)
	return users, result.Error
}

// UpdatePassword updates user password
func (s *UserService) UpdatePassword(id uint, newPassword string) error {
	var user models.MstUser
	if err := config.DB.First(&user, id).Error; err != nil {
		return err
	}

	if err := user.SetPassword(newPassword); err != nil {
		return err
	}

	result := config.DB.Model(&models.MstUser{}).Where("id = ?", id).Update("password", user.Password)
	return result.Error
}

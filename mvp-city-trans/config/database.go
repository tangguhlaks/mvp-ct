package config

import (
	"fmt"
	"log"
	"os"

	"mvp-city-trans/models"

	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

func InitDB() {
	dsn := fmt.Sprintf(
		"host=%s user=%s password=%s dbname=%s port=%s sslmode=%s TimeZone=%s",
		os.Getenv("DB_HOST"),
		os.Getenv("DB_USER"),
		os.Getenv("DB_PASSWORD"),
		os.Getenv("DB_NAME"),
		os.Getenv("DB_PORT"),
		os.Getenv("DB_SSLMODE"),
		os.Getenv("DB_TIMEZONE"),
	)

	db, err := gorm.Open(postgres.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatal("failed to connect database:", err)
	}

	DB = db

	db.AutoMigrate(
		&models.MstVehicleType{},
		&models.MstVehicle{},
		&models.MstDriver{},
		&models.MstPool{},
		&models.MstRoute{},
		&models.MstRouteTransit{},
		&models.MstTravelTime{},
		&models.MstUser{},
		&models.MstPromo{},
		&models.MstCustomer{},
		&models.TrxRegistrationTravel{},
	)

	log.Println("database connected & migrated")
}

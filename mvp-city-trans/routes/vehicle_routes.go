package routes

import (
	"net/http"
	"strconv"

	"mvp-city-trans/middleware"
	"mvp-city-trans/models"
	"mvp-city-trans/services"
	"mvp-city-trans/utils"

	"github.com/gin-gonic/gin"
)

type VehicleHandler struct {
	service *services.VehicleService
}

func NewVehicleHandler() *VehicleHandler {
	return &VehicleHandler{
		service: services.NewVehicleService(),
	}
}

// GetAllVehicles godoc
// @Summary Get all vehicles
// @Description Get all vehicles from database
// @Tags vehicles
// @Produce json
// @Success 200 {array} models.MstVehicle
// @Router /vehicles [get]
func (h *VehicleHandler) GetAllVehicle(c *gin.Context) {
	pagination := utils.GeneratePaginationFromRequest(c)
	vehicles, err := h.service.GetAll(&pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	pagination.Rows = vehicles
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

// GetActiveVehicles godoc
// @Summary Get active vehicles
// @Description Get all active vehicles from database
// @Tags vehicles
// @Produce json
// @Success 200 {array} models.MstVehicle
// @Router /vehicles/active [get]
func (h *VehicleHandler) GetActiveVehicles(c *gin.Context) {
	vehicles, err := h.service.GetActiveVehicles()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": vehicles})
}

// GetVehicleByID godoc
// @Summary Get vehicle by ID
// @Description Get a vehicle by ID
// @Tags vehicles
// @Produce json
// @Param id path int true "Vehicle ID"
// @Success 200 {object} models.MstVehicle
// @Router /vehicles/{id} [get]
func (h *VehicleHandler) GetVehicleByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	vehicle, err := h.service.GetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Vehicle not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": vehicle})
}

// GetVehicleByFleetNumber godoc
// @Summary Get vehicle by fleet number
// @Description Get a vehicle by fleet number
// @Tags vehicles
// @Produce json
// @Param fleet_number path string true "Fleet Number"
// @Success 200 {object} models.MstVehicle
// @Router /vehicles/fleet-number/{fleet_number} [get]
func (h *VehicleHandler) GetVehicleByFleetNumber(c *gin.Context) {
	fleetNumber := c.Param("fleet_number")

	vehicle, err := h.service.GetByFleetNumber(fleetNumber)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Vehicle not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": vehicle})
}

// GetVehiclesByType godoc
// @Summary Get vehicles by type
// @Description Get all vehicles of a specific type
// @Tags vehicles
// @Produce json
// @Param type path string true "Vehicle type"
// @Success 200 {array} models.MstVehicle
// @Router /vehicles/type/{type} [get]
func (h *VehicleHandler) GetVehiclesByType(c *gin.Context) {
	vehicleType := c.Param("type")

	vehicles, err := h.service.GetByType(vehicleType)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": vehicles})
}

// CreateVehicle godoc
// @Summary Create a new vehicle
// @Description Create a new vehicle
// @Tags vehicles
// @Accept json
// @Produce json
// @Param vehicle body models.MstVehicle true "Vehicle data"
// @Success 201 {object} models.MstVehicle
// @Router /vehicles [post]
func (h *VehicleHandler) CreateVehicle(c *gin.Context) {
	var vehicle models.MstVehicle
	if err := c.ShouldBindJSON(&vehicle); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Create(&vehicle); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": vehicle})
}

// UpdateVehicle godoc
// @Summary Update a vehicle
// @Description Update a vehicle by ID
// @Tags vehicles
// @Accept json
// @Produce json
// @Param id path int true "Vehicle ID"
// @Param vehicle body models.MstVehicle true "Vehicle data"
// @Success 200 {object} models.MstVehicle
// @Router /vehicles/{id} [put]
func (h *VehicleHandler) UpdateVehicle(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var vehicle models.MstVehicle
	if err := c.ShouldBindJSON(&vehicle); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Update(uint(id), &vehicle); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Vehicle updated successfully"})
}

// DeleteVehicle godoc
// @Summary Soft delete a vehicle
// @Description Soft delete a vehicle by setting IsActive to false
// @Tags vehicles
// @Produce json
// @Param id path int true "Vehicle ID"
// @Success 200 {object} map[string]string
// @Router /vehicles/{id} [delete]
func (h *VehicleHandler) DeleteVehicle(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	if err := h.service.Delete(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Vehicle deleted successfully"})
}

// RegisterVehicleRoutes registers all vehicle routes
func RegisterVehicleRoutes(r *gin.Engine) {
	handler := NewVehicleHandler()

	vehicles := r.Group("/api/v1/vehicles")
	vehicles.Use(middleware.AuthMiddleware()) // Require authentication for all vehicle routes
	{
		vehicles.GET("", handler.GetAllVehicle)
		vehicles.GET("/active", handler.GetActiveVehicles)
		vehicles.GET("/:id", handler.GetVehicleByID)
		vehicles.GET("/fleet-number/:fleet_number", handler.GetVehicleByFleetNumber)
		vehicles.GET("/type/:type", handler.GetVehiclesByType)
		vehicles.POST("", handler.CreateVehicle)
		vehicles.PUT("/:id", handler.UpdateVehicle)
		vehicles.DELETE("/:id", handler.DeleteVehicle)
	}
}

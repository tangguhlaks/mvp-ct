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

type VehicleTypeHandler struct {
	service *services.VehicleTypeService
}

func NewVehicleTypeHandler() *VehicleTypeHandler {
	return &VehicleTypeHandler{
		service: services.NewVehicleTypeService(),
	}
}

func (h *VehicleTypeHandler) GetAll(c *gin.Context) {
	pagination := utils.GeneratePaginationFromRequest(c)
	types, err := h.service.GetAll(&pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	pagination.Rows = types
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

func (h *VehicleTypeHandler) Create(c *gin.Context) {
	var vehicleType models.MstVehicleType
	if err := c.ShouldBindJSON(&vehicleType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Create(&vehicleType); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": vehicleType})
}

func (h *VehicleTypeHandler) Update(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var vehicleType models.MstVehicleType
	if err := c.ShouldBindJSON(&vehicleType); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Update(uint(id), &vehicleType); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Vehicle type updated successfully"})
}

func (h *VehicleTypeHandler) Delete(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	if err := h.service.Delete(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Vehicle type deleted successfully"})
}

func RegisterVehicleTypeRoutes(r *gin.Engine) {
	handler := NewVehicleTypeHandler()

	group := r.Group("/api/v1/vehicle-types")
	group.Use(middleware.AuthMiddleware())
	{
		group.GET("", handler.GetAll)
		group.POST("", handler.Create)
		group.PUT("/:id", handler.Update)
		group.DELETE("/:id", handler.Delete)
	}
}

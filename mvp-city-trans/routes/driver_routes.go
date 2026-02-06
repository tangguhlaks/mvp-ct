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

type DriverHandler struct {
	service *services.DriverService
}

func NewDriverHandler() *DriverHandler {
	return &DriverHandler{
		service: services.NewDriverService(),
	}
}

// GetAllDrivers godoc
// @Summary Get all drivers
// @Description Get all drivers from database
// @Tags drivers
// @Produce json
// @Success 200 {array} models.MstDriver
// @Router /drivers [get]
func (h *DriverHandler) GetAllDrivers(c *gin.Context) {
	pagination := utils.GeneratePaginationFromRequest(c)
	drivers, err := h.service.GetAll(&pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	pagination.Rows = drivers
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

// GetActiveDrivers godoc
// @Summary Get active drivers
// @Description Get all active drivers from database
// @Tags drivers
// @Produce json
// @Success 200 {array} models.MstDriver
// @Router /drivers/active [get]
func (h *DriverHandler) GetActiveDrivers(c *gin.Context) {
	drivers, err := h.service.GetActiveDrivers()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": drivers})
}

// GetDriverByID godoc
// @Summary Get driver by ID
// @Description Get a driver by ID
// @Tags drivers
// @Produce json
// @Param id path int true "Driver ID"
// @Success 200 {object} models.MstDriver
// @Router /drivers/{id} [get]
func (h *DriverHandler) GetDriverByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	driver, err := h.service.GetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Driver not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": driver})
}

// GetDriverByCode godoc
// @Summary Get driver by code
// @Description Get a driver by code
// @Tags drivers
// @Produce json
// @Param code path string true "Driver Code"
// @Success 200 {object} models.MstDriver
// @Router /drivers/code/{code} [get]
func (h *DriverHandler) GetDriverByCode(c *gin.Context) {
	code := c.Param("code")

	driver, err := h.service.GetByCode(code)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Driver not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": driver})
}

// CreateDriver godoc
// @Summary Create a new driver
// @Description Create a new driver
// @Tags drivers
// @Accept json
// @Produce json
// @Param driver body models.MstDriver true "Driver data"
// @Success 201 {object} models.MstDriver
// @Router /drivers [post]
func (h *DriverHandler) CreateDriver(c *gin.Context) {
	var driver models.MstDriver
	if err := c.ShouldBindJSON(&driver); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Create(&driver); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": driver})
}

// UpdateDriver godoc
// @Summary Update a driver
// @Description Update a driver by ID
// @Tags drivers
// @Accept json
// @Produce json
// @Param id path int true "Driver ID"
// @Param driver body models.MstDriver true "Driver data"
// @Success 200 {object} models.MstDriver
// @Router /drivers/{id} [put]
func (h *DriverHandler) UpdateDriver(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var driver models.MstDriver
	if err := c.ShouldBindJSON(&driver); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Update(uint(id), &driver); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Driver updated successfully"})
}

// DeleteDriver godoc
// @Summary Soft delete a driver
// @Description Soft delete a driver by setting IsActive to false
// @Tags drivers
// @Produce json
// @Param id path int true "Driver ID"
// @Success 200 {object} map[string]string
// @Router /drivers/{id} [delete]
func (h *DriverHandler) DeleteDriver(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	if err := h.service.Delete(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Driver deleted successfully"})
}

// RegisterDriverRoutes registers all driver routes
func RegisterDriverRoutes(r *gin.Engine) {
	handler := NewDriverHandler()

	drivers := r.Group("/api/v1/drivers")
	drivers.Use(middleware.AuthMiddleware()) // Require authentication for all driver routes
	{
		drivers.GET("", handler.GetAllDrivers)
		drivers.GET("/active", handler.GetActiveDrivers)
		drivers.GET("/:id", handler.GetDriverByID)
		drivers.GET("/code/:code", handler.GetDriverByCode)
		drivers.POST("", handler.CreateDriver)
		drivers.PUT("/:id", handler.UpdateDriver)
		drivers.DELETE("/:id", handler.DeleteDriver)
	}
}

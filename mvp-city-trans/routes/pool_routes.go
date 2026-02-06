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

type PoolHandler struct {
	service *services.PoolService
}

func NewPoolHandler() *PoolHandler {
	return &PoolHandler{
		service: services.NewPoolService(),
	}
}

// GetAllPools godoc
// GetAllPool godoc
// @Summary Get all pools
// @Description Get all pools from database
// @Tags pools
// @Produce json
// @Param page query int false "Page number" default(1)
// @Param limit query int false "Number of items per page" default(10)
// @Success 200 {object} utils.Pagination
// @Router /pools [get]
func (h *PoolHandler) GetAllPool(c *gin.Context) {
	pagination := utils.GeneratePaginationFromRequest(c)
	pools, err := h.service.GetAll(&pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	pagination.Rows = pools
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

// GetActivePools godoc
// @Summary Get active pools
// @Description Get all active pools from database
// @Tags pools
// @Produce json
// @Success 200 {array} models.MstPool
// @Router /pools/active [get]
func (h *PoolHandler) GetActivePools(c *gin.Context) {
	pools, err := h.service.GetActivePools()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": pools})
}

// GetPoolByID godoc
// @Summary Get pool by ID
// @Description Get a pool by ID
// @Tags pools
// @Produce json
// @Param id path int true "Pool ID"
// @Success 200 {object} models.MstPool
// @Router /pools/{id} [get]
func (h *PoolHandler) GetPoolByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	pool, err := h.service.GetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pool not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": pool})
}

// GetPoolByCode godoc
// @Summary Get pool by code
// @Description Get a pool by code
// @Tags pools
// @Produce json
// @Param code path string true "Pool Code"
// @Success 200 {object} models.MstPool
// @Router /pools/code/{code} [get]
func (h *PoolHandler) GetPoolByCode(c *gin.Context) {
	code := c.Param("code")

	pool, err := h.service.GetByCode(code)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Pool not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": pool})
}

// GetPoolsByCity godoc
// @Summary Get pools by city
// @Description Get all pools in a specific city
// @Tags pools
// @Produce json
// @Param city path string true "City name"
// @Success 200 {array} models.MstPool
// @Router /pools/city/{city} [get]
func (h *PoolHandler) GetPoolsByCity(c *gin.Context) {
	city := c.Param("city")

	pools, err := h.service.GetByCity(city)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": pools})
}

// CreatePool godoc
// @Summary Create a new pool
// @Description Create a new pool
// @Tags pools
// @Accept json
// @Produce json
// @Param pool body models.MstPool true "Pool data"
// @Success 201 {object} models.MstPool
// @Router /pools [post]
func (h *PoolHandler) CreatePool(c *gin.Context) {
	var pool models.MstPool
	if err := c.ShouldBindJSON(&pool); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Create(&pool); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": pool})
}

// UpdatePool godoc
// @Summary Update a pool
// @Description Update a pool by ID
// @Tags pools
// @Accept json
// @Produce json
// @Param id path int true "Pool ID"
// @Param pool body models.MstPool true "Pool data"
// @Success 200 {object} models.MstPool
// @Router /pools/{id} [put]
func (h *PoolHandler) UpdatePool(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var pool models.MstPool
	if err := c.ShouldBindJSON(&pool); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Update(uint(id), &pool); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Pool updated successfully"})
}

// DeletePool godoc
// @Summary Soft delete a pool
// @Description Soft delete a pool by setting IsActive to false
// @Tags pools
// @Produce json
// @Param id path int true "Pool ID"
// @Success 200 {object} map[string]string
// @Router /pools/{id} [delete]
func (h *PoolHandler) DeletePool(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	if err := h.service.Delete(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Pool deleted successfully"})
}

// RegisterPoolRoutes registers all pool routes
func RegisterPoolRoutes(r *gin.Engine) {
	handler := NewPoolHandler()

	pools := r.Group("/api/v1/pools")
	pools.Use(middleware.AuthMiddleware()) // Require authentication for all pool routes
	{
		pools.GET("", handler.GetAllPool)
		pools.GET("/active", handler.GetActivePools)
		pools.GET("/:id", handler.GetPoolByID)
		pools.GET("/code/:code", handler.GetPoolByCode)
		pools.GET("/city/:city", handler.GetPoolsByCity)
		pools.POST("", handler.CreatePool)
		pools.PUT("/:id", handler.UpdatePool)
		pools.DELETE("/:id", handler.DeletePool)
	}
}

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

type RouteHandler struct {
	service *services.RouteService
}

func NewRouteHandler() *RouteHandler {
	return &RouteHandler{
		service: services.NewRouteService(),
	}
}

// GetAllRoutes godoc
// GetAllRoute godoc
// @Summary Get all routes
// @Description Get all routes from database with pool relationships
// @Tags routes
// @Produce json
// @Param page query int false "Page number"
// @Param limit query int false "Number of items per page"
// @Success 200 {object} utils.Pagination
// @Router /routes [get]
func (h *RouteHandler) GetAllRoute(c *gin.Context) {
	pagination := utils.GeneratePaginationFromRequest(c)
	routes, err := h.service.GetAll(&pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	pagination.Rows = routes
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

// GetActiveRoutes godoc
// @Summary Get active routes
// @Description Get all active routes from database
// @Tags routes
// @Produce json
// @Success 200 {array} models.MstRoute
// @Router /routes/active [get]
func (h *RouteHandler) GetActiveRoutes(c *gin.Context) {
	routes, err := h.service.GetActiveRoutes()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": routes})
}

// GetRouteByID godoc
// @Summary Get route by ID
// @Description Get a route by ID with pool relationships
// @Tags routes
// @Produce json
// @Param id path int true "Route ID"
// @Success 200 {object} models.MstRoute
// @Router /routes/{id} [get]
func (h *RouteHandler) GetRouteByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	route, err := h.service.GetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Route not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": route})
}

// GetRoutesByPools godoc
// @Summary Get routes between two pools
// @Description Get routes from one pool to another
// @Tags routes
// @Produce json
// @Param from_pool_id query int true "From Pool ID"
// @Param to_pool_id query int true "To Pool ID"
// @Success 200 {array} models.MstRoute
// @Router /routes/between [get]
func (h *RouteHandler) GetRoutesByPools(c *gin.Context) {
	fromPoolID, err := strconv.ParseUint(c.Query("from_pool_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid from_pool_id"})
		return
	}

	toPoolID, err := strconv.ParseUint(c.Query("to_pool_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid to_pool_id"})
		return
	}

	routes, err := h.service.GetByPools(uint(fromPoolID), uint(toPoolID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": routes})
}

// GetRoutesByFromPool godoc
// @Summary Get routes from a pool
// @Description Get all routes starting from a specific pool
// @Tags routes
// @Produce json
// @Param pool_id path int true "From Pool ID"
// @Success 200 {array} models.MstRoute
// @Router /routes/from/{pool_id} [get]
func (h *RouteHandler) GetRoutesByFromPool(c *gin.Context) {
	poolID, err := strconv.ParseUint(c.Param("pool_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid pool_id"})
		return
	}

	routes, err := h.service.GetByFromPool(uint(poolID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": routes})
}

// GetRoutesByToPool godoc
// @Summary Get routes to a pool
// @Description Get all routes ending at a specific pool
// @Tags routes
// @Produce json
// @Param pool_id path int true "To Pool ID"
// @Success 200 {array} models.MstRoute
// @Router /routes/to/{pool_id} [get]
func (h *RouteHandler) GetRoutesByToPool(c *gin.Context) {
	poolID, err := strconv.ParseUint(c.Param("pool_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid pool_id"})
		return
	}

	routes, err := h.service.GetByToPool(uint(poolID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": routes})
}

// CreateRoute godoc
// @Summary Create a new route
// @Description Create a new route
// @Tags routes
// @Accept json
// @Produce json
// @Param route body models.MstRoute true "Route data"
// @Success 201 {object} models.MstRoute
// @Router /routes [post]
func (h *RouteHandler) CreateRoute(c *gin.Context) {
	var route models.MstRoute
	if err := c.ShouldBindJSON(&route); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Create(&route); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": route})
}

// UpdateRoute godoc
// @Summary Update a route
// @Description Update a route by ID
// @Tags routes
// @Accept json
// @Produce json
// @Param id path int true "Route ID"
// @Param route body models.MstRoute true "Route data"
// @Success 200 {object} models.MstRoute
// @Router /routes/{id} [put]
func (h *RouteHandler) UpdateRoute(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var route models.MstRoute
	if err := c.ShouldBindJSON(&route); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Update(uint(id), &route); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Route updated successfully"})
}

// DeleteRoute godoc
// @Summary Soft delete a route
// @Description Soft delete a route by setting IsActive to false
// @Tags routes
// @Produce json
// @Param id path int true "Route ID"
// @Success 200 {object} map[string]string
// @Router /routes/{id} [delete]
func (h *RouteHandler) DeleteRoute(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	if err := h.service.Delete(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Route deleted successfully"})
}

// RegisterRouteRoutes registers all route routes
func RegisterRouteRoutes(r *gin.Engine) {
	handler := NewRouteHandler()

	routes := r.Group("/api/v1/routes")
	routes.Use(middleware.AuthMiddleware()) // Require authentication for all route routes
	{
		routes.GET("", handler.GetAllRoute)
		routes.GET("/active", handler.GetActiveRoutes)
		routes.GET("/:id", handler.GetRouteByID)
		routes.GET("/between", handler.GetRoutesByPools)
		routes.GET("/from/:pool_id", handler.GetRoutesByFromPool)
		routes.GET("/to/:pool_id", handler.GetRoutesByToPool)
		routes.POST("", handler.CreateRoute)
		routes.PUT("/:id", handler.UpdateRoute)
		routes.DELETE("/:id", handler.DeleteRoute)
	}
}

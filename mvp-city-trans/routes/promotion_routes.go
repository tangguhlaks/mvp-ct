package routes

import (
	"mvp-city-trans/middleware"
	"mvp-city-trans/models"
	"mvp-city-trans/services"
	"mvp-city-trans/utils"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

// PromotionHandler handles promotion-related requests
type PromotionHandler struct {
	service *services.PromotionService
}

// NewPromotionHandler creates a new PromotionHandler
func NewPromotionHandler(service *services.PromotionService) *PromotionHandler {
	return &PromotionHandler{service: service}
}

// GetAllPromotions handles fetching all promotions with pagination
func (h *PromotionHandler) GetAllPromotions(c *gin.Context) {
	pagination := utils.GeneratePaginationFromRequest(c)
	promos, err := h.service.GetAll(&pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	pagination.Rows = promos
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

// CreatePromotion handles creating a new promotion
func (h *PromotionHandler) CreatePromotion(c *gin.Context) {
	var promo models.MstPromo
	if err := c.ShouldBindJSON(&promo); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.service.Create(&promo); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusCreated, gin.H{"data": promo})
}

// UpdatePromotion handles updating an existing promotion
func (h *PromotionHandler) UpdatePromotion(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var promo models.MstPromo
	if err := c.ShouldBindJSON(&promo); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}
	if err := h.service.Update(uint(id), &promo); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": promo})
}

// ValidatePromo handles checking if a promo code is valid
func (h *PromotionHandler) ValidatePromo(c *gin.Context) {
	code := c.Param("code")
	promo, err := h.service.GetByCode(code)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Invalid or expired promo code"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": promo})
}

// DeletePromotion handles deactivating a promotion
func (h *PromotionHandler) DeletePromotion(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.service.Delete(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Promo deactivated successfully"})
}

func RegisterPromotionRoutes(r *gin.Engine) {
	service := services.NewPromotionService()
	handler := NewPromotionHandler(service)
	group := r.Group("/api/v1/promos")
	group.Use(middleware.AuthMiddleware())
	{
		group.GET("", handler.GetAllPromotions)
		group.GET("/validate/:code", handler.ValidatePromo)
		group.POST("", handler.CreatePromotion)
		group.PUT("/:id", handler.UpdatePromotion)
		group.DELETE("/:id", handler.DeletePromotion)
	}
}

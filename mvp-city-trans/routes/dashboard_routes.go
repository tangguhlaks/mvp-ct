package routes

import (
	"mvp-city-trans/middleware"
	"mvp-city-trans/services"
	"net/http"

	"github.com/gin-gonic/gin"
)

type DashboardHandler struct {
	service *services.DashboardService
}

func NewDashboardHandler() *DashboardHandler {
	return &DashboardHandler{
		service: services.NewDashboardService(),
	}
}

func (h *DashboardHandler) GetStats(c *gin.Context) {
	stats, err := h.service.GetDashboardStats()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": stats})
}

func RegisterDashboardRoutes(r *gin.Engine) {
	handler := NewDashboardHandler()
	group := r.Group("/api/v1/dashboard")
	group.Use(middleware.AuthMiddleware())
	{
		group.GET("/stats", handler.GetStats)
	}
}

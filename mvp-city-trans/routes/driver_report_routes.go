package routes

import (
	"net/http"
	"strconv"

	"mvp-city-trans/middleware"
	"mvp-city-trans/services"
	"mvp-city-trans/utils"

	"github.com/gin-gonic/gin"
)

type DriverReportHandler struct {
	service *services.DriverReportService
}

func NewDriverReportHandler() *DriverReportHandler {
	return &DriverReportHandler{
		service: services.NewDriverReportService(),
	}
}

func (h *DriverReportHandler) GetDriverReport(c *gin.Context) {
	filters := make(map[string]interface{})

	if year := c.Query("year"); year != "" {
		if y, err := strconv.Atoi(year); err == nil {
			filters["year"] = y
		}
	}
	if month := c.Query("month"); month != "" {
		if m, err := strconv.Atoi(month); err == nil {
			filters["month"] = m
		}
	}
	if driverID := c.Query("driver_id"); driverID != "" {
		if id, err := strconv.Atoi(driverID); err == nil {
			filters["driver_id"] = uint(id)
		}
	}

	pagination := utils.GeneratePaginationFromRequest(c)
	results, err := h.service.GetDriverReport(filters, &pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	pagination.Rows = results
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

func RegisterDriverReportRoutes(r *gin.Engine) {
	handler := NewDriverReportHandler()
	group := r.Group("/api/v1/reports")
	group.Use(middleware.AuthMiddleware())
	{
		group.GET("/drivers", handler.GetDriverReport)
	}
}

package routes

import (
	"net/http"
	"strconv"
	"time"

	"mvp-city-trans/middleware"
	"mvp-city-trans/models"
	"mvp-city-trans/services"
	"mvp-city-trans/utils"

	"github.com/gin-gonic/gin"
)

type TravelTimeHandler struct {
	service *services.TravelTimeService
}

func NewTravelTimeHandler() *TravelTimeHandler {
	return &TravelTimeHandler{
		service: services.NewTravelTimeService(),
	}
}

// GetAllTravelTimes godoc
// @Summary Get all travel times
// @Description Get all travel times from database with relationships
// @Tags travel-times
// @Produce json
// @Success 200 {array} models.MstTravelTime
// @Router /travel-times [get]
func (h *TravelTimeHandler) GetAllTravelTimes(c *gin.Context) {
	filters := make(map[string]interface{})

	if yearStr := c.Query("year"); yearStr != "" {
		if year, err := strconv.Atoi(yearStr); err == nil {
			filters["year"] = year
		}
	}
	if monthStr := c.Query("month"); monthStr != "" {
		if month, err := strconv.Atoi(monthStr); err == nil {
			filters["month"] = month
		}
	}
	if driverIDStr := c.Query("driver_id"); driverIDStr != "" {
		if driverID, err := strconv.ParseUint(driverIDStr, 10, 32); err == nil {
			filters["driver_id"] = uint(driverID)
		}
	}
	if vehicleIDStr := c.Query("vehicle_id"); vehicleIDStr != "" {
		if vehicleID, err := strconv.ParseUint(vehicleIDStr, 10, 32); err == nil {
			filters["vehicle_id"] = uint(vehicleID)
		}
	}
	if routeIDStr := c.Query("route_id"); routeIDStr != "" {
		if routeID, err := strconv.ParseUint(routeIDStr, 10, 32); err == nil {
			filters["route_id"] = uint(routeID)
		}
	}

	pagination := utils.GeneratePaginationFromRequest(c)
	if pagination.Sort == "id desc" { // Check if it's the default from utility
		pagination.Sort = "departure_time asc"
	}
	travelTimes, err := h.service.GetAll(filters, &pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	pagination.Rows = travelTimes
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

// GetActiveTravelTimes godoc
// @Summary Get active travel times
// @Description Get all active travel times from database
// @Tags travel-times
// @Produce json
// @Success 200 {array} models.MstTravelTime
// @Router /travel-times/active [get]
func (h *TravelTimeHandler) GetActiveTravelTimes(c *gin.Context) {
	travelTimes, err := h.service.GetActiveTravelTimes()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": travelTimes})
}

// GetTravelTimeByID godoc
// @Summary Get travel time by ID
// @Description Get a travel time by ID with relationships
// @Tags travel-times
// @Produce json
// @Param id path int true "Travel Time ID"
// @Success 200 {object} models.MstTravelTime
// @Router /travel-times/{id} [get]
func (h *TravelTimeHandler) GetTravelTimeByID(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	travelTime, err := h.service.GetByID(uint(id))
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Travel time not found"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": travelTime})
}

// GetTravelTimesByDriver godoc
// @Summary Get travel times by driver
// @Description Get all travel times for a specific driver
// @Tags travel-times
// @Produce json
// @Param driver_id path int true "Driver ID"
// @Success 200 {array} models.MstTravelTime
// @Router /travel-times/driver/{driver_id} [get]
func (h *TravelTimeHandler) GetTravelTimesByDriver(c *gin.Context) {
	driverID, err := strconv.ParseUint(c.Param("driver_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid driver_id"})
		return
	}

	travelTimes, err := h.service.GetByDriver(uint(driverID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": travelTimes})
}

// GetTravelTimesByVehicle godoc
// @Summary Get travel times by vehicle
// @Description Get all travel times for a specific vehicle
// @Tags travel-times
// @Produce json
// @Param vehicle_id path int true "Vehicle ID"
// @Success 200 {array} models.MstTravelTime
// @Router /travel-times/vehicle/{vehicle_id} [get]
func (h *TravelTimeHandler) GetTravelTimesByVehicle(c *gin.Context) {
	vehicleID, err := strconv.ParseUint(c.Param("vehicle_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid vehicle_id"})
		return
	}

	travelTimes, err := h.service.GetByVehicle(uint(vehicleID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": travelTimes})
}

// GetTravelTimesByRoute godoc
// @Summary Get travel times by route
// @Description Get all travel times for a specific route
// @Tags travel-times
// @Produce json
// @Param route_id path int true "Route ID"
// @Success 200 {array} models.MstTravelTime
// @Router /travel-times/route/{route_id} [get]
func (h *TravelTimeHandler) GetTravelTimesByRoute(c *gin.Context) {
	routeID, err := strconv.ParseUint(c.Param("route_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid route_id"})
		return
	}

	travelTimes, err := h.service.GetByRoute(uint(routeID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": travelTimes})
}

// GetTravelTimesByCombination godoc
// @Summary Get travel times by combination
// @Description Get travel times by driver, vehicle, and route combination
// @Tags travel-times
// @Produce json
// @Param driver_id query int true "Driver ID"
// @Param vehicle_id query int true "Vehicle ID"
// @Param route_id query int true "Route ID"
// @Success 200 {array} models.MstTravelTime
// @Router /travel-times/combination [get]
func (h *TravelTimeHandler) GetTravelTimesByCombination(c *gin.Context) {
	driverID, err := strconv.ParseUint(c.Query("driver_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid driver_id"})
		return
	}

	vehicleID, err := strconv.ParseUint(c.Query("vehicle_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid vehicle_id"})
		return
	}

	routeID, err := strconv.ParseUint(c.Query("route_id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid route_id"})
		return
	}

	travelTimes, err := h.service.GetByCombination(uint(driverID), uint(vehicleID), uint(routeID))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"data": travelTimes})
}

// CreateTravelTime godoc
// @Summary Create a new travel time
// @Description Create a new travel time
// @Tags travel-times
// @Accept json
// @Produce json
// @Param travel_time body models.MstTravelTime true "Travel Time data"
// @Success 201 {object} models.MstTravelTime
// @Router /travel-times [post]
func (h *TravelTimeHandler) CreateTravelTime(c *gin.Context) {
	var input struct {
		models.MstTravelTime
		GenerateAllMonth bool `json:"generate_all_month"`
	}
	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if input.GenerateAllMonth {
		// Bulk generation logic
		baseDeparture := input.DepartureTime
		baseArrival := input.ArrivalTime

		// Determine the year and month from the input departure time
		year, month, _ := baseDeparture.Date()

		// Loop through all days of that month
		// We start from the first day to the last day of the month
		firstDay := 1
		// To get last day, get first day of next month and subtract one day
		lastDay := baseDeparture.AddDate(0, 1, -baseDeparture.Day()).Day()

		for day := firstDay; day <= lastDay; day++ {
			newTravelTime := input.MstTravelTime
			// Adjust the date for this specific day while keeping the time
			newTravelTime.DepartureTime = time.Date(year, month, day, baseDeparture.Hour(), baseDeparture.Minute(), baseDeparture.Second(), 0, baseDeparture.Location())
			newTravelTime.ArrivalTime = time.Date(year, month, day, baseArrival.Hour(), baseArrival.Minute(), baseArrival.Second(), 0, baseArrival.Location())

			if err := h.service.Create(&newTravelTime); err != nil {
				c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed at day " + strconv.Itoa(day) + ": " + err.Error()})
				return
			}
		}
		c.JSON(http.StatusCreated, gin.H{"message": "Bulk travel times created successfully"})
	} else {
		if err := h.service.Create(&input.MstTravelTime); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}
		c.JSON(http.StatusCreated, gin.H{"data": input.MstTravelTime})
	}
}

// UpdateTravelTime godoc
// @Summary Update a travel time
// @Description Update a travel time by ID
// @Tags travel-times
// @Accept json
// @Produce json
// @Param id path int true "Travel Time ID"
// @Param travel_time body models.MstTravelTime true "Travel Time data"
// @Success 200 {object} models.MstTravelTime
// @Router /travel-times/{id} [put]
func (h *TravelTimeHandler) UpdateTravelTime(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	var travelTime models.MstTravelTime
	if err := c.ShouldBindJSON(&travelTime); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.Update(uint(id), &travelTime); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Travel time updated successfully"})
}

// DeleteTravelTime godoc
// @Summary Soft delete a travel time
// @Description Soft delete a travel time by setting IsActive to false
// @Tags travel-times
// @Produce json
// @Param id path int true "Travel Time ID"
// @Success 200 {object} map[string]string
// @Router /travel-times/{id} [delete]
func (h *TravelTimeHandler) DeleteTravelTime(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid ID"})
		return
	}

	if err := h.service.Delete(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Travel time deleted successfully"})
}

// CopyPlanning godoc
// @Summary Copy planning to a future period
// @Description Copy all active travel times from one month/year to another
// @Tags travel-times
// @Accept json
// @Produce json
// @Param payload body object true "Copy Planning data"
// @Success 200 {object} map[string]string
// @Router /travel-times/copy [post]
func (h *TravelTimeHandler) CopyPlanning(c *gin.Context) {
	var input struct {
		SourceYear  int `json:"source_year"`
		SourceMonth int `json:"source_month"`
		TargetYear  int `json:"target_year"`
		TargetMonth int `json:"target_month"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Validation: Target must be in the future relative to current time
	now := time.Now()
	targetDate := time.Date(input.TargetYear, time.Month(input.TargetMonth), 1, 0, 0, 0, 0, time.Local)
	currentMonthDate := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, time.Local)

	if !targetDate.After(currentMonthDate) {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Target period must be in the future"})
		return
	}

	if err := h.service.CopyPlanning(input.SourceYear, input.SourceMonth, input.TargetYear, input.TargetMonth); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Planning copied successfully"})
}

// GetTravelTimeReport godoc
// @Summary Get travel time report
// @Description Get aggregated travel time data with customer count and revenue
// @Tags travel-times
// @Produce json
// @Success 200 {object} map[string]interface{}
// @Router /travel-times/report [get]
func (h *TravelTimeHandler) GetTravelTimeReport(c *gin.Context) {
	filters := make(map[string]interface{})

	if yearStr := c.Query("year"); yearStr != "" {
		if year, err := strconv.Atoi(yearStr); err == nil {
			filters["year"] = year
		}
	}
	if monthStr := c.Query("month"); monthStr != "" {
		if month, err := strconv.Atoi(monthStr); err == nil {
			filters["month"] = month
		}
	}
	if driverIDStr := c.Query("driver_id"); driverIDStr != "" {
		if driverID, err := strconv.ParseUint(driverIDStr, 10, 32); err == nil {
			filters["driver_id"] = uint(driverID)
		}
	}
	if vehicleIDStr := c.Query("vehicle_id"); vehicleIDStr != "" {
		if vehicleID, err := strconv.ParseUint(vehicleIDStr, 10, 32); err == nil {
			filters["vehicle_id"] = uint(vehicleID)
		}
	}
	if routeIDStr := c.Query("route_id"); routeIDStr != "" {
		if routeID, err := strconv.ParseUint(routeIDStr, 10, 32); err == nil {
			filters["route_id"] = uint(routeID)
		}
	}

	pagination := utils.GeneratePaginationFromRequest(c)
	reportItems, totalRevenue, totalCustomers, err := h.service.GetTravelTimeReport(filters, &pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	pagination.Rows = reportItems
	c.JSON(http.StatusOK, gin.H{
		"data":            pagination,
		"total_revenue":   totalRevenue,
		"total_customers": totalCustomers,
	})
}

// RegisterTravelTimeRoutes registers all travel time routes
func RegisterTravelTimeRoutes(r *gin.Engine) {
	handler := NewTravelTimeHandler()

	travelTimes := r.Group("/api/v1/travel-times")
	travelTimes.Use(middleware.AuthMiddleware()) // Require authentication for all travel time routes
	{
		travelTimes.GET("", handler.GetAllTravelTimes)
		travelTimes.GET("/report", handler.GetTravelTimeReport)
		travelTimes.GET("/active", handler.GetActiveTravelTimes)
		travelTimes.GET("/:id", handler.GetTravelTimeByID)
		travelTimes.GET("/driver/:driver_id", handler.GetTravelTimesByDriver)
		travelTimes.GET("/vehicle/:vehicle_id", handler.GetTravelTimesByVehicle)
		travelTimes.GET("/route/:route_id", handler.GetTravelTimesByRoute)
		travelTimes.GET("/combination", handler.GetTravelTimesByCombination)
		travelTimes.POST("", handler.CreateTravelTime)
		travelTimes.POST("/copy", handler.CopyPlanning)
		travelTimes.PUT("/:id", handler.UpdateTravelTime)
		travelTimes.DELETE("/:id", handler.DeleteTravelTime)
	}
}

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

type RegistrationTravelHandler struct {
	service *services.RegistrationTravelService
}

func NewRegistrationTravelHandler() *RegistrationTravelHandler {
	return &RegistrationTravelHandler{
		service: services.NewRegistrationTravelService(),
	}
}

func (h *RegistrationTravelHandler) GetAll(c *gin.Context) {
	pagination := utils.GeneratePaginationFromRequest(c)

	// Parse filters from query parameters
	filters := make(map[string]interface{})
	if travelTimeID := c.Query("travel_time_id"); travelTimeID != "" {
		if id, err := strconv.Atoi(travelTimeID); err == nil {
			filters["travel_time_id"] = uint(id)
		}
	}
	if customerID := c.Query("customer_id"); customerID != "" {
		if id, err := strconv.Atoi(customerID); err == nil {
			filters["customer_id"] = uint(id)
		}
	}
	if departureDate := c.Query("departure_date"); departureDate != "" {
		filters["departure_date"] = departureDate
	}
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

	registrations, err := h.service.GetAll(filters, &pagination)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	pagination.Rows = registrations
	c.JSON(http.StatusOK, gin.H{"data": pagination})
}

func (h *RegistrationTravelHandler) Create(c *gin.Context) {
	var input struct {
		Registration models.TrxRegistrationTravel `json:"registration"`
		NewCustomer  *models.MstCustomer          `json:"new_customer,omitempty"`
		PromoCode    string                       `json:"promo_code,omitempty"`
	}

	if err := c.ShouldBindJSON(&input); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	if err := h.service.CreateRegistration(&input.Registration, input.NewCustomer, input.PromoCode); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}

	c.JSON(http.StatusCreated, gin.H{"data": input.Registration})
}

func (h *RegistrationTravelHandler) GetOccupiedSeats(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	seats, err := h.service.GetOccupiedSeats(uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"data": seats})
}

func (h *RegistrationTravelHandler) Delete(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.service.Delete(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Registration deleted successfully"})
}

func (h *RegistrationTravelHandler) VerifyPayment(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.service.VerifyPayment(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Payment verified successfully"})
}

func (h *RegistrationTravelHandler) SendInvoice(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	if err := h.service.SendInvoice(uint(id)); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Invoice sent successfully"})
}

func RegisterRegistrationTravelRoutes(r *gin.Engine) {
	handler := NewRegistrationTravelHandler()
	group := r.Group("/api/v1/registrations")
	group.Use(middleware.AuthMiddleware())
	{
		group.GET("", handler.GetAll)
		group.POST("", handler.Create)
		group.GET("/travel-time/:id/occupied-seats", handler.GetOccupiedSeats)
		group.DELETE("/:id", handler.Delete)
		group.POST("/:id/verify-payment", handler.VerifyPayment)
		group.POST("/:id/send-invoice", handler.SendInvoice)
	}
}

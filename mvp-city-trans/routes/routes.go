package routes

import "github.com/gin-gonic/gin"

// RegisterRoutes registers all application routes
func RegisterRoutes(r *gin.Engine) {
	// Health check endpoint
	r.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"status": "ok",
		})
	})

	// Register module routes
	RegisterAuthRoutes(r)
	RegisterUserRoutes(r)
	RegisterDriverRoutes(r)
	RegisterPoolRoutes(r)
	RegisterVehicleRoutes(r)
	RegisterRouteRoutes(r)
	RegisterTravelTimeRoutes(r)
	RegisterVehicleTypeRoutes(r)
	RegisterPromotionRoutes(r)
	RegisterCustomerRoutes(r)
	RegisterRegistrationTravelRoutes(r)
	RegisterDriverReportRoutes(r)
	RegisterDashboardRoutes(r)
}

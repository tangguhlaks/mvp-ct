package services

import (
	"math"
	"mvp-city-trans/config"
	"mvp-city-trans/utils"
)

type DriverReportService struct{}

type DriverReportItem struct {
	DriverID     uint    `json:"driver_id"`
	DriverName   string  `json:"driver_name"`
	DriverCode   string  `json:"driver_code"`
	TotalTrips   int64   `json:"total_trips"`
	TotalRevenue float64 `json:"total_revenue"`
}

func NewDriverReportService() *DriverReportService {
	return &DriverReportService{}
}

func (s *DriverReportService) GetDriverReport(filters map[string]interface{}, pagination *utils.Pagination) ([]DriverReportItem, error) {
	results := []DriverReportItem{}

	baseQuery := `
		FROM mst_drivers d
		JOIN mst_travel_times tt ON tt.driver_id = d.id AND tt.is_active = true
		JOIN mst_routes r ON r.id = tt.route_id
		WHERE d.is_active = true
	`

	var params []interface{}

	// Add filters to baseQuery
	filterQuery := ""
	if year, ok := filters["year"].(int); ok && year > 0 {
		filterQuery += " AND EXTRACT(YEAR FROM tt.departure_time) = ?"
		params = append(params, year)
	}

	if month, ok := filters["month"].(int); ok && month > 0 {
		filterQuery += " AND EXTRACT(MONTH FROM tt.departure_time) = ?"
		params = append(params, month)
	}

	if driverID, ok := filters["driver_id"].(uint); ok && driverID > 0 {
		filterQuery += " AND d.id = ?"
		params = append(params, driverID)
	}

	baseQuery += filterQuery

	// Count total rows (grouped by driver)
	countQuery := `SELECT COUNT(DISTINCT d.id) ` + baseQuery
	var totalRows int64
	err := config.DB.Raw(countQuery, params...).Scan(&totalRows).Error
	if err != nil {
		return nil, err
	}

	pagination.TotalRows = totalRows
	pagination.TotalPages = int(math.Ceil(float64(totalRows) / float64(pagination.GetLimit())))

	// Main query with pagination
	mainQuery := `
		SELECT 
			d.id as driver_id,
			d.name as driver_name,
			d.code as driver_code,
			COUNT(tt.id) as total_trips,
			COALESCE(SUM(r.cost_driver), 0) as total_revenue
	` + baseQuery + `
		GROUP BY d.id, d.name, d.code
		ORDER BY total_trips DESC, total_revenue DESC
		LIMIT ? OFFSET ?
	`

	finalParams := append(params, pagination.GetLimit(), pagination.GetOffset())
	err = config.DB.Raw(mainQuery, finalParams...).Scan(&results).Error
	return results, err
}

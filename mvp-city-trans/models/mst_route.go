package models

type MstRoute struct {
	BaseModel
	FromPoolID uint `json:"from_pool_id"`
	ToPoolID   uint `json:"to_pool_id"`

	FromPool MstPool `gorm:"foreignKey:FromPoolID" json:"from_pool"`
	ToPool   MstPool `gorm:"foreignKey:ToPoolID" json:"to_pool"`

	IsActive   bool              `gorm:"default:true" json:"is_active"`
	CostDriver float64           `gorm:"type:numeric(15,2)" json:"cost_driver"`
	Transits   []MstRouteTransit `gorm:"foreignKey:RouteID" json:"transits"`
}

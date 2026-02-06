package models

type MstRouteTransit struct {
	BaseModel
	RouteID uint   `json:"route_id"`
	PoolID  uint   `json:"pool_id"`
	Note    string `json:"note"`
	Order   int    `json:"order"`

	Route MstRoute `gorm:"foreignKey:RouteID" json:"route"`
	Pool  MstPool  `gorm:"foreignKey:PoolID" json:"pool"`
}

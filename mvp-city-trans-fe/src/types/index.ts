export interface User {
    id: number;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    username: string;
    email: string;
    role: string;
    is_active: boolean;
}

export interface LoginResponse {
    token: string;
    user: User;
}

export interface ApiError {
    error: string;
}

export interface Vehicle {
    id: number;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    fleet_number: string;
    name: string;
    vehicle_type_id: number;
    vehicle_type?: VehicleType;
    is_active: boolean;
}

export interface VehicleType {
    id: number;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    name: string;
    capacity: number;
    is_active: boolean;
}

export interface Driver {
    id: number;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    code: string;
    name: string;
    working_days: string;
    is_active: boolean;
}

export interface Pool {
    id: number;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    code: string;
    name: string;
    city: string;
    is_active: boolean;
}

export interface Route {
    id: number;
    created_at: string;
    updated_at: string;
    deleted_at: string | null;
    from_pool_id: number;
    to_pool_id: number;
    from_pool?: Pool;
    to_pool?: Pool;
    is_active: boolean;
    cost_driver: number;
    transits?: RouteTransit[];
}

export interface RouteTransit {
    id?: number;
    route_id?: number;
    pool_id: number;
    note: string;
    order: number;
    pool?: Pool;
}

export interface TravelTime {
    id: number;
    created_at: string;
    updated_at: string;
    driver_id: number;
    vehicle_id: number;
    route_id: number;
    driver?: Driver;
    vehicle?: Vehicle;
    route?: Route;
    departure_time: string;
    arrival_time: string;
    basic_price: number;
    additional_price: number;
    is_active: boolean;
    registrations?: RegistrationTravel[];
}

export interface TravelTimeReportItem extends TravelTime {
    customer_count: number;
    total_revenue: number;
}

export interface TravelTimeReportResponse {
    data: PaginatedResponse<TravelTimeReportItem>;
    total_revenue: number;
    total_customers: number;
}

export interface Promo {
    id: number;
    created_at: string;
    updated_at: string;
    code: string;
    name: string;
    discount_amount: number;
    start_date: string;
    end_date: string;
    is_active: boolean;
}

export interface Customer {
    id: number;
    created_at: string;
    updated_at: string;
    identity_number: string;
    full_name: string;
    email: string;
    is_active: boolean;
}

export interface RegistrationTravel {
    id: number;
    created_at: string;
    updated_at: string;
    travel_time_id: number;
    customer_id: number;
    seat_number: number;
    travel_time?: TravelTime;
    customer?: Customer;
    payment_status: string;
    payment_verified_at: string | null;
    promo_id?: number;
    discount_amount: number;
    is_active: boolean;
}

export interface PaginatedResponse<T> {
    limit: number;
    page: number;
    total_rows: number;
    total_pages: number;
    rows: T[];
}
export interface DashboardStats {
    total_vehicles: number;
    total_drivers: number;
    total_routes: number;
    total_customers: number;
    total_revenue: number;
    total_registrations: number;
    recent_registrations: RegistrationTravel[];
    upcoming_travels: TravelTime[];
}

export interface CarBrand {
  id: number;
  name: string;
}

export interface CarModel {
  id: number;
  name: string;
  car_brand: CarBrand;
}

export interface CarGen {
  id: number;
  name: string;
  car_model: CarModel;
}
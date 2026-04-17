from typing import Any, List, Optional

from pydantic import Field
from utils.enums import ProductCondition, OrderBy
from utils.schemes import BaseConfigModel
from utils.validators import AttachmentValidators


class CreateProduct(BaseConfigModel, AttachmentValidators):
    price: int = Field(ge=1)
    address: Optional[str] = None
    title: str = Field(min_length=1, max_length=512)
    condition: ProductCondition
    description: str
    car_gen_id: int
    detail_type_id: int
    images: List[Any] = []
    oem_number: Optional[str] = None


class UpdateProduct(BaseConfigModel):
    price: int | None = Field(None, ge=1)
    address: str | None = Field(None, min_length=1, max_length=100)
    condition: ProductCondition | None = None
    title: str | None = None
    description: str | None = None
    car_gen_id: int | None = None
    detail_type_id: int | None = None
    oem_number: str | None = None


class UpdateProductImage(BaseConfigModel, AttachmentValidators):
    images: List[Any] = []


class FilterProduct(BaseConfigModel):
    use_garage: bool = Field(False)
    car_gen_id: Optional[int] = Field(None, ge=0)
    car_model_id: Optional[int] = Field(None, ge=0)
    car_brand_id: Optional[int] = Field(None, ge=0)
    detail_type_id: Optional[int] = Field(None, ge=0)
    city_id: Optional[int] = Field(None, ge=0)
    min_price: Optional[int] = Field(None, ge=0, le=1_000_000_000)
    max_price: Optional[int] = Field(None, ge=0, le=1_000_000_000)
    condition: Optional[ProductCondition] = None
    count: int = Field(10, ge=0, le=100)
    page: int = Field(1, ge=1, le=1_000_000)
    order_by: OrderBy = OrderBy.MIXED
    oem_number: Optional[str] = None
    profile_id: Optional[int] = Field(None, ge=0)

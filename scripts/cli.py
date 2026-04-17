from pathlib import Path


async def load_orders():

    def get_data(_: Path):
        return {}

    class Product:
        def __init__(self, **kwargs):
            pass

        @classmethod
        async def bulk_insert(cls, ses: None, data: list):
            pass

    session = None

    detail_types = get_data(Path(__file__).parent.resolve() / "data/type/types_2.json")
    order_data = get_data(Path(__file__).parent.resolve() / "data/order/order_2.json")

    for order in order_data:
        for type_ in detail_types:
            if order["detail_type_id"] in type_["related"]:
                order["detail_type_id"] = type_["id"]
                break
        else:
            raise ValueError()
    orders = [Product(**row) for row in order_data if row.get("car_gen_id")]
    await Product.bulk_insert(session, orders)

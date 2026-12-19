from decimal import Decimal

from django.db import transaction
from rest_framework import serializers

from .models import MenuItem, Order, OrderItem


class MenuItemSerializer(serializers.ModelSerializer):
    discount = serializers.IntegerField(source="discount_percent", read_only=True)
    old_price = serializers.DecimalField(
        source="original_price", max_digits=7, decimal_places=2, allow_null=True, read_only=True
    )
    time = serializers.CharField(source="delivery_time", read_only=True)

    class Meta:
        model = MenuItem
        fields = (
            "id", "name", "description", "category", "price", "old_price",
            "discount", "rating", "time", "image_url", "tag",
        )


class OrderItemInputSerializer(serializers.Serializer):
    menu_item = serializers.IntegerField(min_value=1)
    quantity = serializers.IntegerField(min_value=1, max_value=50)


class OrderItemSerializer(serializers.ModelSerializer):
    name = serializers.CharField(source="menu_item.name", read_only=True)

    class Meta:
        model = OrderItem
        fields = ("menu_item", "name", "quantity", "unit_price")


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ("id", "delivery_address", "subtotal", "delivery_fee", "status", "created_at", "items")


class CreateOrderSerializer(serializers.Serializer):
    delivery_address = serializers.CharField(max_length=300)
    items = OrderItemInputSerializer(many=True, allow_empty=False)

    def validate_delivery_address(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("A delivery address is required.")
        return value

    def validate_items(self, items):
        ids = [item["menu_item"] for item in items]
        if len(ids) != len(set(ids)):
            raise serializers.ValidationError("Each menu item can only appear once.")
        menu_items = {
            item.id: item
            for item in MenuItem.objects.filter(id__in=ids, is_available=True)
        }
        missing_ids = sorted(set(ids) - set(menu_items))
        if missing_ids:
            raise serializers.ValidationError("One or more menu items are unavailable.")
        return [{**item, "menu_item_object": menu_items[item["menu_item"]]} for item in items]

    @transaction.atomic
    def create(self, validated_data):
        items = validated_data.pop("items")
        subtotal = sum(
            (item["menu_item_object"].price * item["quantity"] for item in items),
            Decimal("0.00"),
        )
        order = Order.objects.create(
            delivery_address=validated_data["delivery_address"],
            subtotal=subtotal,
            delivery_fee=Decimal("2.50"),
            user=self.context["request"].user if self.context["request"].user.is_authenticated else None,
        )
        OrderItem.objects.bulk_create(
            [
                OrderItem(
                    order=order,
                    menu_item=item["menu_item_object"],
                    quantity=item["quantity"],
                    unit_price=item["menu_item_object"].price,
                )
                for item in items
            ]
        )
        return order

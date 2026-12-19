from django.conf import settings
from django.db import models


class MenuItem(models.Model):
    name = models.CharField(max_length=120)
    description = models.CharField(max_length=255)
    category = models.CharField(max_length=40)
    price = models.DecimalField(max_digits=7, decimal_places=2)
    original_price = models.DecimalField(max_digits=7, decimal_places=2, null=True, blank=True)
    image_url = models.URLField(max_length=500)
    rating = models.DecimalField(max_digits=2, decimal_places=1, default=5.0)
    delivery_time = models.CharField(max_length=20, default="20–25 min")
    tag = models.CharField(max_length=40, blank=True)
    is_available = models.BooleanField(default=True)

    def __str__(self):
        return self.name

    @property
    def discount_percent(self):
        if not self.original_price or self.original_price <= self.price:
            return None
        return round((self.original_price - self.price) * 100 / self.original_price)


class Order(models.Model):
    class Status(models.TextChoices):
        PLACED = "placed", "Placed"
        PREPARING = "preparing", "Preparing"
        ON_THE_WAY = "on_the_way", "On the way"
        DELIVERED = "delivered", "Delivered"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="orders",
    )
    delivery_address = models.CharField(max_length=300)
    subtotal = models.DecimalField(max_digits=8, decimal_places=2)
    delivery_fee = models.DecimalField(max_digits=6, decimal_places=2, default=2.50)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PLACED)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order #{self.pk} ({self.status})"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    menu_item = models.ForeignKey(MenuItem, on_delete=models.PROTECT)
    quantity = models.PositiveSmallIntegerField()
    unit_price = models.DecimalField(max_digits=7, decimal_places=2)

    def __str__(self):
        return f"{self.quantity} × {self.menu_item.name}"

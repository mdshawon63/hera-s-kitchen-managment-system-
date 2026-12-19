from django.urls import path

from .views import MenuItemListView, OrderCreateView, OrderListView

urlpatterns = [
    path("menu/", MenuItemListView.as_view(), name="menu-list"),
    path("orders/", OrderCreateView.as_view(), name="order-create"),
    path("orders/mine/", OrderListView.as_view(), name="order-list"),
]

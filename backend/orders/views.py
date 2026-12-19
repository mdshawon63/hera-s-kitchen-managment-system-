from rest_framework import generics
from rest_framework.permissions import AllowAny, IsAuthenticatedOrReadOnly

from .models import MenuItem
from .serializers import CreateOrderSerializer, MenuItemSerializer, OrderSerializer


class MenuItemListView(generics.ListAPIView):
    serializer_class = MenuItemSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = MenuItem.objects.filter(is_available=True).order_by("id")
        category = self.request.query_params.get("category")
        search = self.request.query_params.get("search")
        if category and category.lower() != "all menu":
            queryset = queryset.filter(category__iexact=category)
        if search:
            queryset = queryset.filter(name__icontains=search)
        return queryset


class OrderCreateView(generics.CreateAPIView):
    serializer_class = CreateOrderSerializer
    permission_classes = [AllowAny]


class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        if not self.request.user.is_authenticated:
            return self.request.user.orders.none()
        return self.request.user.orders.prefetch_related("items__menu_item").order_by("-created_at")

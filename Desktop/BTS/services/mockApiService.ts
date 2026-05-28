
import { MOCK_CHEFS, MOCK_USER } from '../constants';
import { User, Order, Chef, UserRole, MenuItem } from '../types';

class MockApiService {
  private orders: Order[] = [];
  private user: User | null = null;

  async login(email: string): Promise<User> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const user = { ...MOCK_USER, email };
        this.user = user;
        resolve(user);
      }, 800);
    });
  }

  async logout() {
    this.user = null;
  }

  async getChefs(): Promise<Chef[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(MOCK_CHEFS), 500);
    });
  }

  async getChefById(id: string): Promise<Chef | undefined> {
    return new Promise((resolve) => {
      const chef = MOCK_CHEFS.find(c => c.id === id);
      setTimeout(() => resolve(chef), 300);
    });
  }

  async placeOrder(chef: Chef, items: {item: MenuItem, quantity: number}[]): Promise<Order> {
    const total = items.reduce((sum, i) => sum + (i.item.price * i.quantity), 0);
    const newOrder: Order = {
      id: `ORD-${Math.floor(Math.random() * 10000)}`,
      userId: this.user?.id || 'guest',
      chefId: chef.id,
      chefName: chef.name,
      items: items.map(i => ({ ...i.item, quantity: i.quantity })),
      total,
      status: 'pending',
      createdAt: new Date()
    };
    this.orders.unshift(newOrder);
    return new Promise((resolve) => {
      setTimeout(() => resolve(newOrder), 1000);
    });
  }

  async getOrders(): Promise<Order[]> {
    return new Promise((resolve) => {
      setTimeout(() => resolve(this.orders), 400);
    });
  }
}

export const api = new MockApiService();

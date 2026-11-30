import ShopScreen from '@/components/shop/shop-screen';
import { useAppTheme } from '@/lib/theme';

export default function MyShopRoute() {
  useAppTheme();
  return <ShopScreen />;
}

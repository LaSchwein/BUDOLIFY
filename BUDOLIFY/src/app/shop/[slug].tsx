import { useLocalSearchParams } from 'expo-router';

import { PublicShopScreen } from '@/components/shop/public-shop-screen';
import { useAppTheme } from '@/lib/theme';

export default function PublicShopRoute() {
  useAppTheme();
  const { slug } = useLocalSearchParams<{ slug?: string | string[] }>();
  return <PublicShopScreen slug={Array.isArray(slug) ? slug[0] : slug} />;
}

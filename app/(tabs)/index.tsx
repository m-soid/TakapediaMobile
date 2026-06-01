import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity,
  StyleSheet, ActivityIndicator, RefreshControl,
  TextInput, Image
} from 'react-native';
import { router } from 'expo-router';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { Shirt, Smartphone, Laptop, Home, Gamepad2, Search } from 'lucide-react-native';

interface Product {
  id: number;
  nama_barang: string;
  harga: number;
  stok: number;
  gambar: string | null;
  jenis_pembayaran: string;
}

export default function HomeScreen() {
  const { user } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/products`);
      setProducts(res.data.data.data);
    } catch (error) {
      console.log('Error fetching products:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p =>
    p.nama_barang.toLowerCase().includes(search.toLowerCase())
  );

  const formatPrice = (price: number) =>
    'Rp ' + price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const renderProduct = ({ item }: { item: Product }) => (
    <TouchableOpacity
      style={styles.productCard}
      onPress={() => router.push(`/product/${item.id}`)}
      activeOpacity={0.8}
    >
      <View style={styles.productImage}>
        {item.gambar ? (
          <Image
            source={{ uri: `http://192.168.1.10:8000/storage/${item.gambar}` }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <Text style={styles.noImageText}>🖼️</Text>
        )}
      </View>
      <View style={styles.productInfo}>
        <Text style={styles.productName} numberOfLines={2}>{item.nama_barang}</Text>
        <Text style={styles.productPrice}>{formatPrice(item.harga)}</Text>
        <View style={styles.productFooter}>
          <Text style={styles.productStock}>Stok: {item.stok}</Text>
          <View style={[styles.badge,
            item.jenis_pembayaran === 'COD' ? styles.badgeCOD :
            item.jenis_pembayaran === 'Transfer' ? styles.badgeTransfer :
            styles.badgeKeduanya
          ]}>
            <Text style={styles.badgeText}>{item.jenis_pembayaran}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Memuat produk...</Text>
      </View>
    );
  }

  const kategoriList = [
    { icon: <Shirt size={22} color={Colors.primary} />, label: 'Fashion' },
    { icon: <Smartphone size={22} color={Colors.primary} />, label: 'Handphone' },
    { icon: <Laptop size={22} color={Colors.primary} />, label: 'Elektronik' },
    { icon: <Home size={22} color={Colors.primary} />, label: 'Rumah' },
    { icon: <Gamepad2 size={22} color={Colors.primary} />, label: 'Gaming' },
  ];

  return (
    <View style={styles.container}>

      {/* Navbar */}
      <View style={styles.navbar}>
        <Text style={styles.navLogo}>Takapedia</Text>
        <View style={styles.searchBar}>
          <Search size={16} color="#9ca3af" style={{ marginRight: 6 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari produk..."
            placeholderTextColor="#9ca3af"
            value={search}
            onChangeText={setSearch}
          />
        </View>
      </View>

      {/* Sub Navbar */}
      <View style={styles.subNavbar}>
        <Text style={styles.subNavbarText}>🎉 Gratis Ongkir untuk semua pesanan!</Text>
      </View>

      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
        ListHeaderComponent={
          <View>
            {/* Banner */}
            <View style={styles.banner}>
              <View style={styles.bannerContent}>
                <Text style={styles.bannerLabel}>Promo Hari Ini</Text>
                <Text style={styles.bannerTitle}>Gratis Ongkir{'\n'}Seluruh Indonesia!</Text>
                <TouchableOpacity style={styles.bannerBtn}>
                  <Text style={styles.bannerBtnText}>Belanja Sekarang</Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.bannerEmoji}>🚚</Text>
            </View>

            {/* Kategori */}
            <View style={styles.kategoriContainer}>
              {kategoriList.map((k, i) => (
                <TouchableOpacity key={i} style={styles.kategoriItem}>
                  <View style={styles.kategoriIcon}>
                    {k.icon}
                  </View>
                  <Text style={styles.kategoriLabel}>{k.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Header Produk */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Semua Produk</Text>
              <Text style={styles.sectionCount}>{filteredProducts.length} produk</Text>
            </View>
          </View>
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>Belum ada produk</Text>
            <Text style={styles.emptyText}>Produk tidak ditemukan</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f3f4f6' },
  loadingText: { marginTop: 12, color: Colors.primary, fontSize: 14 },

  // Navbar
  navbar: {
    backgroundColor: Colors.primary,
    paddingTop: 60,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  navLogo: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 20,
    fontStyle: 'italic',
    flexShrink: 0,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 10,
    height: 38,
  },
  searchIcon: { fontSize: 14, marginRight: 6 },
  searchInput: { flex: 1, fontSize: 13, color: '#1f2937' },

  // Sub Navbar
  subNavbar: {
    backgroundColor: Colors.primaryDark,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  subNavbarText: { color: '#fff', fontSize: 11 },

  // Banner
  banner: {
    margin: 12,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  bannerContent: { flex: 1 },
  bannerLabel: { color: '#fff', fontSize: 10, fontWeight: '600', opacity: 0.8, letterSpacing: 1, textTransform: 'uppercase' },
  bannerTitle: { color: '#fff', fontSize: 20, fontWeight: 'bold', marginTop: 4, lineHeight: 26 },
  bannerBtn: {
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignSelf: 'flex-start',
    marginTop: 12,
  },
  bannerBtnText: { color: Colors.primary, fontWeight: 'bold', fontSize: 12 },
  bannerEmoji: { fontSize: 60, opacity: 0.3 },

  // Kategori
  kategoriContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    marginHorizontal: 12,
    borderRadius: 16,
    padding: 16,
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  kategoriItem: { alignItems: 'center', gap: 6 },
  kategoriIcon: {
    width: 48,
    height: 48,
    backgroundColor: '#e8f9e9',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  kategoriLabel: { fontSize: 10, color: '#4b5563', fontWeight: '500' },

  // Section
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 16, fontWeight: 'bold', color: '#1f2937' },
  sectionCount: { fontSize: 12, color: '#9ca3af' },

  // Product
  listContent: { paddingHorizontal: 8, paddingBottom: 20 },
  row: { justifyContent: 'space-between', paddingHorizontal: 4 },
  productCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    width: '48%',
    marginBottom: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  productImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#f9fafb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: { width: '100%', height: '100%' },
  noImageText: { fontSize: 40 },
  productInfo: { padding: 10 },
  productName: { fontSize: 12, color: '#374151', fontWeight: '500', lineHeight: 18, minHeight: 36 },
  productPrice: { fontSize: 14, fontWeight: 'bold', color: Colors.primary, marginTop: 4 },
  productFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  productStock: { fontSize: 10, color: '#9ca3af' },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  badgeCOD: { backgroundColor: '#dbeafe' },
  badgeTransfer: { backgroundColor: '#fef9c3' },
  badgeKeduanya: { backgroundColor: '#dcfce7' },
  badgeText: { fontSize: 9, fontWeight: 'bold', color: '#374151' },

  // Empty
  emptyContainer: { alignItems: 'center', paddingTop: 40 },
  emptyEmoji: { fontSize: 48 },
  emptyText: { fontSize: 14, color: '#9ca3af', marginTop: 8 },
});
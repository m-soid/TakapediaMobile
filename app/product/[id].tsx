import { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Image, ActivityIndicator, Alert
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { Colors } from '@/constants/colors';
import {
  ArrowLeft, ShoppingCart, Heart, Star,
  Package, Truck, Shield, ChevronRight
} from 'lucide-react-native';

interface Product {
  id: number;
  nama_barang: string;
  harga: number;
  stok: number;
  gambar: string | null;
  deskripsi: string;
  jenis_pembayaran: string;
}

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [jumlah, setJumlah] = useState(1);
  const [jenisPembayaran, setJenisPembayaran] = useState('COD');
  const [ordering, setOrdering] = useState(false);

  useEffect(() => {
    fetchProduct();
  }, []);

  const fetchProduct = async () => {
  try {
    const res = await axios.get(`${API_URL}/products/${id}`);

    console.log('FULL DATA:', res.data.data);
    console.log('GAMBAR:', res.data.data.gambar);

    console.log(
      'IMAGE URL:',
      `http://192.168.1.7:8000/storage/${res.data.data.gambar}`
    );

    setProduct(res.data.data);

    setJenisPembayaran(
      res.data.data.jenis_pembayaran === 'Transfer'
        ? 'Transfer'
        : 'COD'
    );
  } catch (error) {
    console.log('Error:', error);
  } finally {
    setLoading(false);
  }
};

  const formatPrice = (price: number) =>
    'Rp ' + price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const handleOrder = async () => {
    if (!product) return;
    setOrdering(true);
    try {
      console.log('Sending order:', {
        product_id: product.id,
        jumlah,
        jenis_pembayaran: jenisPembayaran,
      });

      const res = await axios.post(`${API_URL}/transactions`, {
        product_id: product.id,
        jumlah,
        jenis_pembayaran: jenisPembayaran,
      });

      console.log('Response:', res.data);

      Alert.alert('Berhasil!', 'Pesanan kamu berhasil dibuat!', [
        { text: 'Lihat Pesanan', onPress: () => router.replace('/(tabs)/transactions') },
        { text: 'Lanjut Belanja', onPress: () => router.back() }
      ]);
    } catch (error: any) {
      console.log('Error:', error.response?.data);
      console.log('Error status:', error.response?.status);
      Alert.alert('Gagal', error.response?.data?.message || 'Terjadi kesalahan');
    } finally {
      setOrdering(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Memuat produk...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Produk tidak ditemukan</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <ArrowLeft size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{product.nama_barang}</Text>
        <TouchableOpacity style={styles.wishlistBtn}>
          <Heart size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Gambar */}
        <View style={styles.imageContainer}>
          {product.gambar ? (
            <Image
              source={{
                uri: `http://192.168.1.10:8000/storage/${product.gambar}`,
              }}
              style={{
                width: 300,
                height: 300,
                backgroundColor: 'red',
              }}
              resizeMode="contain"
              onError={(e) => {
                console.log('IMAGE ERROR:', e.nativeEvent);
              }}
              onLoad={() => {
                console.log('IMAGE LOADED');
              }}
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Package size={80} color="#d1d5db" />
              <Text style={styles.imagePlaceholderText}>
                Tidak ada gambar
              </Text>
            </View>
          )}
        </View>

        {/* Info Harga */}
        <View style={styles.priceCard}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatPrice(product.harga)}</Text>
            {product.stok <= 5 && product.stok > 0 && (
              <View style={styles.stockWarning}>
                <Text style={styles.stockWarningText}>Stok Tipis!</Text>
              </View>
            )}
          </View>
          <Text style={styles.productName}>{product.nama_barang}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            {[1,2,3,4,5].map(i => (
              <Star key={i} size={14} color={i <= 4 ? '#f59e0b' : '#d1d5db'} fill={i <= 4 ? '#f59e0b' : 'transparent'} />
            ))}
            <Text style={styles.ratingText}>4.0</Text>
            <Text style={styles.ratingDivider}>|</Text>
            <Text style={styles.soldText}>Stok: {product.stok}</Text>
          </View>
        </View>

        {/* Pengiriman */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pengiriman</Text>
          <View style={styles.infoRow}>
            <Truck size={16} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Estimasi tiba 2-3 hari kerja</Text>
              <Text style={styles.infoSubLabel}>Dikirim dari Jember, Jawa Timur</Text>
            </View>
            <ChevronRight size={16} color="#d1d5db" />
          </View>
          <View style={styles.infoRow}>
            <Shield size={16} color={Colors.primary} />
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Proteksi Pembeli</Text>
              <Text style={styles.infoSubLabel}>Uang kembali jika barang tidak sesuai</Text>
            </View>
          </View>
        </View>

        {/* Jumlah */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Jumlah Pembelian</Text>
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={[styles.qtyBtn, jumlah <= 1 && styles.qtyBtnDisabled]}
              onPress={() => setJumlah(Math.max(1, jumlah - 1))}
              disabled={jumlah <= 1}
            >
              <Text style={styles.qtyBtnText}>−</Text>
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{jumlah}</Text>
            <TouchableOpacity
              style={[styles.qtyBtn, jumlah >= product.stok && styles.qtyBtnDisabled]}
              onPress={() => setJumlah(Math.min(product.stok, jumlah + 1))}
              disabled={jumlah >= product.stok}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
            <Text style={styles.qtyTotal}>
              Total: <Text style={styles.qtyTotalPrice}>{formatPrice(product.harga * jumlah)}</Text>
            </Text>
          </View>
        </View>

        {/* Pembayaran */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Metode Pembayaran</Text>
          <View style={styles.paymentRow}>
            {(product.jenis_pembayaran === 'Keduanya'
              ? ['COD', 'Transfer']
              : [product.jenis_pembayaran]
            ).map((method) => (
              <TouchableOpacity
                key={method}
                style={[
                  styles.paymentOption,
                  jenisPembayaran === method && styles.paymentOptionActive
                ]}
                onPress={() => setJenisPembayaran(method)}
              >
                <Text style={[
                  styles.paymentOptionText,
                  jenisPembayaran === method && styles.paymentOptionTextActive
                ]}>
                  {method === 'COD' ? 'Bayar di Tempat (COD)' : 'Transfer Bank'}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Deskripsi */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Deskripsi Produk</Text>
          <Text style={styles.description}>{product.deskripsi}</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Bar */}
      <View style={styles.bottomBar}>
        {product.stok > 0 ? (
          <TouchableOpacity
            style={[styles.orderBtn, ordering && styles.orderBtnDisabled]}
            onPress={handleOrder}
            disabled={ordering}
            activeOpacity={0.8}
          >
            {ordering ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <ShoppingCart size={18} color="#fff" />
                <Text style={styles.orderBtnText}>Beli Sekarang</Text>
              </>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.outOfStockBtn}>
            <Text style={styles.outOfStockText}>Stok Habis</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: Colors.primary, fontSize: 14 },

  header: {
    backgroundColor: Colors.primary,
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: {
    width: 36, height: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: { flex: 1, fontSize: 16, fontWeight: 'bold', color: '#fff' },
  wishlistBtn: {
    width: 36, height: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  imageContainer: {
    backgroundColor: '#fff',
    height: 280,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: { width: '100%', height: '100%' },
  imagePlaceholder: { alignItems: 'center', gap: 8 },
  imagePlaceholderText: { fontSize: 13, color: '#9ca3af' },

  priceCard: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 6 },
  price: { fontSize: 24, fontWeight: 'bold', color: Colors.primary },
  stockWarning: {
    backgroundColor: '#fef3c7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  stockWarningText: { fontSize: 11, color: '#f59e0b', fontWeight: '600' },
  productName: { fontSize: 16, fontWeight: '600', color: '#1f2937', lineHeight: 22 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8 },
  ratingText: { fontSize: 12, color: '#f59e0b', fontWeight: '600', marginLeft: 2 },
  ratingDivider: { color: '#d1d5db', marginHorizontal: 4 },
  soldText: { fontSize: 12, color: '#6b7280' },

  card: {
    backgroundColor: '#fff',
    padding: 16,
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    paddingLeft: 8,
  },

  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 13, color: '#374151', fontWeight: '500' },
  infoSubLabel: { fontSize: 11, color: '#9ca3af', marginTop: 2 },

  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qtyBtn: {
    width: 36, height: 36,
    backgroundColor: Colors.primaryLight,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  qtyBtnDisabled: { backgroundColor: '#f3f4f6', borderColor: '#e5e7eb' },
  qtyBtnText: { fontSize: 20, color: Colors.primary, fontWeight: 'bold' },
  qtyValue: { fontSize: 18, fontWeight: 'bold', color: '#1f2937', minWidth: 30, textAlign: 'center' },
  qtyTotal: { flex: 1, fontSize: 13, color: '#6b7280', textAlign: 'right' },
  qtyTotalPrice: { color: Colors.primary, fontWeight: 'bold' },

  paymentRow: { gap: 8 },
  paymentOption: {
    borderWidth: 1.5,
    borderColor: '#e5e7eb',
    borderRadius: 10,
    padding: 12,
  },
  paymentOptionActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  paymentOptionText: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  paymentOptionTextActive: { color: Colors.primary, fontWeight: '700' },

  description: { fontSize: 13, color: '#6b7280', lineHeight: 20 },

  bottomBar: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    padding: 16,
    paddingBottom: 30,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 8,
  },
  orderBtn: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  orderBtnDisabled: { opacity: 0.7 },
  orderBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  outOfStockBtn: {
    backgroundColor: '#f3f4f6',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  outOfStockText: { color: '#9ca3af', fontWeight: 'bold', fontSize: 16 },
});
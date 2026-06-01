import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, RefreshControl, TouchableOpacity, Image
} from 'react-native';
import axios from 'axios';
import { API_URL } from '@/constants/api';
import { Colors } from '@/constants/colors';
import { ShoppingBag, Clock, Package, Truck, CheckCircle, ChevronLeft, Search } from 'lucide-react-native';
import { router } from 'expo-router';

interface OrderUpdate {
  status: string;
}

interface Product {
  id: number;
  nama_barang: string;
  harga: number;
  gambar: string | null;
}

interface Transaction {
  id: number;
  product: Product;
  jumlah: number;
  total_harga: number;
  jenis_pembayaran: string;
  status_pembayaran: string;
  orderUpdate: OrderUpdate | null;
  created_at: string;
}

const STATUS_FILTERS = ['Semua', 'Proses', 'Packing', 'Pengantaran', 'Selesai'];

export default function TransactionsScreen() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeFilter, setActiveFilter] = useState('Semua');

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(`${API_URL}/transactions`);
      setTransactions(res.data.data.data);
    } catch (error) {
      console.log('Error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchTransactions();
  }, []);

  const formatPrice = (price: number) =>
    'Rp ' + price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Proses': return { bg: '#f3f4f6', text: '#6b7280' };
      case 'Packing': return { bg: '#fef3c7', text: '#f59e0b' };
      case 'Pengantaran': return { bg: '#dbeafe', text: '#3b82f6' };
      case 'Selesai': return { bg: '#dcfce7', text: Colors.primary };
      default: return { bg: '#f3f4f6', text: '#6b7280' };
    }
  };

  const filteredTransactions = transactions.filter(t => {
    if (activeFilter === 'Semua') return true;
    return (t.orderUpdate?.status ?? 'Proses') === activeFilter;
  });

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const status = item.orderUpdate?.status ?? 'Proses';
    const statusColor = getStatusColor(status);

    return (
      <View style={styles.card}>

        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <ShoppingBag size={14} color={Colors.primary} />
            <Text style={styles.storeName}>Takapedia</Text>
            <Text style={styles.cardDate}>
              {new Date(item.created_at).toLocaleDateString('id-ID', {
                day: 'numeric', month: 'short', year: 'numeric'
              })}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor.bg }]}>
            <Text style={[styles.statusText, { color: statusColor.text }]}>{status}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Produk */}
        <View style={styles.productRow}>
          <View style={styles.productImageBox}>
            {item.product.gambar ? (
              <Image
                source={{ uri: `http://192.168.1.10:8000/storage/${item.product.gambar}` }}
                style={styles.productImage}
                resizeMode="cover"
              />
            ) : (
              <Package size={24} color="#d1d5db" />
            )}
          </View>
          <View style={styles.productInfo}>
            <Text style={styles.productName} numberOfLines={2}>
              {item.product.nama_barang}
            </Text>
            <Text style={styles.productQty}>{item.jumlah} barang</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Footer */}
        <View style={styles.cardFooter}>
          <View>
            <Text style={styles.totalLabel}>Total Belanja:</Text>
            <Text style={styles.totalPrice}>{formatPrice(item.total_harga)}</Text>
            <Text style={styles.paymentMethod}>{item.jenis_pembayaran}</Text>
          </View>
          <TouchableOpacity
            style={styles.beliLagiBtn}
            onPress={() => router.push(`/product/${item.product.id}`)}
          >
            <Text style={styles.beliLagiText}>Beli Lagi</Text>
          </TouchableOpacity>
        </View>

      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Memuat pesanan...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daftar Transaksi</Text>
        <TouchableOpacity style={styles.searchBtn}>
          <Search size={20} color="#374151" />
        </TouchableOpacity>
      </View>

      {/* Filter Tabs */}
      <View style={styles.filterWrapper}>
        <FlatList
          data={STATUS_FILTERS}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.filterList}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.filterTab, activeFilter === item && styles.filterTabActive]}
              onPress={() => setActiveFilter(item)}
            >
              <Text style={[styles.filterText, activeFilter === item && styles.filterTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* List */}
      <FlatList
        data={filteredTransactions}
        renderItem={renderTransaction}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[Colors.primary]} />
        }
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <ShoppingBag size={60} color="#d1d5db" />
            <Text style={styles.emptyTitle}>Belum ada pesanan</Text>
            <Text style={styles.emptySubtitle}>Yuk mulai belanja di Takapedia!</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 12, color: Colors.primary, fontSize: 14 },

  // Header
  header: {
    backgroundColor: '#fff',
    paddingTop: 60,
    paddingBottom: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  searchBtn: { padding: 4 },

  // Filter
  filterWrapper: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  filterList: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  filterTab: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#fff',
  },
  filterTabActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: { fontSize: 12, color: '#6b7280', fontWeight: '500' },
  filterTextActive: { color: '#fff', fontWeight: '600' },

  // List
  listContent: { padding: 12, paddingBottom: 30 },

  // Card
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  cardHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  storeName: { fontSize: 13, fontWeight: '600', color: '#374151' },
  cardDate: { fontSize: 11, color: '#9ca3af' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  statusText: { fontSize: 11, fontWeight: '700' },
  divider: { height: 1, backgroundColor: '#f3f4f6' },

  // Produk
  productRow: { flexDirection: 'row', padding: 12, gap: 10, alignItems: 'center' },
  productImageBox: {
    width: 60,
    height: 60,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  productImage: { width: '100%', height: '100%' },
  productInfo: { flex: 1 },
  productName: { fontSize: 13, fontWeight: '500', color: '#374151', lineHeight: 18 },
  productQty: { fontSize: 11, color: '#9ca3af', marginTop: 4 },

  // Footer
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  totalLabel: { fontSize: 11, color: '#9ca3af' },
  totalPrice: { fontSize: 15, fontWeight: 'bold', color: '#111827', marginTop: 2 },
  paymentMethod: { fontSize: 10, color: '#9ca3af', marginTop: 2 },
  beliLagiBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 20,
  },
  beliLagiText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },

  // Empty
  emptyContainer: { alignItems: 'center', paddingTop: 80 },
  emptyTitle: { fontSize: 16, fontWeight: 'bold', color: '#374151', marginTop: 16 },
  emptySubtitle: { fontSize: 13, color: '#9ca3af', marginTop: 4 },
});
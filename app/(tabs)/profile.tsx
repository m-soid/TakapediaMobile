import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { Colors } from '@/constants/colors';
import {
  Mail, Phone, MapPin,
  ChevronRight, LogOut, ShoppingBag,
  Package, Clock
} from 'lucide-react-native';

export default function ProfileScreen() {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Keluar',
      'Yakin ingin keluar dari akun?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Keluar',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/(auth)/login');
          }
        }
      ]
    );
  };

  const infoProfil = [
    { label: 'Nama', value: user?.name ?? '-' },
    { label: 'Role', value: user?.role === 'pembeli' ? 'Pembeli' : 'Admin' },
  ];

  const infoPribadi = [
    { label: 'Email', value: user?.email ?? '-', icon: Mail },
    { label: 'Nomor HP', value: user?.no_hp ?? 'Belum diisi', icon: Phone },
    { label: 'Alamat', value: user?.alamat ?? 'Belum diisi', icon: MapPin },
  ];

  return (
    <View style={styles.container}>

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profil Saya</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0).toUpperCase()}
            </Text>
          </View>
          <Text style={styles.avatarName}>{user?.name}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user?.role === 'pembeli' ? 'Pembeli' : 'Admin'}</Text>
          </View>
        </View>

        {/* Info Profil */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Info Profil</Text>
          {infoProfil.map((item, i) => (
            <View key={i} style={[styles.row, i < infoProfil.length - 1 && styles.rowBorder]}>
              <Text style={styles.rowLabel}>{item.label}</Text>
              <View style={styles.rowRight}>
                <Text style={styles.rowValue} numberOfLines={1}>{item.value}</Text>
                <ChevronRight size={16} color="#d1d5db" />
              </View>
            </View>
          ))}
        </View>

        {/* Info Pribadi */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Info Pribadi</Text>
          {infoPribadi.map((item, i) => {
            const IconComponent = item.icon;
            return (
              <View key={i} style={[styles.row, i < infoPribadi.length - 1 && styles.rowBorder]}>
                <Text style={styles.rowLabel}>{item.label}</Text>
                <View style={styles.rowRight}>
                  <IconComponent size={14} color="#9ca3af" />
                  <Text style={[
                    styles.rowValue,
                    item.value === 'Belum diisi' ? styles.rowEmpty : null
                  ]} numberOfLines={1}>
                    {item.value}
                  </Text>
                  <ChevronRight size={16} color="#d1d5db" />
                </View>
              </View>
            );
          })}
        </View>

        {/* Statistik */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Statistik Belanja</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <ShoppingBag size={22} color={Colors.primary} />
              <Text style={styles.statNumber}>-</Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Package size={22} color="#3b82f6" />
              <Text style={styles.statNumber}>-</Text>
              <Text style={styles.statLabel}>Proses</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Clock size={22} color="#f59e0b" />
              <Text style={styles.statNumber}>-</Text>
              <Text style={styles.statLabel}>Selesai</Text>
            </View>
          </View>
        </View>

        {/* Logout */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
          <LogOut size={18} color="#ef4444" />
          <Text style={styles.logoutText}>Keluar dari Akun</Text>
        </TouchableOpacity>

        <View style={{ height: 30 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },

  header: {
    backgroundColor: '#fff',
    paddingTop: 50,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },

  avatarSection: {
    backgroundColor: '#fff',
    alignItems: 'center',
    paddingVertical: 24,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    marginBottom: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  avatarText: { fontSize: 36, fontWeight: 'bold', color: '#fff' },
  avatarName: { fontSize: 18, fontWeight: 'bold', color: '#111827', marginBottom: 6 },
  roleBadge: {
    backgroundColor: '#e8f9e9',
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 20,
  },
  roleText: { fontSize: 12, color: Colors.primary, fontWeight: '600' },

  section: {
    backgroundColor: '#fff',
    marginBottom: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 4,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },

  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
  },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  rowLabel: { fontSize: 13, color: '#6b7280', width: 110 },
  rowRight: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 6 },
  rowValue: { fontSize: 13, color: '#111827', fontWeight: '500', flexShrink: 1, textAlign: 'right' },
  rowEmpty: { color: '#9ca3af', fontWeight: '400' },

  statsRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  statItem: { flex: 1, alignItems: 'center', gap: 6 },
  statNumber: { fontSize: 20, fontWeight: 'bold', color: '#111827' },
  statLabel: { fontSize: 11, color: '#9ca3af' },
  statDivider: { width: 1, height: 50, backgroundColor: '#f3f4f6' },

  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#fff',
    marginBottom: 12,
    padding: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#fee2e2',
  },
  logoutText: { fontSize: 14, fontWeight: 'bold', color: '#ef4444' },
});
import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, FlatList, RefreshControl, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { LogOut, Plus, RefreshCw, Layers } from 'lucide-react-native';
import { BrutalColors } from '@/constants/colors';
import { BrutalText } from '@/components/BrutalText';
import { BrutalPressable } from '@/components/BrutalPressable';
import { BrutalCard } from '@/components/BrutalCard';
import { BrutalBadge } from '@/components/BrutalBadge';
import { MathematicalPluses } from '@/components/BackgroundPatterns';
import { apiClient } from '@/hooks/useApi';
import { useAuthStore } from '@/store/authStore';
import type { Order } from '@/types/domain';
import { getOrderLineName, getOrderTimestamp, getOrderTotal } from '@/utils/domain';

export default function WaiterDashboard() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchOrders = useCallback(async (showIndicator = true) => {
    if (showIndicator) setLoading(true);
    setErrorMsg(null);
    try {
      const response = await apiClient.get('/api/commandes');
      if (response.data && response.data.donnees) {
        const activeOrders = response.data.donnees.filter((order: Order) => order.statut !== 'servie');
        const sorted = activeOrders.sort((a: Order, b: Order) => {
          return new Date(getOrderTimestamp(b) ?? 0).getTime() - new Date(getOrderTimestamp(a) ?? 0).getTime();
        });
        setOrders(sorted);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Erreur lors du chargement des commandes.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders(false);
  };

  const handleLogout = () => {
    logout();
    router.replace('/login');
  };

  const getStatusColor = (status: Order['statut']) => {
    switch (status) {
      case 'pret':
        return BrutalColors.accentGreen;
      case 'en_preparation':
        return BrutalColors.accentOrange;
      case 'en_attente':
        return BrutalColors.accentYellow;
      case 'servie':
      default:
        return '#DDDDDD';
    }
  };

  const getStatusLabel = (status: Order['statut']) => {
    switch (status) {
      case 'pret':
        return 'Prêt';
      case 'en_preparation':
        return 'En prép';
      case 'en_attente':
        return 'En attente';
      case 'servie':
        return 'Servie';
      default:
        return status;
    }
  };

  const renderOrderItem = ({ item }: { item: Order }) => {
    const isReady = item.statut === 'pret';
    const totalItemsCount = item.lignes.reduce((sum, line) => sum + line.quantite, 0);
    const orderTime = getOrderTimestamp(item);

    return (
      <BrutalPressable
        onPress={() => router.push(`/waiter/order/${item._id}`)}
        backgroundColor={isReady ? BrutalColors.mintGreen : BrutalColors.white}
        style={styles.orderCard}
      >
        <View style={styles.orderHeader}>
          <View style={styles.tableBadgeContainer}>
            <View style={styles.tableCircle}>
              <BrutalText variant="h2" align="center" style={styles.tableCircleText}>
                {item.numeroTable}
              </BrutalText>
            </View>
            <View>
              <BrutalText variant="bold">Table {item.numeroTable}</BrutalText>
              <BrutalText variant="mono" color="#666666" style={{ fontSize: 10 }}>
                {orderTime ? new Date(orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
              </BrutalText>
            </View>
          </View>

          <BrutalBadge
            text={getStatusLabel(item.statut)}
            backgroundColor={getStatusColor(item.statut)}
          />
        </View>

        <View style={styles.divider} />

        {/* Short items summary */}
        <View style={styles.orderBody}>
          <BrutalText variant="body" color="#333333">
            {item.lignes.map((line) => `${line.quantite}x ${getOrderLineName(line)}`).join(', ')}
          </BrutalText>
        </View>

        <View style={styles.orderFooter}>
          <BrutalText variant="mono" color="#444444" style={{ fontSize: 11 }}>
            {totalItemsCount} article(s)
          </BrutalText>
          <BrutalText variant="bold" style={styles.priceText}>
            {getOrderTotal(item).toFixed(2)} EUR
          </BrutalText>
        </View>
      </BrutalPressable>
    );
  };

  return (
    <View style={styles.container}>
      <MathematicalPluses />

      {/* Waiter Info Header */}
      <View style={styles.welcomeContainer}>
        <BrutalCard backgroundColor={BrutalColors.accentBlue} style={styles.welcomeCard} contentStyle={styles.welcomeContent}>
          <View style={styles.welcomeTextSection}>
            <BrutalText variant="h2" color={BrutalColors.inkBlack}>
              Salut, {user?.nom || 'Serveur'} !
            </BrutalText>
            <BrutalText variant="mono" color={BrutalColors.inkBlack} style={{ fontSize: 11 }}>
              Rôle : SERVEUR DE SALLE
            </BrutalText>
          </View>
          <BrutalPressable
            onPress={handleLogout}
            backgroundColor={BrutalColors.accentPink}
            shadowOffset={2}
            style={styles.logoutBtn}
            contentStyle={styles.logoutContent}
          >
            <LogOut size={16} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
          </BrutalPressable>
        </BrutalCard>
      </View>

      {/* Body List */}
      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <BrutalText variant="h2" style={styles.sectionTitle}>
            TABLES ACTIVES
          </BrutalText>
          <BrutalPressable
            onPress={() => fetchOrders(true)}
            backgroundColor={BrutalColors.accentYellow}
            shadowOffset={2}
            style={styles.refreshBtn}
            contentStyle={styles.refreshBtnContent}
          >
            <RefreshCw size={14} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
          </BrutalPressable>
        </View>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={BrutalColors.inkBlack} />
          </View>
        ) : errorMsg ? (
          <BrutalCard backgroundColor={BrutalColors.accentOrange} style={styles.errorCard}>
            <BrutalText variant="bold" color={BrutalColors.white}>
              ⚠️ {errorMsg}
            </BrutalText>
          </BrutalCard>
        ) : orders.length === 0 ? (
          <View style={styles.emptyState}>
            <BrutalCard backgroundColor={BrutalColors.white} style={styles.emptyCard}>
              <Layers size={36} stroke={BrutalColors.inkBlack} strokeWidth={2.5} style={styles.emptyIcon} />
              <BrutalText variant="h3" align="center" style={styles.emptyTitle}>
                Aucune commande
              </BrutalText>
              <BrutalText variant="body" align="center" color="#666666">
                Toutes les tables sont servies ! Lancez une nouvelle commande avec le bouton rose.
              </BrutalText>
            </BrutalCard>
          </View>
        ) : (
          <FlatList
            data={orders}
            renderItem={renderOrderItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContainer}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[BrutalColors.inkBlack]}
                tintColor={BrutalColors.inkBlack}
              />
            }
          />
        )}
      </View>

      {/* Floating Action Button */}
      <View style={styles.fabContainer}>
        <BrutalPressable
          onPress={() => router.push('/waiter/new-order')}
          backgroundColor={BrutalColors.accentPink}
          borderRadius={9999}
          shadowOffset={4}
          style={styles.fab}
          contentStyle={styles.fabContent}
        >
          <View style={styles.fabInner}>
            <Plus size={24} stroke={BrutalColors.inkBlack} strokeWidth={3} />
            <BrutalText variant="bold" style={styles.fabText}>NOUVELLE</BrutalText>
          </View>
        </BrutalPressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrutalColors.canvasLight,
  },
  welcomeContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  welcomeCard: {
    width: '100%',
  },
  welcomeContent: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeTextSection: {
    flex: 1,
  },
  logoutBtn: {
    marginLeft: 12,
  },
  logoutContent: {
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    textTransform: 'uppercase',
  },
  refreshBtn: {},
  refreshBtnContent: {
    padding: 8,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: 100, // Space for FAB
  },
  orderCard: {
    marginBottom: 16,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tableBadgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tableCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2.5,
    borderColor: BrutalColors.inkBlack,
    backgroundColor: BrutalColors.accentYellow,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableCircleText: {
    fontSize: 18,
    fontWeight: '800',
  },
  divider: {
    height: 2.5,
    backgroundColor: BrutalColors.inkBlack,
    marginVertical: 12,
  },
  orderBody: {
    marginBottom: 12,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 16,
  },
  errorCard: {
    marginVertical: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 80,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
  },
  emptyIcon: {
    marginBottom: 12,
  },
  emptyTitle: {
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    zIndex: 99,
  },
  fab: {},
  fabContent: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 9999,
  },
  fabInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fabText: {
    fontSize: 14,
    textTransform: 'uppercase',
  }
});

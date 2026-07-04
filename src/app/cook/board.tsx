import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, FlatList, RefreshControl, ActivityIndicator, Pressable } from 'react-native';
import { RefreshCw, Play, Check, Flame } from 'lucide-react-native';
import { BrutalColors } from '@/constants/colors';
import { BrutalText } from '@/components/BrutalText';
import { BrutalPressable } from '@/components/BrutalPressable';
import { BrutalCard } from '@/components/BrutalCard';
import { BrutalBadge } from '@/components/BrutalBadge';
import { MathematicalPluses } from '@/components/BackgroundPatterns';
import { apiClient } from '@/hooks/useApi';
import type { Order, OrderLine } from '@/types/domain';
import { getOrderLineName, getOrderTimestamp } from '@/utils/domain';

export default function KitchenBoard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchKitchenOrders = useCallback(async (showIndicator = true) => {
    if (showIndicator) setLoading(true);
    setErrorMsg(null);
    try {
      const response = await apiClient.get('/api/cuisine/commandes');
      if (response.data && response.data.donnees) {
        // Filter out served orders, show active kitchen orders
        const active = response.data.donnees.filter(
          (o: Order) => o.statut !== 'servie'
        );
        // Sort: pending/preparation first, then oldest first
        active.sort((a: Order, b: Order) => {
          if (a.statut === 'en_attente' && b.statut !== 'en_attente') return -1;
          if (a.statut !== 'en_attente' && b.statut === 'en_attente') return 1;
          return new Date(getOrderTimestamp(a) ?? 0).getTime() - new Date(getOrderTimestamp(b) ?? 0).getTime();
        });
        setOrders(active);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Erreur de connexion au service cuisine.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchKitchenOrders(true);

    // Auto-refresh hands-free timer (every 10 seconds)
    const interval = setInterval(() => {
      fetchKitchenOrders(false);
    }, 10000);

    return () => clearInterval(interval);
  }, [fetchKitchenOrders]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchKitchenOrders(false);
  };

  const handleUpdateLineStatus = async (orderId: string, lineId: string, currentStatut: OrderLine['statut']) => {
    setErrorMsg(null);
    let nextStatus: OrderLine['statut'] = 'en_preparation';
    if (currentStatut === 'en_preparation') {
      nextStatus = 'pret';
    }

    try {
      const response = await apiClient.patch(`/api/cuisine/commandes/${orderId}/lignes/${lineId}`, {
        statut: nextStatus,
      });

      if (response.data?.succes) {
        fetchKitchenOrders(false);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Erreur lors de la mise à jour de la ligne.');
    }
  };

  const handleCompleteOrder = async (orderId: string) => {
    setErrorMsg(null);
    try {
      const response = await apiClient.patch(`/api/cuisine/commandes/${orderId}/statut`, {
        statut: 'pret',
      });
      if (response.data?.succes) {
        fetchKitchenOrders(false);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Erreur lors de la validation globale de la commande.');
    }
  };

  const getLineStatusBg = (statut: OrderLine['statut']) => {
    switch (statut) {
      case 'pret':
        return BrutalColors.accentGreen;
      case 'en_preparation':
        return BrutalColors.accentOrange;
      case 'en_attente':
      default:
        return BrutalColors.accentYellow;
    }
  };

  const renderOrderCard = ({ item }: { item: Order }) => {
    const orderTime = getOrderTimestamp(item);
    const elapsedMinutes = Math.floor(
      (new Date().getTime() - new Date(orderTime ?? Date.now()).getTime()) / 60000
    );

    const isAllLinesReady = item.lignes.every((line) => line.statut === 'pret');

    return (
      <BrutalCard
        backgroundColor={item.statut === 'en_preparation' ? '#FFFFFF' : BrutalColors.white}
        style={styles.kitchenCard}
        contentStyle={styles.kitchenCardContent}
      >
        {/* Card Header */}
        <View style={styles.cardHeader}>
          <View style={styles.tableBlock}>
            <BrutalText variant="h2" align="center" style={styles.tableText}>
              {item.numeroTable}
            </BrutalText>
          </View>
          <View style={styles.metaBlock}>
            <BrutalText variant="bold">Table {item.numeroTable}</BrutalText>
            <View style={styles.timeRow}>
              <Flame size={12} stroke={BrutalColors.accentOrange} strokeWidth={3} />
              <BrutalText variant="mono" color={BrutalColors.accentOrange} style={{ fontSize: 10, fontWeight: 'bold' }}>
                DEPUIS {elapsedMinutes} MIN
              </BrutalText>
            </View>
          </View>
          <BrutalBadge
            text={item.statut === 'en_preparation' ? 'EN CUISSON' : 'REÇU'}
            backgroundColor={item.statut === 'en_preparation' ? BrutalColors.accentOrange : BrutalColors.accentYellow}
          />
        </View>

        <View style={styles.divider} />

        {/* Lines details */}
        <View style={styles.linesContainer}>
          {item.lignes.map((line) => (
            <View key={line._id} style={styles.lineRow}>
              <View style={styles.lineLeft}>
                <View style={[styles.statusDot, { backgroundColor: getLineStatusBg(line.statut) }]} />
                <View style={styles.lineInfo}>
                  <BrutalText variant="bold" style={line.statut === 'pret' ? styles.strikeText : null}>
                    {line.quantite}x {getOrderLineName(line)}
                  </BrutalText>
                  {line.notes ? (
                    <BrutalText variant="mono" color={BrutalColors.accentOrange} style={styles.notesText}>
                      📝 "{line.notes}"
                    </BrutalText>
                  ) : null}
                </View>
              </View>

              {/* Action buttons per line */}
              {line.statut !== 'pret' && (
                <BrutalPressable
                  onPress={() => line._id && handleUpdateLineStatus(item._id, line._id, line.statut)}
                  backgroundColor={line.statut === 'en_attente' ? BrutalColors.accentOrange : BrutalColors.accentGreen}
                  shadowOffset={2}
                  style={styles.lineActionBtn}
                  contentStyle={styles.lineActionContent}
                >
                  {line.statut === 'en_attente' ? (
                    <View style={styles.btnRow}>
                      <Play size={10} stroke={BrutalColors.inkBlack} strokeWidth={3} />
                      <BrutalText variant="mono" style={styles.actionText}>PRÉP</BrutalText>
                    </View>
                  ) : (
                    <View style={styles.btnRow}>
                      <Check size={10} stroke={BrutalColors.inkBlack} strokeWidth={3} />
                      <BrutalText variant="mono" style={styles.actionText}>PRÊT</BrutalText>
                    </View>
                  )}
                </BrutalPressable>
              )}
            </View>
          ))}
        </View>

        {/* Global Complete Order Button */}
        {isAllLinesReady && item.statut !== 'pret' && (
          <View style={styles.globalActionContainer}>
            <BrutalPressable
              onPress={() => handleCompleteOrder(item._id)}
              backgroundColor={BrutalColors.accentGreen}
              shadowOffset={3}
              style={styles.completeBtn}
              contentStyle={styles.completeBtnContent}
            >
              <View style={styles.completeInner}>
                <Check size={16} stroke={BrutalColors.inkBlack} strokeWidth={3} />
                <BrutalText variant="bold" style={styles.completeText}>PRÊT À ENVOYER EN SALLE</BrutalText>
              </View>
            </BrutalPressable>
          </View>
        )}
      </BrutalCard>
    );
  };

  return (
    <View style={styles.container}>
      <MathematicalPluses />

      <View style={styles.header}>
        <BrutalText variant="h2" style={styles.title}>COMMANDES EN CUISINE</BrutalText>
        <BrutalPressable
          onPress={() => fetchKitchenOrders(true)}
          backgroundColor={BrutalColors.accentYellow}
          shadowOffset={2}
          contentStyle={styles.refreshBtnContent}
        >
          <RefreshCw size={14} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
        </BrutalPressable>
      </View>

      {errorMsg && (
        <View style={styles.errorContainer}>
          <BrutalCard backgroundColor={BrutalColors.accentOrange}>
            <BrutalText variant="bold" color={BrutalColors.white}>
              ⚠️ {errorMsg}
            </BrutalText>
          </BrutalCard>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BrutalColors.inkBlack} />
        </View>
      ) : orders.length === 0 ? (
        <View style={styles.emptyCenter}>
          <BrutalCard backgroundColor={BrutalColors.white} style={styles.emptyCard}>
            <Flame size={32} stroke="#CCCCCC" strokeWidth={2.5} style={{ marginBottom: 12 }} />
            <BrutalText variant="h3" align="center">Fourneaux Calmes</BrutalText>
            <BrutalText variant="body" align="center" color="#666666" style={{ marginTop: 6 }}>
              Aucune commande à préparer actuellement. Reposez-vous ou nettoyez le comptoir !
            </BrutalText>
          </BrutalCard>
        </View>
      ) : (
        <FlatList
          data={orders}
          renderItem={renderOrderCard}
          keyExtractor={(item) => item._id}
          contentContainerStyle={styles.listContainer}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[BrutalColors.inkBlack]} />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrutalColors.canvasLight,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 2.5,
    borderColor: BrutalColors.inkBlack,
    backgroundColor: BrutalColors.white,
  },
  title: {
    fontSize: 16,
    textTransform: 'uppercase',
  },
  refreshBtnContent: {
    padding: 8,
  },
  errorContainer: {
    padding: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCenter: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 40,
  },
  kitchenCard: {
    marginBottom: 20,
  },
  kitchenCardContent: {
    padding: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tableBlock: {
    width: 44,
    height: 44,
    borderWidth: 2.5,
    borderColor: BrutalColors.inkBlack,
    backgroundColor: BrutalColors.accentYellow,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableText: {
    fontSize: 18,
    fontWeight: '800',
  },
  metaBlock: {
    flex: 1,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  divider: {
    height: 2.5,
    backgroundColor: BrutalColors.inkBlack,
    marginVertical: 12,
  },
  linesContainer: {
    gap: 12,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lineLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: BrutalColors.inkBlack,
  },
  lineInfo: {
    flex: 1,
  },
  strikeText: {
    textDecorationLine: 'line-through',
    color: '#888888',
  },
  notesText: {
    fontSize: 10,
    marginTop: 2,
  },
  lineActionBtn: {},
  lineActionContent: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  btnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  actionText: {
    fontSize: 9,
    fontWeight: 'bold',
  },
  globalActionContainer: {
    marginTop: 16,
    borderTopWidth: 2,
    borderColor: BrutalColors.inkBlack,
    paddingTop: 12,
    alignItems: 'stretch',
  },
  completeBtn: {
    width: '100%',
  },
  completeBtnContent: {
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completeInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  completeText: {
    fontSize: 12,
  },
});

import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { ChefHat, CreditCard, ChevronLeft, CheckCircle2 } from 'lucide-react-native';
import { BrutalColors } from '@/constants/colors';
import { BrutalText } from '@/components/BrutalText';
import { BrutalPressable } from '@/components/BrutalPressable';
import { BrutalCard } from '@/components/BrutalCard';
import { BrutalBadge } from '@/components/BrutalBadge';
import { MathematicalPluses } from '@/components/BackgroundPatterns';
import { apiClient } from '@/hooks/useApi';
import type { Addition, Order, OrderLine } from '@/types/domain';
import { getOrderLineName, getOrderTimestamp, normalizeAddition } from '@/utils/domain';

export default function OrderDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();

  const [order, setOrder] = useState<Order | null>(null);
  const [addition, setAddition] = useState<Addition | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchOrderDetails = useCallback(async (showIndicator = true) => {
    if (showIndicator) setLoading(true);
    setErrorMsg(null);
    try {
      const [orderRes, additionRes] = await Promise.allSettled([
        apiClient.get(`/api/commandes/${id}`),
        apiClient.get(`/api/commandes/${id}/addition`),
      ]);

      if (orderRes.status === 'fulfilled' && orderRes.value.data?.donnees) {
        setOrder(orderRes.value.data.donnees);
      } else {
        setErrorMsg('Commande non trouvee.');
      }

      if (additionRes.status === 'fulfilled' && additionRes.value.data?.donnees) {
        setAddition(normalizeAddition(additionRes.value.data.donnees));
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Une erreur inattendue est survenue.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrderDetails();
  }, [fetchOrderDetails]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrderDetails(false);
  };

  const handleMarkServed = async () => {
    if (!order) return;
    setUpdating(true);
    setErrorMsg(null);
    try {
      const response = await apiClient.patch(`/api/commandes/${id}/statut`, {
        statut: 'servie',
      });
      if (response.data?.succes) {
        // Reload details
        fetchOrderDetails(true);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Impossible de mettre à jour le statut.');
    } finally {
      setUpdating(false);
    }
  };

  const getLineStatusColor = (statut: OrderLine['statut']) => {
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

  const getLineStatusLabel = (statut: OrderLine['statut']) => {
    switch (statut) {
      case 'pret':
        return 'PRÊT';
      case 'en_preparation':
        return 'EN PRÉP';
      case 'en_attente':
      default:
        return 'ATTENTE';
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={BrutalColors.inkBlack} />
      </View>
    );
  }

  if (errorMsg && !order) {
    return (
      <View style={styles.errorCenter}>
        <BrutalCard backgroundColor={BrutalColors.accentOrange} style={styles.errorCard}>
          <BrutalText variant="bold" color={BrutalColors.white}>
            ⚠️ {errorMsg}
          </BrutalText>
        </BrutalCard>
        <BrutalPressable onPress={() => router.back()} backgroundColor={BrutalColors.white} style={styles.backBtn}>
          <BrutalText variant="bold">RETOUR</BrutalText>
        </BrutalPressable>
      </View>
    );
  }

  if (!order) return null;

  const allItemsReady = order.lignes.every((line) => line.statut === 'pret');
  const isServed = order.statut === 'servie';
  const orderTime = getOrderTimestamp(order);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[BrutalColors.inkBlack]} />
      }
    >
      <MathematicalPluses />

      {/* Header Info */}
      <View style={styles.headerRow}>
        <View style={styles.tableBlock}>
          <BrutalText variant="h1" align="center" style={styles.tableText}>
            T{order.numeroTable}
          </BrutalText>
        </View>
        <View style={styles.headerMeta}>
          <BrutalText variant="h2">Table {order.numeroTable}</BrutalText>
          <BrutalText variant="mono" color="#666666" style={{ fontSize: 11 }}>
            N° : {order._id.substring(order._id.length - 8).toUpperCase()}
          </BrutalText>
          <BrutalText variant="mono" color="#666666" style={{ fontSize: 11 }}>
            Lancee a : {orderTime ? new Date(orderTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
          </BrutalText>
        </View>
        <BrutalBadge
          text={order.statut.toUpperCase()}
          backgroundColor={
            order.statut === 'pret'
              ? BrutalColors.accentGreen
              : order.statut === 'en_preparation'
              ? BrutalColors.accentOrange
              : order.statut === 'en_attente'
              ? BrutalColors.accentYellow
              : '#CCCCCC'
          }
        />
      </View>

      {errorMsg && (
        <BrutalCard backgroundColor={BrutalColors.accentOrange} style={styles.miniErrorCard}>
          <BrutalText variant="bold" color={BrutalColors.white}>
            ⚠️ {errorMsg}
          </BrutalText>
        </BrutalCard>
      )}

      {/* Kitchen items breakdown */}
      <View style={styles.section}>
        <View style={styles.sectionTitleRow}>
          <ChefHat size={18} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
          <BrutalText variant="h3" style={styles.sectionTitle}>
            PLATS EN PRÉPARATION
          </BrutalText>
        </View>

        <View style={styles.linesList}>
          {order.lignes.map((line, index) => (
            <BrutalCard key={index} backgroundColor={BrutalColors.white} style={styles.lineCard} contentStyle={styles.lineContent}>
              <View style={styles.lineRow}>
                <View style={styles.lineInfo}>
                  <BrutalText variant="bold">
                    {line.quantite}x {getOrderLineName(line)}
                  </BrutalText>
                  {line.notes ? (
                    <BrutalText variant="mono" color={BrutalColors.accentOrange} style={styles.lineNotes}>
                      📝 Notes : "{line.notes}"
                    </BrutalText>
                  ) : null}
                </View>

                <BrutalBadge
                  text={getLineStatusLabel(line.statut)}
                  backgroundColor={getLineStatusColor(line.statut)}
                />
              </View>
            </BrutalCard>
          ))}
        </View>
      </View>

      {/* Addition / Receipt Block */}
      {addition && (
        <View style={styles.section}>
          <View style={styles.sectionTitleRow}>
            <CreditCard size={18} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
            <BrutalText variant="h3" style={styles.sectionTitle}>
              L'ADDITION
            </BrutalText>
          </View>

          <BrutalCard backgroundColor={BrutalColors.white} style={styles.billCard} contentStyle={styles.billContent}>
            {addition.lignes.map((detail, idx) => (
              <View key={idx} style={styles.billRow}>
                <BrutalText variant="body" style={styles.billItemName}>
                  {detail.quantite}x {detail.nom}
                </BrutalText>
                <BrutalText variant="mono" style={styles.billItemPrice}>
                  {detail.sousTotal.toFixed(2)} EUR
                </BrutalText>
              </View>
            ))}

            <View style={styles.billDivider} />

            <View style={styles.billTotalRow}>
              <BrutalText variant="h3">TOTAL TTC</BrutalText>
              <BrutalText variant="h2" color={BrutalColors.accentOrange}>
                {addition.total.toFixed(2)} EUR
              </BrutalText>
            </View>
          </BrutalCard>
        </View>
      )}

      {/* Server Action Area */}
      <View style={styles.actionsArea}>
        {!isServed ? (
          <BrutalPressable
            onPress={handleMarkServed}
            backgroundColor={allItemsReady ? BrutalColors.accentGreen : '#EAEAE6'}
            shadowOffset={allItemsReady ? 4 : 0}
            disabled={updating || isServed}
            style={styles.serveBtn}
            contentStyle={styles.serveBtnContent}
          >
            {updating ? (
              <ActivityIndicator color={BrutalColors.inkBlack} />
            ) : (
              <View style={styles.btnInner}>
                <CheckCircle2 size={20} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
                <BrutalText variant="h3" align="center">
                  {allItemsReady ? 'MARQUER COMME SERVIE' : 'EN ATTENTE DE LA CUISINE'}
                </BrutalText>
              </View>
            )}
          </BrutalPressable>
        ) : (
          <BrutalCard backgroundColor="#E2FBE9" style={styles.servedNotice} contentStyle={styles.servedNoticeContent}>
            <BrutalText variant="bold" color={BrutalColors.accentGreen} align="center" style={{ fontSize: 16 }}>
              ✓ COMMANDE SERVIE & TERMINÉE
            </BrutalText>
          </BrutalCard>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrutalColors.canvasLight,
  },
  scrollContainer: {
    padding: 16,
    paddingBottom: 60,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: BrutalColors.canvasLight,
  },
  errorCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: BrutalColors.canvasLight,
  },
  errorCard: {
    marginBottom: 20,
  },
  miniErrorCard: {
    marginBottom: 16,
  },
  backBtn: {},
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  tableBlock: {
    width: 60,
    height: 60,
    borderWidth: 3,
    borderColor: BrutalColors.inkBlack,
    backgroundColor: BrutalColors.accentYellow,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tableText: {
    fontSize: 24,
    fontWeight: '800',
  },
  headerMeta: {
    flex: 1,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    textTransform: 'uppercase',
  },
  linesList: {
    gap: 10,
  },
  lineCard: {
    width: '100%',
  },
  lineContent: {
    padding: 10,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  lineInfo: {
    flex: 1,
    paddingRight: 8,
  },
  lineNotes: {
    fontSize: 11,
    marginTop: 4,
  },
  billCard: {
    width: '100%',
  },
  billContent: {
    padding: 12,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  billItemName: {
    color: '#333333',
  },
  billItemPrice: {
    color: '#444444',
  },
  billDivider: {
    height: 2,
    backgroundColor: BrutalColors.inkBlack,
    marginVertical: 10,
    borderStyle: 'dashed',
  },
  billTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionsArea: {
    marginTop: 10,
  },
  serveBtn: {
    width: '100%',
  },
  serveBtnContent: {
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  servedNotice: {
    width: '100%',
  },
  servedNoticeContent: {
    paddingVertical: 16,
  },
});

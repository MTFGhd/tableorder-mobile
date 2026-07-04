import React, { useState, useEffect } from 'react';
import { StyleSheet, View, FlatList, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { ShoppingCart, ArrowLeft, Plus, Minus, Trash2, Check } from 'lucide-react-native';
import { BrutalColors } from '@/constants/colors';
import { BrutalText } from '@/components/BrutalText';
import { BrutalPressable } from '@/components/BrutalPressable';
import { BrutalCard } from '@/components/BrutalCard';
import { BrutalInput } from '@/components/BrutalInput';
import { BrutalBadge } from '@/components/BrutalBadge';
import { MathematicalPluses } from '@/components/BackgroundPatterns';
import { apiClient } from '@/hooks/useApi';
import { useCartStore } from '@/store/cartStore';
import type { Category, MenuItem } from '@/types/domain';
import { getCategoryId, sortByName } from '@/utils/domain';

export default function NewOrderScreen() {
  const router = useRouter();
  const { items: cartItems, tableNumber, setTableNumber, addItem, updateQuantity, updateNotes, clearCart } = useCartStore();

  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Drawer visibility
  const [isCartVisible, setIsCartVisible] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setErrorMsg(null);
      try {
        const [catsRes, menuRes] = await Promise.all([
          apiClient.get('/api/categories'),
          apiClient.get('/api/menu'),
        ]);

        if (catsRes.data?.donnees) {
          const sortedCategories = sortByName(catsRes.data.donnees);
          setCategories(sortedCategories);
          if (sortedCategories.length > 0) {
            setSelectedCategoryId(sortedCategories[0]._id);
          }
        }
        if (menuRes.data?.donnees) {
          // Only show available dishes
          const available = menuRes.data.donnees.filter((item: MenuItem) => item.disponible);
          setMenuItems(available);
        }
      } catch (err: any) {
        console.error(err);
        setErrorMsg('Impossible de charger le menu. Veuillez vérifier la connexion.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handlePlaceOrder = async () => {
    if (!tableNumber) {
      setErrorMsg('Veuillez renseigner un numéro de table.');
      setIsCartVisible(false);
      return;
    }
    if (cartItems.length === 0) {
      setErrorMsg('Votre panier est vide.');
      setIsCartVisible(false);
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    const orderPayload = {
      numeroTable: Number(tableNumber),
      lignes: cartItems.map((item) => ({
        platId: item.platId,
        quantite: item.quantite,
        notes: item.notes,
      })),
    };

    try {
      const response = await apiClient.post('/api/commandes', orderPayload);
      if (response.data?.succes) {
        clearCart();
        setIsCartVisible(false);
        router.replace('/waiter/dashboard');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Erreur lors de l\'envoi de la commande.');
    } finally {
      setSubmitting(false);
    }
  };

  const getFilteredItems = () => {
    if (!selectedCategoryId) return menuItems;
    return menuItems.filter((item) => getCategoryId(item.categorie) === selectedCategoryId);
  };

  const totalCost = cartItems.reduce((sum, item) => sum + item.prix * item.quantite, 0);
  const totalCount = cartItems.reduce((sum, item) => sum + item.quantite, 0);

  const getItemQuantityInCart = (platId: string) => {
    const item = cartItems.find((ci) => ci.platId === platId);
    return item ? item.quantite : 0;
  };

  const renderMenuItem = ({ item }: { item: MenuItem }) => {
    const qty = getItemQuantityInCart(item._id);
    
    return (
      <BrutalCard backgroundColor={BrutalColors.white} style={styles.menuItemCard} contentStyle={styles.menuItemContent}>
        <View style={styles.menuItemInfo}>
          <BrutalText variant="h3">{item.nom}</BrutalText>
          {item.description && (
            <BrutalText variant="body" color="#666666" style={styles.itemDesc} numberOfLines={2}>
              {item.description}
            </BrutalText>
          )}
          <BrutalText variant="bold" color={BrutalColors.accentOrange} style={styles.itemPrice}>
            {item.prix.toFixed(2)} €
          </BrutalText>
        </View>

        <View style={styles.actionContainer}>
          {qty > 0 ? (
            <View style={styles.qtyContainer}>
              <BrutalPressable
                onPress={() => updateQuantity(item._id, qty - 1)}
                backgroundColor={BrutalColors.accentPink}
                shadowOffset={1.5}
                style={styles.qtyBtn}
                contentStyle={styles.qtyBtnContent}
              >
                <Minus size={12} stroke={BrutalColors.inkBlack} strokeWidth={3} />
              </BrutalPressable>
              
              <BrutalText variant="bold" style={styles.qtyText}>
                {qty}
              </BrutalText>
              
              <BrutalPressable
                onPress={() => updateQuantity(item._id, qty + 1)}
                backgroundColor={BrutalColors.accentGreen}
                shadowOffset={1.5}
                style={styles.qtyBtn}
                contentStyle={styles.qtyBtnContent}
              >
                <Plus size={12} stroke={BrutalColors.inkBlack} strokeWidth={3} />
              </BrutalPressable>
            </View>
          ) : (
            <BrutalPressable
              onPress={() => addItem(item._id, item.nom, item.prix)}
              backgroundColor={BrutalColors.accentYellow}
              shadowOffset={2}
              contentStyle={styles.addBtnContent}
            >
              <BrutalText variant="mono" style={{ fontSize: 10, fontWeight: 'bold' }}>
                + AJOUTER
              </BrutalText>
            </BrutalPressable>
          )}
        </View>
      </BrutalCard>
    );
  };

  return (
    <View style={styles.container}>
      <MathematicalPluses />

      {/* Table Selection Banner */}
      <View style={styles.tableSelector}>
        <BrutalInput
          label="Numéro de la Table"
          placeholder="Ex: 5"
          keyboardType="number-pad"
          value={tableNumber ? tableNumber.toString() : ''}
          onChangeText={(text) => {
            const num = text.replace(/[^0-9]/g, '');
            setTableNumber(num ? Number(num) : null);
          }}
          containerStyle={styles.tableInputContainer}
          backgroundColor={BrutalColors.white}
          shadowOffset={2}
        />
      </View>

      {errorMsg && (
        <View style={styles.errorPadding}>
          <BrutalCard backgroundColor={BrutalColors.accentOrange} style={styles.errorCard}>
            <BrutalText variant="bold" color={BrutalColors.white}>
              ⚠️ {errorMsg}
            </BrutalText>
          </BrutalCard>
        </View>
      )}

      {/* Categories Row */}
      <View style={styles.categoriesContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoriesScroll}>
          {categories.map((cat) => {
            const isSelected = selectedCategoryId === cat._id;
            return (
              <BrutalPressable
                key={cat._id}
                onPress={() => setSelectedCategoryId(cat._id)}
                backgroundColor={isSelected ? BrutalColors.accentYellow : BrutalColors.white}
                shadowOffset={2}
                style={styles.categoryChip}
                contentStyle={styles.categoryChipContent}
              >
                <BrutalText variant="bold" style={styles.categoryChipText}>
                  {cat.nom.toUpperCase()}
                </BrutalText>
              </BrutalPressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Dishes List */}
      <View style={styles.listWrapper}>
        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={BrutalColors.inkBlack} />
          </View>
        ) : getFilteredItems().length === 0 ? (
          <View style={styles.center}>
            <BrutalText variant="mono" color="#666666">
              Aucun plat dans cette catégorie.
            </BrutalText>
          </View>
        ) : (
          <FlatList
            data={getFilteredItems()}
            renderItem={renderMenuItem}
            keyExtractor={(item) => item._id}
            contentContainerStyle={styles.listContainer}
          />
        )}
      </View>

      {/* Bottom Cart Bar */}
      {cartItems.length > 0 && (
        <View style={styles.cartBarContainer}>
          <BrutalPressable
            onPress={() => setIsCartVisible(true)}
            backgroundColor={BrutalColors.accentPink}
            shadowOffset={4}
            style={styles.cartBar}
            contentStyle={styles.cartBarContent}
          >
            <View style={styles.cartBarInner}>
              <View style={styles.cartBarLeft}>
                <ShoppingCart size={18} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
                <BrutalText variant="bold" style={styles.cartBarTitle}>
                  VOIR LA COMMANDE ({totalCount})
                </BrutalText>
              </View>
              <BrutalText variant="h3">
                {totalCost.toFixed(2)} €
              </BrutalText>
            </View>
          </BrutalPressable>
        </View>
      )}

      {/* Cart Summary Modal / Drawer */}
      <Modal
        visible={isCartVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsCartVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <BrutalPressable
                onPress={() => setIsCartVisible(false)}
                backgroundColor={BrutalColors.white}
                shadowOffset={2}
                style={styles.closeBtn}
                contentStyle={styles.closeBtnContent}
              >
                <ArrowLeft size={16} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
              </BrutalPressable>
              
              <BrutalText variant="h2">PANIER TABLE {tableNumber}</BrutalText>
              
              <BrutalPressable
                onPress={clearCart}
                backgroundColor={BrutalColors.accentPink}
                shadowOffset={2}
                style={styles.clearBtn}
                contentStyle={styles.clearBtnContent}
              >
                <Trash2 size={14} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
              </BrutalPressable>
            </View>

            {/* Cart List */}
            <ScrollView contentContainerStyle={styles.modalScroll}>
              {cartItems.map((item) => (
                <BrutalCard key={item.platId} backgroundColor={BrutalColors.white} style={styles.cartItemCard} contentStyle={styles.cartItemContent}>
                  <View style={styles.cartItemRow}>
                    <View style={styles.cartItemDetails}>
                      <BrutalText variant="bold">{item.nom}</BrutalText>
                      <BrutalText variant="mono" color={BrutalColors.accentOrange} style={{ fontSize: 11 }}>
                        {(item.prix * item.quantite).toFixed(2)} €
                      </BrutalText>
                    </View>
                    
                    {/* Controls */}
                    <View style={styles.modalQtyContainer}>
                      <BrutalPressable
                        onPress={() => updateQuantity(item.platId, item.quantite - 1)}
                        backgroundColor={BrutalColors.accentPink}
                        shadowOffset={1.5}
                        contentStyle={styles.miniQtyBtn}
                      >
                        <Minus size={10} stroke={BrutalColors.inkBlack} strokeWidth={3} />
                      </BrutalPressable>
                      <BrutalText variant="bold" style={styles.modalQtyText}>
                        {item.quantite}
                      </BrutalText>
                      <BrutalPressable
                        onPress={() => updateQuantity(item.platId, item.quantite + 1)}
                        backgroundColor={BrutalColors.accentGreen}
                        shadowOffset={1.5}
                        contentStyle={styles.miniQtyBtn}
                      >
                        <Plus size={10} stroke={BrutalColors.inkBlack} strokeWidth={3} />
                      </BrutalPressable>
                    </View>
                  </View>

                  {/* Notes input */}
                  <BrutalInput
                    placeholder="Notes (sans sel, cuisson saignante...)"
                    value={item.notes}
                    onChangeText={(text) => updateNotes(item.platId, text)}
                    containerStyle={styles.notesInputContainer}
                    style={styles.notesInput}
                    shadowOffset={0} // Flat input for density
                  />
                </BrutalCard>
              ))}
            </ScrollView>

            {/* Checkout Footer */}
            <View style={styles.modalFooter}>
              <View style={styles.totalRow}>
                <BrutalText variant="h3">TOTAL :</BrutalText>
                <BrutalText variant="h1" color={BrutalColors.accentGreen}>
                  {totalCost.toFixed(2)} €
                </BrutalText>
              </View>

              <BrutalPressable
                onPress={handlePlaceOrder}
                backgroundColor={BrutalColors.accentGreen}
                shadowOffset={4}
                style={styles.confirmBtn}
                contentStyle={styles.confirmBtnContent}
                disabled={submitting || !tableNumber}
              >
                {submitting ? (
                  <ActivityIndicator color={BrutalColors.inkBlack} />
                ) : (
                  <View style={styles.confirmBtnInner}>
                    <Check size={18} stroke={BrutalColors.inkBlack} strokeWidth={3} />
                    <BrutalText variant="h3">ENVOYER EN CUISINE</BrutalText>
                  </View>
                )}
              </BrutalPressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BrutalColors.canvasLight,
  },
  tableSelector: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  tableInputContainer: {
    marginBottom: 8,
  },
  errorPadding: {
    paddingHorizontal: 16,
    marginVertical: 4,
  },
  errorCard: {},
  categoriesContainer: {
    marginVertical: 12,
  },
  categoriesScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {},
  categoryChipContent: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 9999,
  },
  categoryChipText: {
    fontSize: 11,
  },
  listWrapper: {
    flex: 1,
  },
  listContainer: {
    paddingHorizontal: 16,
    paddingBottom: 90, // Space for cart bar
  },
  menuItemCard: {
    marginBottom: 12,
  },
  menuItemContent: {
    padding: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuItemInfo: {
    flex: 1,
    paddingRight: 12,
  },
  itemDesc: {
    fontSize: 12,
    marginTop: 4,
  },
  itemPrice: {
    fontSize: 14,
    marginTop: 6,
  },
  actionContainer: {
    justifyContent: 'center',
  },
  addBtnContent: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 2.5,
    borderColor: BrutalColors.inkBlack,
    borderRadius: 9999,
    padding: 3,
    backgroundColor: '#FFFFFF',
  },
  qtyBtn: {},
  qtyBtnContent: {
    padding: 6,
    borderRadius: 9999,
  },
  qtyText: {
    fontSize: 14,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  cartBarContainer: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    zIndex: 99,
  },
  cartBar: {
    width: '100%',
  },
  cartBarContent: {
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  cartBarInner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cartBarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cartBarTitle: {
    fontSize: 12,
    textTransform: 'uppercase',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: BrutalColors.canvasLight,
    borderTopWidth: 3,
    borderColor: BrutalColors.inkBlack,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '80%',
    padding: 16,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 16,
    borderBottomWidth: 2.5,
    borderColor: BrutalColors.inkBlack,
    marginBottom: 16,
  },
  closeBtn: {},
  closeBtnContent: {
    padding: 8,
  },
  clearBtn: {},
  clearBtnContent: {
    padding: 8,
  },
  modalScroll: {
    gap: 12,
    paddingBottom: 24,
  },
  cartItemCard: {
    width: '100%',
  },
  cartItemContent: {
    padding: 10,
  },
  cartItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  cartItemDetails: {
    flex: 1,
  },
  modalQtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  miniQtyBtn: {
    padding: 6,
    borderRadius: 8,
  },
  modalQtyText: {
    fontSize: 13,
  },
  notesInputContainer: {
    marginBottom: 0,
    marginTop: 4,
  },
  notesInput: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    fontSize: 11,
    borderWidth: 2.5,
    borderRadius: 8,
  },
  modalFooter: {
    borderTopWidth: 2.5,
    borderColor: BrutalColors.inkBlack,
    paddingTop: 16,
    marginTop: 8,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  confirmBtn: {
    width: '100%',
  },
  confirmBtnContent: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});

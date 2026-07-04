import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import { Plus, Trash2, Eye, EyeOff, FileText, Pencil } from 'lucide-react-native';
import { BrutalColors } from '@/constants/colors';
import { BrutalText } from '@/components/BrutalText';
import { BrutalPressable } from '@/components/BrutalPressable';
import { BrutalCard } from '@/components/BrutalCard';
import { BrutalInput } from '@/components/BrutalInput';
import { MathematicalPluses } from '@/components/BackgroundPatterns';
import { apiClient } from '@/hooks/useApi';
import type { Category, MenuItem } from '@/types/domain';
import { getCategoryId, getCategoryName } from '@/utils/domain';

export default function ManageMenu() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [prix, setPrix] = useState('');
  const [selectedCatId, setSelectedCatId] = useState<string>('');
  const [formDisponible, setFormDisponible] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchData = useCallback(async (showIndicator = true) => {
    if (showIndicator) setLoading(true);
    setErrorMsg(null);
    try {
      const [catsRes, menuRes] = await Promise.all([
        apiClient.get('/api/categories'),
        apiClient.get('/api/menu'),
      ]);

      if (catsRes.data?.donnees) {
        setCategories(catsRes.data.donnees);
        if (catsRes.data.donnees.length > 0 && !selectedCatId) {
          setSelectedCatId(catsRes.data.donnees[0]._id);
        }
      }
      if (menuRes.data?.donnees) {
        setMenuItems(menuRes.data.donnees);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Erreur lors de la récupération de la carte.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCatId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchData(false);
  };

  const resetForm = () => {
    setEditingMenuId(null);
    setNom('');
    setDescription('');
    setPrix('');
    setFormDisponible(true);
    setShowAddForm(false);
  };

  const handleEditMenuItem = (item: MenuItem) => {
    setEditingMenuId(item._id);
    setNom(item.nom);
    setDescription(item.description ?? '');
    setPrix(String(item.prix));
    setSelectedCatId(getCategoryId(item.categorie));
    setFormDisponible(item.disponible);
    setErrorMsg(null);
    setShowAddForm(true);
  };

  const handleSaveMenuItem = async () => {
    if (!nom.trim() || !prix.trim() || !selectedCatId) {
      setErrorMsg('Le nom, le prix et la catégorie sont obligatoires.');
      return;
    }

    const priceNum = parseFloat(prix);
    if (isNaN(priceNum) || priceNum < 0) {
      setErrorMsg('Veuillez saisir un prix valide.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload = {
        nom: nom.trim(),
        description: description.trim() || undefined,
        prix: priceNum,
        categorie: selectedCatId,
        disponible: formDisponible,
      };
      const response = editingMenuId
        ? await apiClient.put(`/api/menu/${editingMenuId}`, payload)
        : await apiClient.post('/api/menu', payload);

      if (response.data?.succes) {
        resetForm();
        fetchData(false);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        err.response?.data?.message ||
          (editingMenuId
            ? 'Erreur lors de la modification du plat.'
            : 'Erreur lors de la création du plat.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAvailability = async (item: MenuItem) => {
    setErrorMsg(null);
    try {
      const response = await apiClient.put(`/api/menu/${item._id}`, {
        disponible: !item.disponible,
      });

      if (response.data?.succes) {
        fetchData(false);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Erreur lors du changement de disponibilité.');
    }
  };

  const handleDeleteMenuItem = (id: string, name: string) => {
    Alert.alert(
      'Supprimer du menu',
      `Êtes-vous sûr de vouloir supprimer "${name}" de la carte ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setErrorMsg(null);
            try {
              const response = await apiClient.delete(`/api/menu/${id}`);
              if (response.data?.succes) {
                fetchData(false);
              }
            } catch (err: any) {
              console.error(err);
              setErrorMsg(err.response?.data?.message || 'Erreur lors de la suppression.');
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContainer}
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[BrutalColors.inkBlack]} />
      }
    >
      <MathematicalPluses />

      {/* Header */}
      <View style={styles.header}>
        <BrutalText variant="h2">CARTE DU RESTAURANT</BrutalText>
        {!showAddForm && (
          <BrutalPressable
            onPress={() => {
              setEditingMenuId(null);
              setNom('');
              setDescription('');
              setPrix('');
              setFormDisponible(true);
              setShowAddForm(true);
            }}
            backgroundColor={BrutalColors.accentBlue}
            shadowOffset={2}
            contentStyle={styles.addBtnContent}
          >
            <View style={styles.addBtnInner}>
              <Plus size={14} stroke={BrutalColors.inkBlack} strokeWidth={3} />
              <BrutalText variant="bold" style={{ fontSize: 11 }}>AJOUTER</BrutalText>
            </View>
          </BrutalPressable>
        )}
      </View>

      {errorMsg && (
        <BrutalCard backgroundColor={BrutalColors.accentOrange} style={styles.errorCard}>
          <BrutalText variant="bold" color={BrutalColors.white}>
            ⚠️ {errorMsg}
          </BrutalText>
        </BrutalCard>
      )}

      {/* Add Item Form */}
      {showAddForm && (
        <BrutalCard backgroundColor={BrutalColors.white} style={styles.formCard} contentStyle={styles.formContent}>
          <BrutalText variant="h3" style={styles.formTitle}>
            {editingMenuId ? 'Modifier le plat' : 'Nouveau Plat'}
          </BrutalText>

          <BrutalInput
            label="Nom du plat"
            placeholder="Ex: Salade César"
            value={nom}
            onChangeText={setNom}
          />

          <BrutalInput
            label="Description"
            placeholder="Ex: Laitue, parmesan, croûtons de pain, poulet..."
            value={description}
            onChangeText={setDescription}
          />

          <BrutalInput
            label="Prix (€)"
            placeholder="Ex: 14.50"
            keyboardType="numeric"
            value={prix}
            onChangeText={setPrix}
          />

          {/* Custom Category Selector Picker (Neo-Brutalist rows) */}
          <View style={styles.pickerWrapper}>
            <BrutalText variant="bold" style={styles.pickerLabel}>Rayon / Catégorie</BrutalText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pickerScroll}>
              {categories.map((cat) => {
                const isSelected = selectedCatId === cat._id;
                return (
                  <BrutalPressable
                    key={cat._id}
                    onPress={() => setSelectedCatId(cat._id)}
                    backgroundColor={isSelected ? BrutalColors.accentYellow : BrutalColors.white}
                    shadowOffset={1.5}
                    style={styles.pickerChip}
                    contentStyle={styles.pickerChipContent}
                  >
                    <BrutalText variant="mono" style={{ fontSize: 10, fontWeight: 'bold' }}>
                      {cat.nom.toUpperCase()}
                    </BrutalText>
                  </BrutalPressable>
                );
              })}
            </ScrollView>
          </View>

          <View style={styles.formActions}>
            <BrutalPressable
              onPress={() => {
                resetForm();
                setErrorMsg(null);
              }}
              backgroundColor={BrutalColors.white}
              shadowOffset={2}
              style={styles.cancelBtn}
              contentStyle={styles.cancelBtnContent}
            >
              <BrutalText variant="bold">ANNULER</BrutalText>
            </BrutalPressable>

            <BrutalPressable
              onPress={handleSaveMenuItem}
              backgroundColor={BrutalColors.accentGreen}
              shadowOffset={2}
              style={styles.saveBtn}
              contentStyle={styles.saveBtnContent}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={BrutalColors.inkBlack} />
              ) : (
                <BrutalText variant="bold">{editingMenuId ? 'METTRE A JOUR' : 'ENREGISTRER'}</BrutalText>
              )}
            </BrutalPressable>
          </View>
        </BrutalCard>
      )}

      {/* Menu items display list */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BrutalColors.inkBlack} />
        </View>
      ) : menuItems.length === 0 ? (
        <BrutalCard backgroundColor={BrutalColors.white} style={styles.emptyCard}>
          <FileText size={28} stroke="#CCCCCC" strokeWidth={2.5} style={{ marginBottom: 12 }} />
          <BrutalText variant="h3" align="center">Menu Vide</BrutalText>
          <BrutalText variant="body" align="center" color="#666666" style={{ marginTop: 6 }}>
            Aucun plat n'a été enregistré. Ajoutez des plats au menu ci-dessus !
          </BrutalText>
        </BrutalCard>
      ) : (
        <View style={styles.listContainer}>
          {menuItems.map((item) => (
            <BrutalCard
              key={item._id}
              backgroundColor={item.disponible ? BrutalColors.white : '#EAEAE6'}
              style={styles.menuCard}
              contentStyle={styles.menuCardContent}
            >
              <View style={styles.menuRow}>
                <View style={styles.menuInfo}>
                  <View style={styles.titleRow}>
                    <BrutalText variant="h3" style={!item.disponible ? styles.unavailableText : null}>
                      {item.nom}
                    </BrutalText>
                    <BrutalText variant="mono" color={BrutalColors.accentOrange} style={styles.menuPrice}>
                      {item.prix.toFixed(2)} €
                    </BrutalText>
                  </View>

                  <BrutalText variant="mono" color="#666666" style={{ fontSize: 9, marginTop: 4 }}>
                    RAYON : {getCategoryName(item.categorie).toUpperCase()}
                  </BrutalText>

                  {item.description ? (
                    <BrutalText variant="body" color="#555555" style={styles.menuDesc} numberOfLines={2}>
                      {item.description}
                    </BrutalText>
                  ) : null}
                </View>

                {/* Edit options */}
                <View style={styles.actionsColumn}>
                  <BrutalPressable
                    onPress={() => handleEditMenuItem(item)}
                    backgroundColor={BrutalColors.accentBlue}
                    shadowOffset={2}
                    style={styles.actionBtn}
                    contentStyle={styles.actionBtnContent}
                  >
                    <Pencil size={12} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
                  </BrutalPressable>

                  {/* Availability toggle */}
                  <BrutalPressable
                    onPress={() => handleToggleAvailability(item)}
                    backgroundColor={item.disponible ? BrutalColors.accentGreen : BrutalColors.accentPink}
                    shadowOffset={2}
                    style={styles.actionBtn}
                    contentStyle={styles.actionBtnContent}
                  >
                    {item.disponible ? (
                      <Eye size={12} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
                    ) : (
                      <EyeOff size={12} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
                    )}
                  </BrutalPressable>

                  {/* Delete button */}
                  <BrutalPressable
                    onPress={() => handleDeleteMenuItem(item._id, item.nom)}
                    backgroundColor={BrutalColors.accentPink}
                    shadowOffset={2}
                    style={styles.actionBtn}
                    contentStyle={styles.actionBtnContent}
                  >
                    <Trash2 size={12} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
                  </BrutalPressable>
                </View>
              </View>
            </BrutalCard>
          ))}
        </View>
      )}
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
    paddingBottom: 40,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  addBtnContent: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  addBtnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  errorCard: {
    marginBottom: 16,
  },
  formCard: {
    marginBottom: 20,
    width: '100%',
  },
  formContent: {
    padding: 12,
  },
  formTitle: {
    fontSize: 16,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  pickerWrapper: {
    marginBottom: 16,
  },
  pickerLabel: {
    marginBottom: 6,
    textTransform: 'uppercase',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  pickerScroll: {
    gap: 8,
    paddingBottom: 4,
  },
  pickerChip: {},
  pickerChipContent: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  formActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  cancelBtn: {},
  cancelBtnContent: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  saveBtn: {},
  saveBtnContent: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  center: {
    padding: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyCard: {
    padding: 24,
    alignItems: 'center',
    marginTop: 20,
  },
  listContainer: {
    gap: 12,
  },
  menuCard: {
    width: '100%',
  },
  menuCardContent: {
    padding: 12,
  },
  menuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  menuInfo: {
    flex: 1,
    paddingRight: 16,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  unavailableText: {
    textDecorationLine: 'line-through',
    color: '#888888',
  },
  menuPrice: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  menuDesc: {
    fontSize: 12,
    marginTop: 6,
    color: '#444444',
  },
  actionsColumn: {
    gap: 10,
    justifyContent: 'center',
  },
  actionBtn: {},
  actionBtnContent: {
    padding: 8,
  },
});

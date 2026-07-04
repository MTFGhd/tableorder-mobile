import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, ScrollView, RefreshControl, ActivityIndicator, Alert } from 'react-native';
import { Pencil, Plus, Trash2, Tag } from 'lucide-react-native';
import { BrutalColors } from '@/constants/colors';
import { BrutalText } from '@/components/BrutalText';
import { BrutalPressable } from '@/components/BrutalPressable';
import { BrutalCard } from '@/components/BrutalCard';
import { BrutalInput } from '@/components/BrutalInput';
import { MathematicalPluses } from '@/components/BackgroundPatterns';
import { apiClient } from '@/hooks/useApi';
import type { Category } from '@/types/domain';
import { sortByName } from '@/utils/domain';

export default function ManageCategories() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  
  // Form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [nom, setNom] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchCategories = useCallback(async (showIndicator = true) => {
    if (showIndicator) setLoading(true);
    setErrorMsg(null);
    try {
      const response = await apiClient.get('/api/categories');
      if (response.data && response.data.donnees) {
        setCategories(sortByName(response.data.donnees));
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Erreur lors du chargement des catégories.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchCategories(false);
  };

  const resetForm = () => {
    setEditingCategoryId(null);
    setNom('');
    setDescription('');
    setShowAddForm(false);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategoryId(category._id);
    setNom(category.nom);
    setDescription(category.description ?? '');
    setErrorMsg(null);
    setShowAddForm(true);
  };

  const handleSaveCategory = async () => {
    if (!nom.trim()) {
      setErrorMsg('Le nom de la catégorie est obligatoire.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      const payload = {
        nom: nom.trim(),
        description: description.trim() || undefined,
      };
      const response = editingCategoryId
        ? await apiClient.put(`/api/categories/${editingCategoryId}`, payload)
        : await apiClient.post('/api/categories', payload);

      if (response.data?.succes) {
        resetForm();
        fetchCategories(false);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        err.response?.data?.message ||
          (editingCategoryId
            ? 'Erreur lors de la modification de la catégorie.'
            : 'Erreur lors de la création de la catégorie.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCategory = (id: string, name: string) => {
    Alert.alert(
      'Supprimer la catégorie',
      `Êtes-vous sûr de vouloir supprimer la catégorie "${name}" ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            setErrorMsg(null);
            try {
              const response = await apiClient.delete(`/api/categories/${id}`);
              if (response.data?.succes) {
                fetchCategories(false);
              }
            } catch (err: any) {
              console.error(err);
              setErrorMsg(err.response?.data?.message || 'Erreur lors de la suppression de la catégorie.');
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

      {/* Title block */}
      <View style={styles.header}>
        <BrutalText variant="h2">RAYONS DU RESTAURANT</BrutalText>
        {!showAddForm && (
          <BrutalPressable
            onPress={() => {
              setEditingCategoryId(null);
              setNom('');
              setDescription('');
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

      {/* Creation form */}
      {showAddForm && (
        <BrutalCard backgroundColor={BrutalColors.white} style={styles.formCard} contentStyle={styles.formContent}>
          <BrutalText variant="h3" style={styles.formTitle}>
            {editingCategoryId ? 'Modifier la categorie' : 'Nouvelle Categorie'}
          </BrutalText>

          <BrutalInput
            label="Nom du rayon"
            placeholder="Ex: Pizze, Boissons Chaudes..."
            value={nom}
            onChangeText={setNom}
          />

          <BrutalInput
            label="Description (Optionnelle)"
            placeholder="Ex: Nos pizzas artisanales cuites au feu de bois"
            value={description}
            onChangeText={setDescription}
          />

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
              onPress={handleSaveCategory}
              backgroundColor={BrutalColors.accentGreen}
              shadowOffset={2}
              style={styles.saveBtn}
              contentStyle={styles.saveBtnContent}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={BrutalColors.inkBlack} />
              ) : (
                <BrutalText variant="bold">{editingCategoryId ? 'METTRE A JOUR' : 'ENREGISTRER'}</BrutalText>
              )}
            </BrutalPressable>
          </View>
        </BrutalCard>
      )}

      {/* Category List */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={BrutalColors.inkBlack} />
        </View>
      ) : categories.length === 0 ? (
        <BrutalCard backgroundColor={BrutalColors.white} style={styles.emptyCard}>
          <Tag size={28} stroke="#CCCCCC" strokeWidth={2.5} style={{ marginBottom: 12 }} />
          <BrutalText variant="h3" align="center">Aucun Rayon</BrutalText>
          <BrutalText variant="body" align="center" color="#666666" style={{ marginTop: 6 }}>
            Commencez par ajouter des catégories pour organiser la carte de votre restaurant.
          </BrutalText>
        </BrutalCard>
      ) : (
        <View style={styles.listContainer}>
          {categories.map((cat) => (
            <BrutalCard key={cat._id} backgroundColor={BrutalColors.white} style={styles.catCard} contentStyle={styles.catContent}>
              <View style={styles.catRow}>
                <View style={styles.catInfo}>
                  <BrutalText variant="h3">{cat.nom}</BrutalText>
                  {cat.description ? (
                    <BrutalText variant="body" color="#555555" style={{ marginTop: 4 }}>
                      {cat.description}
                    </BrutalText>
                  ) : null}
                </View>

                <View style={styles.actionsColumn}>
                  <BrutalPressable
                    onPress={() => handleEditCategory(cat)}
                    backgroundColor={BrutalColors.accentBlue}
                    shadowOffset={2}
                    style={styles.deleteBtn}
                    contentStyle={styles.deleteBtnContent}
                  >
                    <Pencil size={14} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
                  </BrutalPressable>

                  <BrutalPressable
                    onPress={() => handleDeleteCategory(cat._id, cat.nom)}
                    backgroundColor={BrutalColors.accentPink}
                    shadowOffset={2}
                    style={styles.deleteBtn}
                    contentStyle={styles.deleteBtnContent}
                  >
                    <Trash2 size={14} stroke={BrutalColors.inkBlack} strokeWidth={2.5} />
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
  catCard: {
    width: '100%',
  },
  catContent: {
    padding: 12,
  },
  catRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catInfo: {
    flex: 1,
    paddingRight: 16,
  },
  actionsColumn: {
    gap: 8,
  },
  deleteBtn: {},
  deleteBtnContent: {
    padding: 8,
  },
});

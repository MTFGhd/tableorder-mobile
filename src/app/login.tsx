import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { BrutalColors } from '@/constants/colors';
import { BrutalText } from '@/components/BrutalText';
import { BrutalInput } from '@/components/BrutalInput';
import { BrutalPressable } from '@/components/BrutalPressable';
import { BrutalCard } from '@/components/BrutalCard';
import { MathematicalPluses } from '@/components/BackgroundPatterns';
import { apiClient } from '@/hooks/useApi';
import { useAuthStore, UserProfile } from '@/store/authStore';

export default function LoginScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nom, setNom] = useState('');
  const [role, setRole] = useState<'serveur' | 'cuisinier' | 'gerant'>('serveur');
  
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!email || !password || (!isLogin && !nom)) {
      setErrorMsg('Veuillez remplir tous les champs requis.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      if (isLogin) {
        // Log in
        const response = await apiClient.post('/api/auth/connexion', {
          email,
          motDePasse: password,
        });

        if (response.data?.succes) {
          const { jeton, utilisateur } = response.data.donnees;
          setAuth(utilisateur as UserProfile, jeton);
          
          // Route based on role
          const userRole = utilisateur.role;
          if (userRole === 'serveur') {
            router.replace('/waiter/dashboard');
          } else if (userRole === 'cuisinier') {
            router.replace('/cook/board');
          } else if (userRole === 'gerant') {
            router.replace('/manager/menu');
          }
        }
      } else {
        // Sign up
        const response = await apiClient.post('/api/auth/inscription', {
          nom,
          email,
          motDePasse: password,
          role,
        });

        if (response.data?.succes) {
          const { jeton, utilisateur } = response.data.donnees;
          setAuth(utilisateur as UserProfile, jeton);
          
          // Route based on role
          if (role === 'serveur') {
            router.replace('/waiter/dashboard');
          } else if (role === 'cuisinier') {
            router.replace('/cook/board');
          } else if (role === 'gerant') {
            router.replace('/manager/menu');
          }
        }
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.response?.data?.message || 'Une erreur est survenue lors de l\'authentification.';
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.keyboardContainer}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} style={styles.container}>
        <MathematicalPluses />

        {/* Title */}
        <View style={styles.header}>
          <BrutalText variant="h1" align="center" style={styles.logoText}>
            BrutalTouch
          </BrutalText>
          <BrutalText variant="mono" align="center" color="#555555">
            TABLEORDER SYSTEM v1.0
          </BrutalText>
        </View>

        {/* Toggle Login/Register */}
        <View style={styles.toggleContainer}>
          <BrutalPressable
            onPress={() => { setIsLogin(true); setErrorMsg(null); }}
            backgroundColor={isLogin ? BrutalColors.accentYellow : BrutalColors.white}
            style={styles.toggleButton}
            contentStyle={styles.toggleContent}
          >
            <BrutalText variant="bold" align="center">CONNEXION</BrutalText>
          </BrutalPressable>
          <BrutalPressable
            onPress={() => { setIsLogin(false); setErrorMsg(null); }}
            backgroundColor={!isLogin ? BrutalColors.accentYellow : BrutalColors.white}
            style={styles.toggleButton}
            contentStyle={styles.toggleContent}
          >
            <BrutalText variant="bold" align="center">INSCRIPTION</BrutalText>
          </BrutalPressable>
        </View>

        {/* Form Card */}
        <BrutalCard backgroundColor={BrutalColors.white} style={styles.formCard}>
          <BrutalText variant="h3" style={styles.formTitle}>
            {isLogin ? 'Bon retour !' : 'Nouveau compte'}
          </BrutalText>

          {errorMsg && (
            <BrutalCard backgroundColor={BrutalColors.accentOrange} style={styles.errorCard} contentStyle={styles.errorContent}>
              <BrutalText variant="bold" color={BrutalColors.white} style={styles.errorText}>
                ⚠️ {errorMsg}
              </BrutalText>
            </BrutalCard>
          )}

          {!isLogin && (
            <BrutalInput
              label="Nom complet"
              placeholder="Ex: Jean Serveur"
              value={nom}
              onChangeText={setNom}
            />
          )}

          <BrutalInput
            label="Email professionnel"
            placeholder="Ex: serveur@resto.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <BrutalInput
            label="Mot de passe"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
          />

          {/* Role selector for registration */}
          {!isLogin && (
            <View style={styles.roleWrapper}>
              <BrutalText variant="bold" style={styles.roleLabel}>Rôle de service</BrutalText>
              <View style={styles.roleContainer}>
                {(['serveur', 'cuisinier', 'gerant'] as const).map((r) => {
                  const label = r === 'serveur' ? 'SERVEUR' : r === 'cuisinier' ? 'CHEF' : 'GÉRANT';
                  const activeColor = r === 'serveur' ? BrutalColors.accentPink : r === 'cuisinier' ? BrutalColors.accentGreen : BrutalColors.accentBlue;
                  const isSelected = role === r;
                  
                  return (
                    <BrutalPressable
                      key={r}
                      onPress={() => setRole(r)}
                      backgroundColor={isSelected ? activeColor : BrutalColors.white}
                      style={styles.roleButton}
                      contentStyle={styles.roleButtonContent}
                      shadowOffset={2}
                    >
                      <BrutalText variant="mono" align="center" style={{ fontSize: 10, fontWeight: 'bold' }}>
                        {label}
                      </BrutalText>
                    </BrutalPressable>
                  );
                })}
              </View>
            </View>
          )}

          {/* Submit Button */}
          <BrutalPressable
            onPress={handleSubmit}
            backgroundColor={BrutalColors.accentGreen}
            style={styles.submitButton}
            contentStyle={styles.submitContent}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={BrutalColors.inkBlack} />
            ) : (
              <BrutalText variant="h3" align="center">
                {isLogin ? 'SE CONNECTER' : 'CRÉER MON COMPTE'}
              </BrutalText>
            )}
          </BrutalPressable>
        </BrutalCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardContainer: {
    flex: 1,
    backgroundColor: BrutalColors.canvasLight,
  },
  container: {
    flex: 1,
    backgroundColor: BrutalColors.canvasLight,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center',
  },
  header: {
    marginBottom: 32,
    marginTop: 40,
    alignItems: 'center',
  },
  logoText: {
    fontSize: 42,
    fontWeight: '800',
    lineHeight: 48,
    textTransform: 'uppercase',
  },
  toggleContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  toggleButton: {
    flex: 1,
  },
  toggleContent: {
    paddingVertical: 10,
    paddingHorizontal: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formCard: {
    width: '100%',
  },
  formTitle: {
    fontSize: 20,
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  roleWrapper: {
    marginBottom: 16,
  },
  roleLabel: {
    marginBottom: 6,
    textTransform: 'uppercase',
    fontSize: 11,
    letterSpacing: 0.5,
  },
  roleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  roleButton: {
    flex: 1,
  },
  roleButtonContent: {
    paddingVertical: 8,
    paddingHorizontal: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButton: {
    marginTop: 10,
  },
  submitContent: {
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorCard: {
    marginBottom: 20,
  },
  errorContent: {
    padding: 10,
  },
  errorText: {
    fontSize: 12,
  }
});
